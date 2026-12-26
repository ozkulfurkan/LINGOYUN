"""Records the adult stories with a natural voice (LNG-54).

Runs on a computer, never in the app: needs no key and no account. The voice is
Kokoro-82M (Apache-2.0), an open text-to-speech model. Each story becomes one
audio file, so it plays without gaps; the start time of every sentence goes
into timings.json, which the reader uses to mark the sentence being read.

    python3 -m venv .venv-tts && .venv-tts/bin/pip install kokoro-onnx soundfile
    # model-files-v1.0 release of github.com/thewh1teagle/kokoro-onnx:
    # kokoro-v1.0.onnx and voices-v1.0.bin go into one folder
    .venv-tts/bin/python scripts/story-voices.py <model folder> [story id ...]

Needs ffmpeg. Run it again for a story whose English text changed
(src/content/stories/audio.test.ts fails until then).
"""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
STORIES = ROOT / "src/content/stories/tr-en-adult.json"
OUT = ROOT / "assets/audio/stories"
TIMINGS = ROOT / "src/content/stories/timings.json"

# The two best rated American voices of the model: one tells, one explains.
VOICES = {"tale": "af_heart", "article": "af_bella"}
# Slower for beginners, close to normal speech for B2.
SPEED = {"A1": 0.84, "A2": 0.9, "B1": 0.95, "B2": 1.0}
# Silence after a sentence and after a paragraph, in seconds.
SENTENCE_GAP, PARAGRAPH_GAP = 0.4, 0.85
LEVEL = 0.075  # loudness (RMS) every story is brought to
BITRATE = "40k"

# What the voice should say where the spelling misleads it.
SAY = {
    "Hodja": "Hoja",
    "Türkiye": "Tourkeeyay",
    "cezve": "jezveh",
    "Cai Lun": "Tsai Loon",
    "Sultanhanı": "Sultan hanuh",
}


def spoken(text: str) -> str:
    for written, said in SAY.items():
        text = re.sub(rf"\b{re.escape(written)}\b", said, text)
    return text


def trimmed(audio: np.ndarray, rate: int) -> np.ndarray:
    loud = np.flatnonzero(np.abs(audio) > 0.006)
    if len(loud) == 0:
        raise ValueError("silent sentence")
    pad = int(rate * 0.06)
    return audio[max(0, loud[0] - pad) : loud[-1] + pad]


def record(kokoro: Kokoro, story: dict) -> dict:
    parts, starts, texts, length, rate = [], [], [], 0, 24000
    for paragraph in story["paragraphs"]:
        for i, sentence in enumerate(paragraph):
            audio, rate = kokoro.create(
                spoken(sentence["target"]),
                voice=VOICES[story["kind"]],
                speed=SPEED[story["band"]],
                lang="en-us",
            )
            audio = trimmed(audio, rate)
            starts.append(round(length / rate, 2))
            texts.append(sentence["target"])
            gap = SENTENCE_GAP if i < len(paragraph) - 1 else PARAGRAPH_GAP
            parts += [audio, np.zeros(int(rate * gap), dtype=audio.dtype)]
            length += len(parts[-2]) + len(parts[-1])
    whole = np.concatenate(parts)
    gain = LEVEL / np.sqrt(np.mean(whole[np.abs(whole) > 0.006] ** 2))
    whole = np.clip(whole * gain, -0.97, 0.97)
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, whole, rate)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-c:a", "aac", "-b:a", BITRATE]
            + ["-movflags", "+faststart", str(OUT / f"{story['id']}.m4a")],
            check=True,
        )
    return {"duration": round(length / rate, 2), "starts": starts, "texts": texts}


def main() -> None:
    folder, wanted = Path(sys.argv[1]), sys.argv[2:]
    kokoro = Kokoro(str(next(folder.glob("*.onnx"))), str(next(folder.glob("*.bin"))))
    timings = json.loads(TIMINGS.read_text()) if TIMINGS.exists() else {}
    for story in json.loads(STORIES.read_text())["stories"]:
        if wanted and story["id"] not in wanted:
            continue
        timings[story["id"]] = record(kokoro, story)
        print(story["id"], timings[story["id"]]["duration"], flush=True)
    TIMINGS.write_text(json.dumps(timings, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
