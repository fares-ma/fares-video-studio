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

# Per-pose fine tuning, checked visually on a burgundy contact sheet:
#  scale: multiplies the automatic scale (hand-redrawn 26/39 were drawn bigger)
#  dx:    horizontal nudge in canvas px (a hand on the hair skews the crown centre)
OVERRIDES: dict[str, dict[str, float]] = {
    "13_confused_scratching": {"dx": -66},
    "28_facepalm": {"dx": -22},
    "26_count_three": {"scale": 0.93},
    "39_snap_fingers_smirk": {"scale": 0.91},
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


def soft_edges(rgb: np.ndarray, fg: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Alpha for the 3px band next to the background, with the white matte un-mixed."""
    alpha = fg.astype(np.float32)
    band = fg & ~ndi.binary_erosion(fg, iterations=3)
    mn = rgb.min(axis=2)
    alpha[band] = np.clip((255.0 - mn[band]) / 135.0, 0.0, 1.0)
    out = rgb.copy()
    a = np.maximum(alpha[band][:, None], 1e-3)
    out[band] = np.clip((rgb[band] - 255.0 * (1.0 - a)) / a, 0, 255)
    return out, alpha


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


def build_from_sheet(i: int, pid: str, sheets: dict) -> tuple[np.ndarray, Path, str]:
    sp = sheet_path(i)
    if sp not in sheets:
        rgb = np.asarray(Image.open(sp).convert("RGB"), dtype=np.float32)
        sheets[sp] = (rgb, rgb.mean(axis=2) / 255.0, sheet_background(rgb))
    rgb, gray, bg = sheets[sp]
    src = EDITED / f"{pid}.png"
    if not src.exists():
        src = KIT / "poses" / f"{pid}.png"
    kit = load_rgba(src)
    k = i % 8
    x, y, rmse = locate(gray, kit, (k % 4, k // 4))
    if rmse > MATCH_MAX_RMSE:
        return kit, sp, f"kit only (no sheet match, rmse={rmse:.3f})"

    kh, kw = kit.shape[:2]
    # work region: kit rect padded generously
    pad = 220
    X0, Y0 = max(0, x - pad), max(0, y - pad)
    X1, Y1 = min(rgb.shape[1], x + kw + pad), min(rgb.shape[0], y + kh + pad)
    reg_rgb, reg_bg = rgb[Y0:Y1, X0:X1], bg[Y0:Y1, X0:X1]
    kit_alpha = np.zeros(reg_bg.shape, np.float32)
    kit_rgb = np.zeros(reg_rgb.shape, np.float32)
    kit_alpha[y - Y0 : y - Y0 + kh, x - X0 : x - X0 + kw] = kit[..., 3] / 255.0
    kit_rgb[y - Y0 : y - Y0 + kh, x - X0 : x - X0 + kw] = kit[..., :3]

    fg = ~reg_bg
    lab, n = ndi.label(fg)
    touching = np.unique(lab[(kit_alpha > 0.5) & fg])
    comp = np.isin(lab, touching[touching > 0])
    # ignore JPEG specks
    small = ndi.sum(np.ones_like(lab), lab, range(1, n + 1)) < 25
    comp &= ~np.isin(lab, np.nonzero(small)[0] + 1)

    s_rgb, s_alpha = soft_edges(reg_rgb, comp)
    alpha = np.maximum(s_alpha, kit_alpha)
    use_kit = kit_alpha > 0.5
    color = np.where(use_kit[..., None], kit_rgb, s_rgb)
    rgba = np.dstack([color, alpha * 255.0])
    ys, xs = np.nonzero(alpha > 0.01)
    rgba = rgba[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    return rgba, sp, f"merged (rmse={rmse:.3f})"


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
        if how.startswith("merged"):
            by_sheet.setdefault(sp, []).append(w)
    sheet_scale = {sp: HEAD_W / float(np.median(ws)) for sp, ws in by_sheet.items()}

    for pid, rgba, sp, how, (cx, top, w) in built:
        scale = sheet_scale[sp] if how.startswith("merged") else HEAD_W / w
        ov = OVERRIDES.get(pid, {})
        scale *= ov.get("scale", 1.0)
        canvas = place(rgba, cx - ov.get("dx", 0.0) / scale, top, scale)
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
