"""
Voice mastering for the reels (replaces scripts/process-audio.mjs).

Measured on the first recording (external mic): the room is already very quiet
(noise floor -65..-85 dBFS); compared with the standard speech spectrum the voice
has a hump at 500-630 Hz and a 4-10 dB hole at 1.25-2.5 kHz (dull, less clear),
and peaks hit 0 dBFS. So the chain is EQ-first, with NO spectral
denoise unless the noise floor is actually high (that was adding "watery"
artifacts), and no tanh saturation (that was adding distortion).

Chain: mono -> HPF 85 Hz -> tone EQ (de-mud, presence, air) -> de-esser ->
downward expander (clean gaps) -> RMS compressor (3:1, soft knee) ->
pause tightening -> -14 LUFS (BS.1770) -> true-peak limiter (-1.5 dBTP).

Usage:
  python scripts/process-audio.py <slug> [--new-cuts] [--keep-silences] [--hold OUT_SEC:SECONDS ...]

Reads   1-episodes/<slug>/recording.(wav|mp3|m4a|...)
        1-episodes/<slug>/data/cuts.json    pause cuts of an earlier run; reused automatically
                                            so the timeline keeps its timing (--new-cuts re-detects)
        1-episodes/<slug>/data/audio.json   optional {"holds": ["59.04:0.4", ...]} (see --hold)
Writes  3-assets/voice/<slug>.mp3           the master the reel plays
        1-episodes/<slug>/data/cuts.json    only when cuts are (re)detected
        engine/tmp/<slug>_master.wav        scratch
"""
import argparse
import glob
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d

ROOT = Path(__file__).resolve().parent.parent          # engine/
PROJECT = ROOT.parent                                  # D:\Fares\my-video
ASSETS = PROJECT / "3-assets"
SR = 48000


# ---------------------------------------------------------------- io
def ffmpeg() -> str:
    c = glob.glob(str(ROOT / "node_modules/@remotion/compositor-*/ffmpeg.exe")) + glob.glob(
        str(ROOT / "node_modules/@remotion/compositor-*/ffmpeg")
    )
    return c[0] if c else "ffmpeg"


def read_wav(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path)) as w:
        sr, ch, sw, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        b = w.readframes(n)
    if sw == 3:
        a = np.frombuffer(b, np.uint8).reshape(-1, 3).astype(np.int32)
        v = a[:, 0] | (a[:, 1] << 8) | (a[:, 2] << 16)
        x = np.where(v >= 1 << 23, v - (1 << 24), v) / float(1 << 23)
    elif sw == 2:
        x = np.frombuffer(b, np.int16) / 32768.0
    elif sw == 4:
        x = np.frombuffer(b, np.int32) / float(1 << 31)
    else:
        raise ValueError(f"unsupported sample width {sw}")
    return x.reshape(-1, ch).mean(axis=1).astype(np.float64), sr


def load_any(path: str) -> np.ndarray:
    """Any input -> mono float @ 48 kHz (24-bit WAV read directly, else via ffmpeg)."""
    p = Path(path)
    if p.suffix.lower() == ".wav":
        try:
            x, sr = read_wav(p)
            if sr != SR:
                g = np.gcd(sr, SR)
                x = signal.resample_poly(x, SR // g, sr // g)
            return x
        except (wave.Error, ValueError):
            pass
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "a.wav"
        subprocess.run([ffmpeg(), "-y", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(out)], check=True)
        x, _ = read_wav(out)
    return x


def write_wav16(path: Path, x: np.ndarray, sr: int) -> None:
    pcm = np.clip(np.round(x * 32767), -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


# ---------------------------------------------------------------- filters
def biquad(kind: str, f0: float, q: float = 0.707, gain_db: float = 0.0) -> np.ndarray:
    """RBJ cookbook biquad as an SOS row."""
    a = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / SR
    cw, sw = np.cos(w0), np.sin(w0)
    al = sw / (2 * q)
    if kind == "peak":
        b = [1 + al * a, -2 * cw, 1 - al * a]
        d = [1 + al / a, -2 * cw, 1 - al / a]
    elif kind == "highshelf":
        s = 2 * np.sqrt(a) * al
        b = [a * ((a + 1) + (a - 1) * cw + s), -2 * a * ((a - 1) + (a + 1) * cw), a * ((a + 1) + (a - 1) * cw - s)]
        d = [(a + 1) - (a - 1) * cw + s, 2 * ((a - 1) - (a + 1) * cw), (a + 1) - (a - 1) * cw - s]
    elif kind == "lowshelf":
        s = 2 * np.sqrt(a) * al
        b = [a * ((a + 1) - (a - 1) * cw + s), 2 * a * ((a - 1) - (a + 1) * cw), a * ((a + 1) - (a - 1) * cw - s)]
        d = [(a + 1) + (a - 1) * cw + s, -2 * ((a - 1) + (a + 1) * cw), (a + 1) + (a - 1) * cw - s]
    elif kind == "highpass":
        b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
        d = [1 + al, -2 * cw, 1 - al]
    else:
        raise ValueError(kind)
    return np.array([*np.array(b) / d[0], 1.0, d[1] / d[0], d[2] / d[0]])


def envelope_db(x: np.ndarray, attack_ms: float, release_ms: float) -> np.ndarray:
    """RMS-ish envelope in dB with separate attack / release (vectorised per block)."""
    p = x * x
    # one-pole smoothing with attack/release in a tight loop over 1 ms blocks
    blk = SR // 1000
    n = len(p) // blk + 1
    pb = np.pad(p, (0, n * blk - len(p))).reshape(n, blk).mean(axis=1)
    aa = np.exp(-1.0 / attack_ms)
    rr = np.exp(-1.0 / release_ms)
    env = np.empty(n)
    e = 0.0
    for i in range(n):
        v = pb[i]
        c = aa if v > e else rr
        e = c * e + (1 - c) * v
        env[i] = e
    env = np.repeat(env, blk)[: len(x)]
    return 10 * np.log10(env + 1e-12)


def db_to_gain(db: np.ndarray) -> np.ndarray:
    return 10 ** (db / 20)


# ---------------------------------------------------------------- chain
def tone(x: np.ndarray) -> np.ndarray:
    sos = np.vstack([
        biquad("highpass", 85, 0.707),
        biquad("highpass", 85, 0.707),
        # tuned against the long-term average speech spectrum (LTASS): this
        # mic/voice has a hump at 500-630 Hz and a hole at 1.25-2.5 kHz
        biquad("peak", 290, 1.0, -2.0),      # a little mud
        biquad("peak", 560, 1.2, -3.0),      # honk / boxiness
        biquad("peak", 2000, 1.0, +5.5),     # fills the 2 kHz hole -> clarity
        biquad("peak", 3400, 1.2, +1.0),     # presence
        biquad("highshelf", 9000, 0.7, +2.0)  # air
    ])
    return signal.sosfilt(sos, x)


def deess(x: np.ndarray) -> np.ndarray:
    band_sos = signal.butter(4, [5500, 10000], btype="bandpass", fs=SR, output="sos")
    band = signal.sosfilt(band_sos, x)
    b_db = envelope_db(band, 1, 60)
    f_db = envelope_db(x, 5, 120)
    # sibilance = band much louder relative to the whole signal than usual
    over = np.clip(b_db - f_db + 9, 0, None)  # dB above "normal" s-level
    red = np.minimum(8.0, over * 0.8)
    return x - band * (1 - db_to_gain(-red))


def expander(x: np.ndarray, floor_db: float) -> np.ndarray:
    env = envelope_db(x, 2, 150)
    below = np.clip(floor_db - env, 0, 24)
    return x * db_to_gain(-below * 0.5)


def compressor(x: np.ndarray, thresh_db: float, ratio: float = 3.0, knee: float = 6.0) -> np.ndarray:
    env = envelope_db(x, 8, 140)
    over = env - thresh_db
    gr = np.where(
        over <= -knee / 2, 0.0,
        np.where(over >= knee / 2, over * (1 - 1 / ratio), (1 - 1 / ratio) * (over + knee / 2) ** 2 / (2 * knee)),
    )
    return x * db_to_gain(-gr)


def lufs(x: np.ndarray) -> float:
    """Integrated loudness, ITU-R BS.1770-4."""
    k = np.vstack([biquad("highshelf", 1681.97, 0.7071752, 3.99984), biquad("highpass", 38.1355, 0.5003270)])
    y = signal.sosfilt(k, x)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    if len(y) < blk:
        return -70.0
    ms = np.array([np.mean(y[i : i + blk] ** 2) for i in range(0, len(y) - blk + 1, hop)])
    l = -0.691 + 10 * np.log10(ms + 1e-12)
    g = ms[l > -70]
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    g2 = ms[(l > -70) & (l > rel)]
    return float(-0.691 + 10 * np.log10(g2.mean()))


def limiter(x: np.ndarray, ceiling_db: float = -1.5) -> np.ndarray:
    ceil = db_to_gain(ceiling_db)
    up = np.abs(signal.resample_poly(x, 4, 1))
    peak = up.reshape(-1, 4).max(axis=1)[: len(x)] if len(up) >= 4 * len(x) else np.abs(x)
    look = int(0.005 * SR)
    need = np.minimum(1.0, ceil / np.maximum(maximum_filter1d(peak, 2 * look + 1), 1e-9))
    # smooth: instant attack (already looked ahead), 60 ms release
    rel = np.exp(-1.0 / (0.06 * SR))
    g = np.empty_like(need)
    cur = 1.0
    for i in range(len(need)):
        cur = need[i] if need[i] < cur else rel * cur + (1 - rel) * need[i]
        g[i] = cur
    return x * g


# ---------------------------------------------------------------- pauses
def frame_db(x: np.ndarray, win: int) -> np.ndarray:
    n = len(x) // win
    return 10 * np.log10((x[: n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12)


def detect_cuts(x: np.ndarray, min_sil=0.36, keep=0.14, lead=0.06, trail=0.5):
    """Return (cuts, bursts): cuts = [(raw_start, raw_end)] in seconds to remove."""
    win = int(0.02 * SR)
    db = frame_db(x, win)
    speech = db[db > db.max() - 40]
    thresh = max(np.median(speech) - 24, db.max() - 55)
    silent = db < thresh
    cuts, i, n = [], 0, len(db)
    while i < n:
        if not silent[i]:
            i += 1
            continue
        j = i
        while j < n and silent[j]:
            j += 1
        a, b = i * 0.02, j * 0.02
        if i == 0:
            if b - lead > 0:
                cuts.append((0.0, b - lead))
        elif j == n:
            if b - a > trail:
                cuts.append((a + trail, len(x) / SR))
        elif b - a >= min_sil:
            cuts.append((a + keep / 2, b - keep / 2))
        i = j
    return cuts


def cuts_from_segments(seg_json: Path, raw_len_sec: float):
    """Rebuild cut regions from an earlier run so speech timing stays identical."""
    d = json.loads(seg_json.read_text("utf8"))
    segs = d["segments"]
    cuts = []
    off = [s["outStartSec"] - s["rawStartSec"] for s in segs]
    if off[0] < 0:
        cuts.append((0.0, -off[0]))
    for k in range(1, len(segs)):
        removed = off[k - 1] - off[k]
        if removed > 1e-3:
            gap_a, gap_b = segs[k - 1]["rawEndSec"], segs[k]["rawStartSec"]
            mid = (gap_a + gap_b) / 2
            cuts.append((mid - removed / 2, mid + removed / 2))
    tail_raw_end = segs[-1]["rawEndSec"] + (d["outDurationSec"] - segs[-1]["outEndSec"])
    if tail_raw_end < raw_len_sec:
        cuts.append((tail_raw_end, raw_len_sec))
    return cuts, d["outDurationSec"]


def apply_cuts(x: np.ndarray, cuts) -> tuple[np.ndarray, list]:
    fade = int(0.008 * SR)
    keep, pos = [], 0
    for a, b in sorted(cuts):
        ia, ib = int(round(a * SR)), int(round(b * SR))
        if ia > pos:
            keep.append((pos, ia))
        pos = max(pos, ib)
    if pos < len(x):
        keep.append((pos, len(x)))
    parts = []
    ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fade))
    for k, (a, b) in enumerate(keep):
        seg = x[a:b].copy()
        if len(seg) > 2 * fade:
            if k > 0:
                seg[:fade] *= ramp
            if k < len(keep) - 1:
                seg[-fade:] *= ramp[::-1]
        parts.append(seg)
    return np.concatenate(parts), keep


def segments_json(x_raw: np.ndarray, keep_spans, out_len: int) -> dict:
    """Speech bursts with raw->out times (same schema as before, reusable via --reuse-cuts)."""
    win = int(0.02 * SR)
    db = frame_db(x_raw, win)
    thresh = max(np.median(db[db > db.max() - 40]) - 24, db.max() - 55)
    active = db >= thresh
    bursts, i, n = [], 0, len(db)
    while i < n:
        if not active[i]:
            i += 1
            continue
        j, gap = i, 0
        while j < n and gap <= 11:
            gap = 0 if active[j] else gap + 1
            j += 1
        bursts.append((i * win, (j - gap) * win))
        i = j
    def to_out(s):
        o = 0
        for a, b in keep_spans:
            if a <= s <= b:
                return o + (s - a)
            o += b - a
        return None
    segs = []
    for a, b in bursts:
        oa, ob = to_out(a), to_out(b)
        if oa is None or ob is None:
            continue
        segs.append({
            "index": len(segs) + 1,
            "rawStartSec": round(a / SR, 3), "rawEndSec": round(b / SR, 3),
            "outStartSec": round(oa / SR, 3), "outEndSec": round(ob / SR, 3),
            "durationSec": round((ob - oa) / SR, 3),
        })
    return {"rawDurationSec": round(len(x_raw) / SR, 3), "outDurationSec": round(out_len / SR, 3), "segments": segs}


# ---------------------------------------------------------------- main
def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", help="episode folder name, e.g. 01-first-study-day")
    ap.add_argument("--input", help="override the recording path")
    ap.add_argument("--new-cuts", action="store_true", help="re-detect pauses even if cuts.json exists (changes timing!)")
    ap.add_argument("--keep-silences", action="store_true")
    ap.add_argument("--lufs", type=float, default=-14.0)
    ap.add_argument(
        "--hold", action="append", default=[], metavar="OUT_SEC:SECONDS",
        help="insert a pause of SECONDS at output time OUT_SEC (times before any hold); "
             "lets a beat breathe longer, e.g. --hold 59.65:2.0. Repeatable.",
    )
    a = ap.parse_args()

    ep = PROJECT / "1-episodes" / a.slug
    rec = Path(a.input) if a.input else next(iter(sorted(ep.glob("recording.*"))), None)
    if rec is None or not rec.exists():
        raise SystemExit(f"No recording: put the raw voice at {ep / 'recording.wav'}")
    cuts_file = ep / "data" / "cuts.json"
    audio_json = ep / "data" / "audio.json"
    settings = json.loads(audio_json.read_text("utf8")) if audio_json.exists() else {}
    holds = a.hold or settings.get("holds", [])
    reuse = cuts_file.exists() and not a.new_cuts and not a.keep_silences

    raw = load_any(str(rec))
    raw_peak = 20 * np.log10(np.abs(raw).max() + 1e-12)
    # pre-gain so speech sits around -23 dBFS before dynamics
    win = int(0.02 * SR)
    fdb = frame_db(raw, win)
    speech_db = float(np.median(fdb[fdb > fdb.max() - 30]))
    x = raw * db_to_gain(-23 - speech_db)
    x = tone(x)
    x = deess(x)
    x = expander(x, floor_db=-48)
    x = compressor(x, thresh_db=-24, ratio=3.0)

    target_len = None
    if a.keep_silences:
        cuts = []
    elif reuse:
        cuts, target_len = cuts_from_segments(cuts_file, len(raw) / SR)
        print(f"reusing {cuts_file.relative_to(PROJECT)} (timing unchanged)")
    else:
        cuts = detect_cuts(x)
    y, keep = apply_cuts(x, cuts)
    if target_len is not None:
        n = int(round(target_len * SR))
        y = np.pad(y, (0, max(0, n - len(y))))[:n]

    cut_len = len(y)
    # pauses inserted on purpose (room to breathe for a calm beat)
    for spec in sorted(holds, key=lambda h: -float(h.split(":")[0])):
        at, dur = (float(v) for v in spec.split(":"))
        i = int(round(at * SR))
        y = np.concatenate([y[:i], np.zeros(int(round(dur * SR)), y.dtype), y[i:]])

    # the limiter shaves a little loudness off, so converge in two passes
    pre = y
    gain = a.lufs - lufs(pre)
    for _ in range(2):
        y = limiter(pre * db_to_gain(gain), -1.5)
        gain += a.lufs - lufs(y)
    final_lufs = lufs(y)

    slug = a.slug
    tmp = ROOT / "tmp"
    tmp.mkdir(exist_ok=True)
    (ASSETS / "voice").mkdir(parents=True, exist_ok=True)
    master = tmp / f"{slug}_master.wav"
    write_wav16(master, y, SR)
    mp3 = ASSETS / "voice" / f"{slug}.mp3"
    subprocess.run([ffmpeg(), "-y", "-v", "error", "-i", str(master), "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)
    if not reuse and not a.keep_silences:
        cuts_file.parent.mkdir(parents=True, exist_ok=True)
        cuts_file.write_text(json.dumps(segments_json(raw, keep, cut_len), indent=2), "utf8")
        print(f"cuts -> {cuts_file.relative_to(PROJECT)}")

    print(
        f"raw {len(raw)/SR:.2f}s (peak {raw_peak:.1f} dBFS, speech {speech_db:.1f} dBFS) -> {len(y)/SR:.2f}s, "
        f"{final_lufs:.1f} LUFS, peak {20*np.log10(np.abs(y).max()+1e-12):.1f} dBFS"
        + (f", holds {holds}" if holds else "") + f"\n  {mp3}"
    )


if __name__ == "__main__":
    main()
