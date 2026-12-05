#!/usr/bin/env python3
"""Voice file -> 03_transcripts/<name>.json with word-level timestamps.

Usage: .venv/bin/python scripts/transcribe.py 01_raw/voice/take1.mp3 [--language en]
"""
import argparse
import json
from pathlib import Path

from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
MODEL = "large-v3-turbo"
# Pinned model snapshot so the laptop and the VM transcribe with the exact same weights.
REVISION = "0a363e9161cbc7ed1431c9597a8ceaf0c4f78fcf"


def run(audio, language, device, compute_type):
    model = WhisperModel(MODEL, device=device, compute_type=compute_type,
                         download_root=str(ROOT / ".models"), revision=REVISION)
    segments, info = model.transcribe(audio, language=language, word_timestamps=True, vad_filter=True,
                                      condition_on_previous_text=False)
    # Segments are lazy: GPU failures only surface while iterating.
    words = [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
             for s in segments for w in s.words]
    return {"language": info.language, "duration": round(info.duration, 3),
            "text": " ".join(w["word"] for w in words), "words": words}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("audio", type=Path)
    parser.add_argument("--language")
    args = parser.parse_args()
    if not args.audio.is_file():
        raise SystemExit(f"Audio file not found: {args.audio}")

    try:
        result = run(str(args.audio), args.language, "cuda", "int8_float16")
    except (RuntimeError, ValueError) as error:
        print(f"GPU unavailable ({error}); using CPU")
        result = run(str(args.audio), args.language, "cpu", "int8")

    out = ROOT / "03_transcripts" / f"{args.audio.stem}.json"
    out.write_text(json.dumps(result, indent=2, ensure_ascii=False))
    print(f"{len(result['words'])} words, {result['duration']}s -> {out}")


if __name__ == "__main__":
    main()
