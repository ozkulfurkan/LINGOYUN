"""Records the stories and the exam talks with natural voices (LNG-54).

Runs on a computer, never in the app: needs no key and no account. The voice is
Kokoro-82M (Apache-2.0), an open text-to-speech model. Each story or
talk becomes one audio file, so it plays without gaps; the start time of every
sentence goes into the timings.json next to the texts (the reader marks the
sentence being read). In a talk every speaker has a voice of their own.

    python3 -m venv .venv-tts && .venv-tts/bin/pip install kokoro-onnx soundfile
    # model-files-v1.0 release of github.com/thewh1teagle/kokoro-onnx:
    # kokoro-v1.0.onnx and voices-v1.0.bin go into one folder
    .venv-tts/bin/python scripts/story-voices.py <model folder> [story or talk id ...]

Needs ffmpeg. Run it again for a text that changed: the audio.test.ts next to
it fails until then.
"""

import json
import re
import subprocess
import sys
import tempfile
from multiprocessing import Pool
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "src/content"
AUDIO = ROOT / "assets/audio"
WORKERS = 2  # each uses about two cores and 1 GB

# The best rated American voices of the model: one tells, one explains.
VOICES = {"tale": "af_heart", "article": "af_bella"}
WOMEN, MEN = ("af_heart", "af_bella"), ("am_michael", "am_fenrir")
# Speakers of the exam talks; a new name must be added to one of the two.
MALE = {"Tom", "Jack", "Ben", "Sam", "Peter", "Nick", "Ryan", "James", "Mike", "Richard"}
MALE |= {"Paul", "Robert", "Mark"}
FEMALE = {"Lisa", "Emma", "Mia", "Kate", "Anna", "Maria", "Lucy", "Linda", "Amy", "Sarah"}
FEMALE |= {"Nina", "Rachel", "Helen", "Claire", "Laura", "Megan", "Olivia"}
# Slow for beginners and children, normal speech from B2 on.
SPEED = {"L1": 0.8, "L2": 0.84, "L3": 0.88}
SPEED |= {"A1": 0.84, "A2": 0.9, "B1": 0.95, "B2": 1.0, "C1": 1.0, "C2": 1.0}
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


# The model learned its own signs for some sounds (its phonemizer, "misaki"),
# but kokoro-onnx hands it plain IPA from espeak: "boy" then sounds like "bye".
# Order matters: long signs first.
SIGNS = [("aɪ", "I"), ("aʊ", "W"), ("eɪ", "A"), ("ɔɪ", "Y"), ("oʊ", "O"), ("dʒ", "ʤ"), ("tʃ", "ʧ")]
SIGNS += [("əl", "ᵊl"), ("ɚ", "əɹ"), ("ɜːɹ", "ɜɹ"), ("ɜː", "ɜɹ"), ("ɪə", "iə"), ("ɐ", "ə")]
SIGNS += [("ː", ""), ("ɾ", "T"), ("ʔ", "t"), ("r", "ɹ")]


def phonemes(text: str) -> str:
    for written, said in SAY.items():
        text = re.sub(rf"\b{re.escape(written)}\b", said, text)
    sounds = kokoro.tokenizer.phonemize(text, "en-us")
    for ipa, sign in SIGNS:
        sounds = sounds.replace(ipa, sign)
    # The word "I" (I'm, I'll …) needs its light stress, or the voice swallows it.
    return re.sub(r"(?<![^\s\"“'])I(?=(m|v|d|l|ᵊl)?\b)", "ˌI", sounds)


def trimmed(audio: np.ndarray, rate: int) -> np.ndarray:
    loud = np.flatnonzero(np.abs(audio) > 0.006)
    if len(loud) == 0:
        raise ValueError("silent sentence")
    pad = int(rate * 0.06)
    return audio[max(0, loud[0] - pad) : loud[-1] + pad]


def story_job(story: dict) -> dict:
    voice = VOICES[story["kind"]]
    lines = [
        (sentence["target"], voice, SENTENCE_GAP if i < len(paragraph) - 1 else PARAGRAPH_GAP)
        for paragraph in story["paragraphs"]
        for i, sentence in enumerate(paragraph)
    ]
    return {"id": story["id"], "kind": "stories", "speed": SPEED[story["band"]], "lines": lines}


def talk_job(n: int, talk: dict) -> dict:
    def voice(speaker: str) -> str:
        if speaker not in MALE | FEMALE:
            raise ValueError(f"no voice chosen for {speaker}")
        # Talks take turns with the voices, so two in a row sound different.
        return (MEN if speaker in MALE else WOMEN)[n % 2]

    lines = [(line["text"], voice(line["speaker"]), SENTENCE_GAP) for line in talk["lines"]]
    return {"id": talk["id"], "kind": "exam", "speed": SPEED[talk["level"]], "lines": lines}


def load(folder: str) -> None:
    global kokoro
    kokoro = Kokoro(str(next(Path(folder).glob("*.onnx"))), str(next(Path(folder).glob("*.bin"))))


def record(job: dict) -> tuple[dict, dict]:
    parts, starts, texts, length, rate = [], [], [], 0, 24000
    for text, voice, gap in job["lines"]:
        audio, rate = kokoro.create(phonemes(text), voice=voice, speed=job["speed"], is_phonemes=True)
        audio = trimmed(audio, rate)
        # Every line equally loud, whoever speaks.
        audio = audio * (LEVEL / np.sqrt(np.mean(audio[np.abs(audio) > 0.006] ** 2)))
        starts.append(round(length / rate, 2))
        texts.append(text)
        parts += [audio, np.zeros(int(rate * gap), dtype=audio.dtype)]
        length += len(parts[-2]) + len(parts[-1])
    whole = np.clip(np.concatenate(parts), -0.97, 0.97)
    out = AUDIO / job["kind"]
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, whole, rate)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-c:a", "aac", "-b:a", BITRATE]
            + ["-movflags", "+faststart", str(out / f"{job['id']}.m4a")],
            check=True,
        )
    return job, {"duration": round(length / rate, 2), "starts": starts, "texts": texts}


def main() -> None:
    folder, wanted = sys.argv[1], sys.argv[2:]
    jobs = [
        story_job(story)
        for group in ("adult", "kid")
        for story in json.loads((CONTENT / f"stories/tr-en-{group}.json").read_text())["stories"]
    ]
    talks = json.loads((CONTENT / "exam/tr-en-listening.json").read_text())["items"]
    jobs += [talk_job(n, talk) for n, talk in enumerate(talks)]
    jobs = [job for job in jobs if not wanted or job["id"] in wanted]
    done = {"stories": {}, "exam": {}}
    with Pool(WORKERS, load, (folder,)) as pool:
        for job, timing in pool.imap_unordered(record, jobs):
            done[job["kind"]][job["id"]] = timing
            print(job["id"], timing["duration"], flush=True)
    for kind, new in done.items():
        path = CONTENT / kind / "timings.json"
        old = json.loads(path.read_text()) if path.exists() else {}
        if new:
            path.write_text(json.dumps({**old, **new}, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
