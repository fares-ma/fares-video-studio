"""
Word-level transcription with faster-whisper (large-v3-turbo, local cache only).

Replaces the whisper.cpp route for this machine: the model is already in the
Hugging Face cache, so nothing is downloaded. Word timestamps feed the storyboard
(each on-screen word pops exactly when it is spoken).

Usage:
  python scripts/transcribe.py <slug> [--prompt "terms..."] [--model large-v3-turbo]
Reads 3-assets/voice/<slug>.mp3 (the master, so times match the reel). Writes to 1-episodes/<slug>/data/:
  words.json      [{ "text", "start", "end", "prob" }, ...]
  words.txt       word@seconds, one line, handy for writing the timeline
  transcript.md   readable lines with timestamps for the storyboard
"""
import argparse
import glob
import json
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

from faster_whisper import WhisperModel

MODELS = {
    "large-v3-turbo": "mobiuslabsgmbh/faster-whisper-large-v3-turbo",
    "medium": "Systran/faster-whisper-medium",
}

# Egyptian Arabic + the English tech words he mixes in; biases spelling only.
DEFAULT_PROMPT = (
    "فيديو بالعامية المصرية عن البرمجة والذكاء الاصطناعي. "
    "AI, MCP, Tools, Programming, Languages, Claude, ChatGPT, Subscribe, Prompt, Workflow."
)


def load(model_key: str, device_pref: str) -> WhisperModel:
    repo = MODELS.get(model_key, model_key)
    # CPU by default: this PC has a CUDA GPU but not the cuBLAS 12 runtime.
    backends = [("cpu", "int8")] if device_pref == "cpu" else [("cuda", "int8_float32"), ("cpu", "int8")]
    for device, compute in backends:
        try:
            m = WhisperModel(repo, device=device, compute_type=compute, local_files_only=True)
            print(f"model={repo} device={device} compute={compute}", file=sys.stderr)
            return m
        except Exception as e:  # noqa: BLE001 - try the next backend
            print(f"  {device}/{compute} unavailable: {str(e)[:120]}", file=sys.stderr)
    raise SystemExit("No usable backend for faster-whisper")


def decode_16k(path: str) -> np.ndarray:
    """Decode any audio to 16 kHz mono float32 with Remotion's bundled ffmpeg
    (faster-whisper's own PyAV decoder breaks with the installed av version)."""
    root = Path(__file__).resolve().parent.parent
    ff = (glob.glob(str(root / "node_modules/@remotion/compositor-*/ffmpeg.exe"))
          + glob.glob(str(root / "node_modules/@remotion/compositor-*/ffmpeg")) + ["ffmpeg"])[0]
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "a.wav"
        subprocess.run([ff, "-y", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(out)], check=True)
        with wave.open(str(out)) as w:
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    return pcm.astype(np.float32) / 32768.0


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("slug", help="episode slug (or a path to an audio file)")
    ap.add_argument("--model", default="large-v3-turbo")
    ap.add_argument("--prompt", default="")
    ap.add_argument("--language", default="ar")
    ap.add_argument("--device", default="cpu", choices=["cpu", "auto"])
    a = ap.parse_args()

    root = Path(__file__).resolve().parent.parent
    audio = a.slug if Path(a.slug).suffix else str(root.parent / "3-assets" / "voice" / f"{a.slug}.mp3")
    slug = Path(audio).stem
    model = load(a.model, a.device)
    segments, info = model.transcribe(
        decode_16k(audio),
        language=a.language,
        word_timestamps=True,
        vad_filter=False,
        beam_size=5,
        initial_prompt=(DEFAULT_PROMPT + " " + a.prompt).strip(),
        condition_on_previous_text=False,
    )
    words, lines = [], []
    for seg in segments:
        lines.append(f"`{seg.start:6.2f} – {seg.end:6.2f}`  {seg.text.strip()}")
        for w in seg.words or []:
            words.append({"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "prob": round(w.probability, 3)})

    ep = root.parent / "1-episodes" / slug / "data"
    ep.mkdir(parents=True, exist_ok=True)
    (ep / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), "utf8")
    (ep / "words.txt").write_text(" ".join(f"{w['text']}@{w['start']:.2f}" for w in words) + "\n", "utf8")
    (ep / "transcript.md").write_text(
        f"# Transcript — {slug}\n\n(duration {info.duration:.2f}s, language {info.language})\n\n" + "\n\n".join(lines) + "\n",
        "utf8",
    )
    print(f"{len(words)} words -> 1-episodes/{slug}/data/words.json, words.txt, transcript.md")


if __name__ == "__main__":
    main()
