"""
Rebuild all 40 mascot poses as clean, complete, head-anchored PNGs.

Why: the kit PNGs (AI_Reels_Brand_Kit_Complete/poses) were cropped too tightly:
hands, ears and face sides were cut with straight edges. The 5 reference sheets
contain every pose complete, but a plain background removal on the sheets leaks
into the palms (hands are drawn with open wrists). So we combine both:

  1. Locate each kit PNG inside its reference sheet (exact pixel match).
  2. Remove the sheet's white background (flood fill from the sheet border) and
     keep every drawing component that touches the kit pose -> restores the parts
     the old crop cut off.
  3. Alpha = union(kit alpha, sheet components); colours come from the kit image
     where it exists (keeps the gold prop tints from assets/poses-edited), and
     from the sheet elsewhere. Sheet edges get a soft alpha by un-mixing white.
  4. Every pose is placed on an 800x800 canvas with the head anchored at
     (x=400, top=HEAD_TOP) and the same head width, so swapping poses never jumps.

Poses whose drawing was replaced by hand (no longer a crop of a sheet, e.g. the
anatomy fixes 26/39) are normalised directly from assets/poses-edited.

Usage:  python scripts/extract-poses.py [--debug]
Output: public/poses/<id>.png  +  src/data/posesManifest.ts
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.signal import fftconvolve
from skimage.segmentation import watershed

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / "AI_Reels_Brand_Kit_Complete"
SHEETS = KIT / "reference_sheets"
EDITED = ROOT / "assets" / "poses-edited"
OUT = ROOT / "public" / "poses"
TS_MANIFEST = ROOT / "src" / "data" / "posesManifest.ts"

CANVAS = 800
HEAD_W = 330          # target crown width in px
HEAD_TOP = 140        # target y of the top of the hair
BG_MIN = 232          # darkest channel >= this counts as white paper
MATCH_MAX_RMSE = 0.075# kit crop must match the sheet this well to be merged
WRIST_R = 26          # disk radius (sheet px) that no longer fits through an open wrist
INK = (34, 30, 30)    # outline colour of the drawings
FADE_PX = 70.0        # fade length for forearms that end in a fade
# hand-redrawn anatomy fixes: no longer crops of a sheet, use the edited PNG as is
KIT_ONLY = {"26_count_three", "39_snap_fingers_smirk"}

# Per-pose fine tuning, checked visually on a burgundy contact sheet:
#  scale: multiplies the automatic scale (hand-redrawn 26/39 were drawn bigger)
#  dx:    horizontal nudge in canvas px (a hand on the hair skews the crown centre)
OVERRIDES: dict[str, dict[str, float]] = {
    "13_confused_scratching": {"dx": -66},
    "28_facepalm": {"dx": -22},
    "26_count_three": {"scale": 0.93},
    "39_snap_fingers_smirk": {"scale": 0.91},
}

# Hands whose drawing trails off into a forearm (open strokes, half-filled palm):
# cut them at the wrist. One segment per wrist, in final 800x800 canvas px, from
# one wrist stroke to the other. Everything past the segment (away from the head)
# goes, an ink line closes the wrist, and the enclosed palm is filled with paint.
# "fade": a forearm the face is drawn behind (13, 28) keeps its length and fades out
# over FADE_PX instead of getting an ink line.
WRIST_CUTS: dict[str, list[tuple[tuple[int, int], tuple[int, int]]]] = {
    "03_curious_thinking": [((212, 668), (348, 698))],
    "13_confused_scratching": [((84, 350), (150, 396), "fade")],
    "15_writing_notes": [((318, 608), (356, 700))],
    "28_facepalm": [((136, 480), (214, 520), "fade")],
    "10_shushing_secret": [((214, 700), (336, 692))],
    "25_count_two": [((136, 703), (202, 707))],
}

MANIFEST = json.loads((KIT / "poses_manifest.json").read_text("utf8"))["poses"]


def sheet_path(index: int) -> Path:
    first = (index // 8) * 8 + 1
    return SHEETS / f"sheet_{index // 8 + 1:02d}_poses_{first:02d}_{first + 7:02d}.jpg"


def load_rgba(path: Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGBA"), dtype=np.float32)


def sheet_background(rgb: np.ndarray) -> np.ndarray:
    white = rgb.min(axis=2) >= BG_MIN
    lab, _ = ndi.label(white)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    return np.isin(lab, border[border > 0])


def locate(sheet_gray: np.ndarray, kit: np.ndarray, hint_cell: tuple[int, int]) -> tuple[int, int, float]:
    """Best (x, y) offset of the kit image (composited on white) in the sheet."""
    a = kit[..., 3:] / 255.0
    t = 1.0 - ((kit[..., :3].mean(axis=2, keepdims=True) / 255.0) * a + (1 - a))[..., 0]
    H, W = sheet_gray.shape
    col, row = hint_cell
    # search window: the pose's cell, padded by 160 px (poses may cross cell lines)
    x0 = max(0, int(col * W / 4) - 160)
    x1 = min(W, int((col + 1) * W / 4) + 160)
    y0 = max(0, int(row * H / 2) - 120)
    y1 = min(H, int((row + 1) * H / 2) + 120)
    region = 1.0 - sheet_gray[y0:y1, x0:x1]
    if t.shape[0] > region.shape[0] or t.shape[1] > region.shape[1]:
        return 0, 0, 1.0
    corr = fftconvolve(region, t[::-1, ::-1], mode="valid")
    r2 = fftconvolve(region * region, np.ones_like(t), mode="valid")
    ssd = r2 - 2 * corr + (t * t).sum()
    y, x = np.unravel_index(np.argmin(ssd), ssd.shape)
    rmse = float(np.sqrt(max(ssd[y, x], 0) / t.size))
    return x0 + int(x), y0 + int(y), rmse


def soft_edges(rgb: np.ndarray, fg: np.ndarray, keep: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Alpha for the 3px band next to the background, with the white matte un-mixed.
    `keep` marks pixels that stay fully opaque (sealed palms: white there is paint, not paper)."""
    alpha = fg.astype(np.float32)
    band = fg & ~ndi.binary_erosion(fg, iterations=3) & ~keep
    mn = rgb.min(axis=2)
    alpha[band] = np.clip((255.0 - mn[band]) / 135.0, 0.0, 1.0)
    out = rgb.copy()
    a = np.maximum(alpha[band][:, None], 1e-3)
    out[band] = np.clip((rgb[band] - 255.0 * (1.0 - a)) / a, 0, 255)
    return out, alpha


def disk_open(mask: np.ndarray, r: float) -> np.ndarray:
    """Morphological opening by a disk of radius r (EDT based, fast for big r)."""
    eroded = ndi.distance_transform_edt(mask) > r
    return ndi.distance_transform_edt(~eroded) <= r


def seal_palms(bg: np.ndarray, kit_alpha: np.ndarray | None) -> tuple[np.ndarray, np.ndarray]:
    """Hands are drawn with open wrists, so the paper flood fill leaks into the palms.

    Seeds: open paper = background still connected to the sheet border after an
    opening with a disk wider than any wrist gap; palm = background the kit cut-out
    painted opaque that is not open paper. A watershed on -distance-to-ink then splits
    the leaked background at its narrowest neck, so each wrist closes exactly between
    its two stroke ends instead of along the kit's ragged wedge.
    Returns (palm_fill, seam) masks."""
    z = np.zeros_like(bg)
    if kit_alpha is None:
        return z, z
    dist = ndi.distance_transform_edt(bg)
    opened = disk_open(bg, WRIST_R)
    lab, _ = ndi.label(opened)
    border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    paper = np.isin(lab, border[border > 0])
    markers = np.zeros(bg.shape, np.int32)
    markers[paper] = 1
    palm = bg & ~paper & (kit_alpha > 0.5) & (dist > 2)
    markers[palm] = 2
    if not palm.any():
        return z, z
    ws = watershed(-dist, markers, mask=bg)
    fill = ws == 2
    # drop slivers (JPEG noise along strokes)
    lab, n = ndi.label(fill)
    if n:
        sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        fill &= np.isin(lab, np.nonzero(sizes >= 60)[0] + 1)
    seam = fill & ndi.binary_dilation(ws == 1, iterations=2)
    return fill, seam


def crown(rgba: np.ndarray) -> tuple[float, float, float]:
    """(center_x, top_y, width) of the dark hair crown of a pose image."""
    a = rgba[..., 3] > 128
    lum = rgba[..., :3].mean(axis=2)
    dark = a & (lum < 80)
    h = dark.shape[0]
    lab, n = ndi.label(dark[: int(h * 0.6)])
    sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
    hair = lab == (int(np.argmax(sizes)) + 1)
    ys, _ = np.nonzero(hair)
    top = int(ys.min())
    cols = np.nonzero(hair[top + 60 : top + 110].any(axis=0))[0]
    return (cols.min() + cols.max()) / 2.0, float(top), float(cols.max() - cols.min())


def place(rgba: np.ndarray, cx: float, top: float, scale: float) -> Image.Image:
    im = Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), "RGBA")
    # premultiplied resize avoids dark/white fringes
    im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS, reducing_gap=None)
    canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    ox, oy = round(CANVAS / 2 - cx * scale), round(HEAD_TOP - top * scale)
    # alpha_composite needs a non-negative destination; crop instead
    sx, sy = max(0, -ox), max(0, -oy)
    canvas.alpha_composite(im.crop((sx, sy, im.width, im.height)), (max(0, ox), max(0, oy)))
    return canvas


def cut_wrists(canvas: Image.Image, paper: Image.Image, cuts) -> Image.Image:
    rgba = np.asarray(canvas, dtype=np.float32).copy()
    pap = np.asarray(paper, dtype=np.float32)
    solid_before = rgba[..., 3] > 128
    yy, xx = np.mgrid[0:CANVAS, 0:CANVAS].astype(np.float32)
    seam_all = np.zeros((CANVAS, CANVAS), bool)
    near_all = np.zeros((CANVAS, CANVAS), bool)
    arm_side = np.zeros((CANVAS, CANVAS), bool)
    fades = []
    for cut in cuts:
        (x1, y1), (x2, y2) = cut[0], cut[1]
        m = np.array([(x1 + x2) / 2, (y1 + y2) / 2], np.float32)
        t = np.array([x2 - x1, y2 - y1], np.float32)
        L = float(np.hypot(*t))
        t /= L
        n = np.array([-t[1], t[0]], np.float32)
        if np.dot(np.array([400, 330]) - m, n) > 0:  # n points away from the head
            n = -n
        u = (xx - m[0]) * t[0] + (yy - m[1]) * t[1]
        v = (xx - m[0]) * n[0] + (yy - m[1]) * n[1]
        rgba[(v > 3.5) & (np.abs(u) < L / 2 + 18) & (v < 420), 3] = 0
        if not (len(cut) > 2 and cut[2] == "fade"):  # faded forearms keep their strokes
            arm_side |= (v > 3.5) & (np.abs(u) < L / 2 + 220) & (v < 420)
        seam_all |= (np.abs(v) <= 3.5) & (np.abs(u) <= L / 2 + 2)
        near_all |= (np.abs(v) <= 12) & (np.abs(u) <= L / 2)
        if len(cut) > 2 and cut[2] == "fade":
            fades.append((u, v, L))
    # palms: holes enclosed once the wrist line is drawn
    solid = (rgba[..., 3] > 128) | seam_all
    holes = ndi.binary_fill_holes(solid) & ~solid
    lab, _ = ndi.label(holes)
    ids = np.unique(lab[near_all & holes])
    palm = np.isin(lab, ids[ids > 0])
    rgba[palm, :3] = pap[palm, :3]
    rgba[palm, 3] = 255
    # the wrist line only where there is a hand to close
    seam = seam_all & ndi.binary_dilation(solid_before | palm, iterations=3)
    for u, v, L in fades:
        seam &= ~((np.abs(v) <= 4) & (np.abs(u) <= L / 2 + 2))
    rgba[seam, :3] = INK
    rgba[seam, 3] = 255
    for u, v, L in fades:
        band = (np.abs(u) < L / 2 + 18) & (v > -FADE_PX) & (v <= 3.5)
        rgba[band, 3] *= np.clip(-v[band] / FADE_PX, 0, 1)
    # forearm strokes left floating on the arm side
    lab, n = ndi.label(rgba[..., 3] > 20)
    if n > 1:
        sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        main = int(np.argmax(sizes)) + 1
        for i in range(1, n + 1):
            comp = lab == i
            if i != main and sizes[i - 1] < 4000 and arm_side[comp].mean() > 0.5:
                rgba[comp, 3] = 0
    return Image.fromarray(rgba.astype(np.uint8), "RGBA")


def build_from_sheet(i: int, pid: str, sheets: dict) -> tuple[np.ndarray, Path, str]:
    sp = sheet_path(i)
    if sp not in sheets:
        rgb = np.asarray(Image.open(sp).convert("RGB"), dtype=np.float32)
        sheets[sp] = (rgb, rgb.mean(axis=2) / 255.0, sheet_background(rgb))
    rgb, gray, bg = sheets[sp]
    edited = EDITED / f"{pid}.png"
    src = edited if edited.exists() else KIT / "poses" / f"{pid}.png"
    kit = load_rgba(src)
    k = i % 8
    x, y, rmse = locate(gray, kit, (k % 4, k // 4))
    matched = rmse <= MATCH_MAX_RMSE
    if not matched and pid in KIT_ONLY:
        return kit, sp, f"kit only (hand-redrawn, rmse={rmse:.3f})"

    H, W = bg.shape
    col, row = k % 4, k // 4
    if matched:
        kh, kw = kit.shape[:2]
        pad = 220
        X0, Y0 = max(0, x - pad), max(0, y - pad)
        X1, Y1 = min(W, x + kw + pad), min(H, y + kh + pad)
    else:
        # sheet only: the pose's cell, padded a little (faces never cross cell lines)
        X0, X1 = max(0, int(col * W / 4) - 40), min(W, int((col + 1) * W / 4) + 40)
        Y0, Y1 = max(0, int(row * H / 2) - 40), min(H, int((row + 1) * H / 2) + 40)
    reg_rgb, reg_bg = rgb[Y0:Y1, X0:X1], bg[Y0:Y1, X0:X1]
    kit_alpha = kit_rgb = None
    if matched:
        kit_alpha = np.zeros(reg_bg.shape, np.float32)
        kit_rgb = np.zeros(reg_rgb.shape, np.float32)
        kit_alpha[y - Y0 : y - Y0 + kh, x - X0 : x - X0 + kw] = kit[..., 3] / 255.0
        kit_rgb[y - Y0 : y - Y0 + kh, x - X0 : x - X0 + kw] = kit[..., :3]

    fill, seam = seal_palms(reg_bg, kit_alpha)
    fg = ~reg_bg | fill
    lab, n = ndi.label(fg)
    sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
    if matched:
        touching = np.unique(lab[(kit_alpha > 0.5) & fg])
        comp = np.isin(lab, touching[touching > 0])
    else:
        # the head is the biggest drawing in the cell; keep everything near it
        head = lab == int(np.argmax(sizes)) + 1
        near = ndi.binary_dilation(head, iterations=60)
        touching = np.unique(lab[near & fg])
        comp = np.isin(lab, touching[touching > 0])
    comp &= ~np.isin(lab, np.nonzero(sizes < 25)[0] + 1)  # JPEG specks

    s_rgb, alpha = soft_edges(reg_rgb, comp, fill)
    color = s_rgb
    if matched:
        # kit colours keep the gold prop tints of assets/poses-edited
        use_kit = (kit_alpha > 0.5) & comp & ~fill
        color = np.where(use_kit[..., None], kit_rgb, s_rgb)
    # finish each sealed wrist with an ink line like the rest of the drawing
    color = np.where((seam & comp)[..., None], np.array(INK, np.float32), color)
    rgba = np.dstack([color, alpha * 255.0])
    ys, xs = np.nonzero(alpha > 0.01)
    rgba = rgba[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    how = f"merged (rmse={rmse:.3f})" if matched else f"sheet only (rmse={rmse:.3f})"
    if fill.any():
        how += f" +{int(ndi.label(fill)[1])} palm"
    return rgba, sp, how


def main() -> None:
    debug = "--debug" in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    sheets: dict = {}
    built = []
    for i, pose in enumerate(MANIFEST):
        pid = pose["id"]
        rgba, sp, how = build_from_sheet(i, pid, sheets)
        built.append((pid, rgba, sp, how, crown(rgba)))

    # one scale per sheet (median crown width) so hands touching hair can't skew it;
    # images that are not sheet crops get their own scale
    by_sheet: dict = {}
    for pid, _, sp, how, (_, _, w) in built:
        if not how.startswith("kit only"):
            by_sheet.setdefault(sp, []).append(w)
    sheet_scale = {sp: HEAD_W / float(np.median(ws)) for sp, ws in by_sheet.items()}

    for pid, rgba, sp, how, (cx, top, w) in built:
        scale = HEAD_W / w if how.startswith("kit only") else sheet_scale[sp]
        ov = OVERRIDES.get(pid, {})
        scale *= ov.get("scale", 1.0)
        cx_ = cx - ov.get("dx", 0.0) / scale
        canvas = place(rgba, cx_, top, scale)
        if pid in WRIST_CUTS:
            opaque = rgba.copy()
            opaque[..., 3] = 255
            canvas = cut_wrists(canvas, place(opaque, cx_, top, scale), WRIST_CUTS[pid])
        bbox = canvas.getbbox()
        clipped = bbox and (bbox[0] <= 0 or bbox[2] >= CANVAS or bbox[3] >= CANVAS)
        canvas.save(OUT / f"{pid}.png", optimize=True)
        if debug:
            print(f"{pid:26s} {how:34s} crown_w={w:.0f} bbox={bbox}{'  CLIPPED' if clipped else ''}")

    lines = [
        "// Auto-generated by scripts/extract-poses.py — do not edit manually.",
        "",
        "export const POSES = [",
        *[f'  {{ id: "{p["id"]}", file: "poses/{p["id"]}.png", category: "{p["category"]}" }},' for p in MANIFEST],
        "] as const;",
        "",
        'export type PoseId = (typeof POSES)[number]["id"];',
        'export type PoseCategory = (typeof POSES)[number]["category"];',
        "",
        "export const POSE_IDS: readonly PoseId[] = POSES.map((p) => p.id);",
        "",
    ]
    TS_MANIFEST.write_text("\n".join(lines), "utf8")
    print(f"Wrote {len(built)} poses to {OUT}")


if __name__ == "__main__":
    main()
