"""
Synthesised SFX library + a melody-free rhythmic bed (replaces generate-sfx.mjs).

All sounds are generated (no samples to license). They are short, soft and dry
so they sit under the voice at -16..-22 dB.

Usage: python scripts/generate-sfx.py
Writes 3-assets/sounds/sfx/*.wav (48 kHz mono 16-bit) and 3-assets/sounds/beds/bed_90bpm.wav
"""
import wave
from pathlib import Path

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent          # engine/
PROJECT = ROOT.parent                                  # D:\Fares\my-video
ASSETS = PROJECT / "3-assets"
SR = 48000
rng = np.random.default_rng(20261210)


def t(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def env_ad(n: int, attack: float, decay: float, curve: float = 4.0) -> np.ndarray:
    a = int(attack * SR)
    e = np.ones(n)
    if a:
        e[:a] = np.linspace(0, 1, a) ** 1.5
    d = np.arange(n - a) / SR
    e[a:] = np.exp(-curve * d / max(decay, 1e-4))
    return e


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], btype="bandpass", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="highpass", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype="lowpass", fs=SR, output="sos"), x)


def pink(n):
    w = rng.standard_normal(n)
    b, a = [0.049922035, -0.095993537, 0.050612699, -0.004408786], [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, w)


def sweep_noise(sec, f0, f1, q=1.6, shape=None):
    """Noise through a band-pass whose centre glides f0 -> f1 (block-wise)."""
    n = int(sec * SR)
    x = pink(n)
    out = np.zeros(n)
    blk = 256
    zi = None
    for i in range(0, n, blk):
        u = i / n
        fc = f0 * (f1 / f0) ** u
        lo, hi = fc / (1 + 1 / q), min(fc * (1 + 1 / q), SR / 2 - 100)
        sos = signal.butter(2, [lo, hi], btype="bandpass", fs=SR, output="sos")
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        out[i : i + blk], zi = signal.sosfilt(sos, x[i : i + blk], zi=zi)
    if shape is not None:
        out *= shape(np.linspace(0, 1, n))
    return out


def norm(x, peak_db=-3.0):
    return x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)


def fade(x, ms=4):
    k = int(ms / 1000 * SR)
    x[-k:] *= np.linspace(1, 0, k)
    return x


def save(path: Path, x: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(np.round(x * 32767), -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ------------------------------------------------------------------ sounds
def soft_whoosh():
    s = sweep_noise(0.55, 350, 2600, q=1.3, shape=lambda u: np.sin(np.pi * u ** 0.8) ** 2)
    return fade(norm(lp(s, 7000)))


def whip_whoosh():
    s = sweep_noise(0.32, 300, 6000, q=1.8, shape=lambda u: (u ** 2.2) * np.exp(-((u - 0.85) ** 2) / 0.02) + 0.15 * u)
    return fade(norm(s, -2))


def subtle_pop():
    tt = t(0.14)
    f = 260 + 700 * np.exp(-tt * 45)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.002, 0.07)
    click = hp(rng.standard_normal(len(tt)), 2000) * env_ad(len(tt), 0.0005, 0.006) * 0.25
    return fade(norm(tone + click))


def ui_click():
    tt = t(0.06)
    a = bp(rng.standard_normal(len(tt)), 2500, 6000) * env_ad(len(tt), 0.0003, 0.008)
    b = np.sin(2 * np.pi * 1800 * tt) * env_ad(len(tt), 0.0003, 0.012) * 0.5
    late = np.roll(bp(rng.standard_normal(len(tt)), 3000, 7000) * env_ad(len(tt), 0.0003, 0.005) * 0.5, int(0.018 * SR))
    return fade(norm(a + b + late, -4))


def paper_rustle():
    n = int(0.42 * SR)
    x = hp(rng.standard_normal(n), 1800) * 0.0
    for _ in range(16):
        at = int(rng.uniform(0, 0.33) * SR)
        ln = int(rng.uniform(0.01, 0.05) * SR)
        g = hp(rng.standard_normal(ln), rng.uniform(1500, 3500)) * env_ad(ln, 0.002, ln / SR / 2) * rng.uniform(0.3, 1)
        x[at : at + ln] += g[: n - at]
    x *= np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5
    return fade(norm(lp(x, 9000), -5))


def chime_soft():
    tt = t(1.6)
    f0 = 1318.5  # E6
    x = np.zeros_like(tt)
    for ratio, amp, dec in [(1, 1, 0.9), (2.0, 0.35, 0.5), (2.76, 0.25, 0.35), (5.4, 0.1, 0.18)]:
        x += amp * np.sin(2 * np.pi * f0 * ratio * tt) * env_ad(len(tt), 0.003, dec, 3)
    x += 0.6 * np.sin(2 * np.pi * f0 * 1.5 * tt) * env_ad(len(tt), 0.003, 0.7, 3) * (tt > 0.09)
    return fade(norm(x, -6), 30)


def kick_soft():
    tt = t(0.35)
    f = 45 + 95 * np.exp(-tt * 30)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.002, 0.22, 3.5)
    x += lp(rng.standard_normal(len(tt)), 3000) * env_ad(len(tt), 0.0005, 0.004) * 0.15
    return fade(norm(x, -2))


def snap():
    tt = t(0.12)
    x = bp(rng.standard_normal(len(tt)), 1800, 5000, 3) * env_ad(len(tt), 0.0005, 0.03)
    x += np.sin(2 * np.pi * 1250 * tt) * env_ad(len(tt), 0.0005, 0.015) * 0.4
    return fade(norm(x, -3))


def riser_short():
    tt = t(0.8)
    s = sweep_noise(0.8, 300, 5000, q=2.5, shape=lambda u: u ** 2)
    tone = np.sin(2 * np.pi * np.cumsum(200 * 4 ** (tt / 0.8)) / SR) * (tt / 0.8) ** 2 * 0.25
    return fade(norm(s + tone, -4), 10)


# ------------------------------------------------- cartoon set (auto SFX)
def boing():
    """Jump: a sprung pitch wobble."""
    tt = t(0.42)
    f = 170 + 140 * np.exp(-tt * 6) * (1 + 0.35 * np.sin(2 * np.pi * 15 * tt) * np.exp(-tt * 7))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.004, 0.2, 3)
    x += 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * env_ad(len(tt), 0.004, 0.12, 3)
    return fade(norm(lp(x, 4000), -4))


def ding():
    """Idea bulb: short bright bell."""
    tt = t(0.7)
    f0 = 1760.0
    x = np.zeros_like(tt)
    for ratio, amp, dec in [(1, 1, 0.35), (2.0, 0.3, 0.18), (3.0, 0.12, 0.1)]:
        x += amp * np.sin(2 * np.pi * f0 * ratio * tt) * env_ad(len(tt), 0.002, dec, 3)
    return fade(norm(x, -7), 20)


def blip():
    """Emote pop-up: rising cartoon blip."""
    tt = t(0.12)
    f = 600 + 900 * (tt / 0.12) ** 0.6
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.002, 0.05, 3)
    return fade(norm(x, -6))


def swish():
    """Hand gesture: tiny quick air swish."""
    s = sweep_noise(0.2, 1200, 4500, q=1.5, shape=lambda u: np.sin(np.pi * u) ** 2)
    return fade(norm(s, -6))


def drip():
    """Sweat drop."""
    tt = t(0.16)
    f = 900 + 1400 * (tt / 0.16) ** 1.5
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.001, 0.04, 4)
    return fade(norm(x, -7))


def tear():
    """Paper tear: crackly noise band, getting brighter."""
    n = int(0.38 * SR)
    x = np.zeros(n)
    pos = 0
    while pos < n - 200:
        ln = int(rng.uniform(0.002, 0.012) * SR)
        g = bp(rng.standard_normal(ln), 900 + 3000 * pos / n, 6000) * rng.uniform(0.4, 1)
        x[pos : pos + ln] += g[: n - pos]
        pos += int(ln * rng.uniform(0.6, 1.1))
    x *= np.sin(np.pi * np.linspace(0, 1, n) ** 0.7)
    return fade(norm(x, -5))


def impact():
    """Punchline hit: soft low thump + short air burst."""
    tt = t(0.5)
    f = 38 + 120 * np.exp(-tt * 25)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.001, 0.3, 3)
    x += lp(rng.standard_normal(len(tt)), 2500) * env_ad(len(tt), 0.0005, 0.05) * 0.35
    return fade(norm(x, -2))


# ------------------------------------------------- library set (v5)
def dun():
    """Dramatic look: two low hits, the second longer (dun... DUN)."""
    out = np.zeros(int(1.1 * SR))
    for at, f0, dec, amp in [(0.0, 98, 0.18, 0.7), (0.32, 73.4, 0.6, 1.0)]:
        tt = t(0.8)
        x = np.zeros_like(tt)
        for ratio, a in [(1, 1), (2, 0.5), (3, 0.25), (4.2, 0.12)]:
            x += a * np.sin(2 * np.pi * f0 * ratio * tt)
        x *= env_ad(len(tt), 0.004, dec, 3) * amp
        i = int(at * SR)
        out[i : i + len(x)] += x[: len(out) - i]
    return fade(norm(lp(out, 2500), -2), 30)


def glitch():
    """Digital glitch: bit-crushed buzz bursts."""
    n = int(0.35 * SR)
    x = np.zeros(n)
    pos = 0
    while pos < n:
        ln = int(rng.uniform(0.015, 0.05) * SR)
        f = rng.uniform(80, 900)
        seg = np.sign(np.sin(2 * np.pi * f * np.arange(ln) / SR)) * rng.uniform(0.3, 1)
        seg += hp(rng.standard_normal(ln), 3000) * 0.4
        x[pos : pos + ln] += seg[: n - pos]
        pos += ln + int(rng.uniform(0, 0.02) * SR)
    x = np.round(x * 6) / 6
    return fade(norm(x, -9))


def typing():
    """Keyboard: a short burst of key clicks."""
    n = int(0.9 * SR)
    x = np.zeros(n)
    at = 0.0
    while at < 0.8:
        ln = int(0.03 * SR)
        k = bp(rng.standard_normal(ln), 1500, 5000) * env_ad(ln, 0.0003, 0.008) * rng.uniform(0.5, 1)
        i = int(at * SR)
        x[i : i + ln] += k[: n - i]
        at += rng.uniform(0.05, 0.11)
    return fade(norm(x, -8))


def confetti():
    """Party pop + paper flutter."""
    tt = t(0.9)
    pop = bp(rng.standard_normal(len(tt)), 600, 3000) * env_ad(len(tt), 0.0005, 0.03)
    flutter = hp(rng.standard_normal(len(tt)), 3000) * env_ad(len(tt), 0.05, 0.4) * 0.25
    flutter *= 0.6 + 0.4 * np.sin(2 * np.pi * 18 * tt)
    return fade(norm(pop + flutter, -4))


def whirl():
    """Spin: fast rising-falling whoosh."""
    s = sweep_noise(0.55, 400, 3500, q=2.2, shape=lambda u: np.sin(np.pi * u) ** 1.5)
    s *= 0.7 + 0.3 * np.sin(2 * np.pi * 14 * t(len(s) / SR))
    return fade(norm(s, -6))


def tick():
    """Checklist tick: pencil mark + tiny ding."""
    tt = t(0.25)
    mark = bp(rng.standard_normal(len(tt)), 2000, 7000) * env_ad(len(tt), 0.001, 0.03) * 0.6
    ding_ = np.sin(2 * np.pi * 2350 * tt) * env_ad(len(tt), 0.002, 0.08) * 0.35
    return fade(norm(mark + ding_, -7))


def thud():
    """Sad sink: soft low thud."""
    tt = t(0.4)
    f = 55 + 40 * np.exp(-tt * 18)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(tt), 0.003, 0.18, 3)
    return fade(norm(lp(x, 900), -4))


# ------------------------------------------------------------------ bed
def bed(bpm=90, bars=8):
    """Kick / rim / shaker groove, no pitch content, swung 16ths, -12 dB peak."""
    beat = 60 / bpm
    n = int(bars * 4 * beat * SR)
    out = np.zeros(n + SR)
    k = kick_soft() * 0.9
    rim = bp(snap(), 1500, 4000) * 0.35
    shaker_len = int(0.05 * SR)

    def put(x, at_sec, g=1.0):
        i = int(at_sec * SR)
        out[i : i + len(x)] += x[: len(out) - i] * g

    for bar in range(bars):
        b0 = bar * 4 * beat
        put(k, b0)
        put(k, b0 + 2 * beat, 0.8)
        if bar % 2 == 1:
            put(k, b0 + 3.5 * beat, 0.45)  # ghost
        put(rim, b0 + beat)
        put(rim, b0 + 3 * beat, 0.9)
        for s in range(16):
            swing = 0.06 * beat if s % 2 else 0.0
            sh = hp(rng.standard_normal(shaker_len), 6000) * env_ad(shaker_len, 0.003, 0.02)
            put(sh, b0 + s * beat / 4 + swing, 0.12 if s % 4 else 0.2)
    out = out[:n]
    # loop-safe: tail of the last bar folded onto the start is silent anyway
    return norm(lp(out, 11000), -12)


def main():
    sfx = ASSETS / "sounds" / "sfx"
    for name, fn in [
        ("soft_whoosh", soft_whoosh), ("whip_whoosh", whip_whoosh), ("subtle_pop", subtle_pop),
        ("ui_click", ui_click), ("paper_rustle", paper_rustle), ("chime_soft", chime_soft),
        ("kick_soft", kick_soft), ("snap", snap), ("riser_short", riser_short),
    ]:
        save(sfx / f"{name}.wav", fn())
    # the bed must come right after the original set: it draws from the same seeded rng
    save(ASSETS / "sounds" / "beds" / "bed_90bpm.wav", bed())
    for name, fn in [
        ("boing", boing), ("ding", ding), ("blip", blip), ("swish", swish), ("drip", drip),
        ("tear", tear), ("impact", impact),
        ("dun", dun), ("glitch", glitch), ("typing", typing), ("confetti", confetti),
        ("whirl", whirl), ("tick", tick), ("thud", thud),
    ]:
        save(sfx / f"{name}.wav", fn())
    print("SFX + bed written to 3-assets/sounds/sfx and 3-assets/sounds/beds")


if __name__ == "__main__":
    main()
