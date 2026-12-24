"""Speak many lines with one loaded Kokoro model. Reads JSON lines {"say", "wav", "voice", "speed"} from stdin.

Model files are the ones HyperFrames downloads on its first `hyperframes tts` run.

A word the voice says badly can carry its sound in the International Phonetic Alphabet: "an amine⟨ɐmˈiːn⟩ group".
"""
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

HOME = Path.home() / ".cache/hyperframes/tts"
options = ort.SessionOptions()
options.intra_op_num_threads = int(os.environ.get("TTS_THREADS", "2"))
session = ort.InferenceSession(str(HOME / "models/kokoro-v1.0.onnx"), options, providers=["CPUExecutionProvider"])
kokoro = Kokoro.from_session(session, str(HOME / "voices/voices-v1.0.bin"))


def trim(audio: np.ndarray, rate: int, floor_db: float = -45, keep: float = 0.03) -> np.ndarray:
    """Cut the silence at both ends, so the line's length is the spoken length."""
    loud = np.flatnonzero(np.abs(audio) > 10 ** (floor_db / 20))
    if not loud.size:
        raise ValueError("the voice produced silence")
    pad = int(keep * rate)
    return audio[max(0, loud[0] - pad): loud[-1] + pad]


def sounds(say: str, lang: str) -> str:
    """The line as phonemes, with the given sounds in place of the words that carry them."""
    parts = re.split(r"[\w’-]*⟨([^⟩]+)⟩", say)  # text, sound, text, sound, … text
    spoken = [kokoro.tokenizer.phonemize(part, lang) if re.search(r"\w", part) else part.strip() for part in parts[::2]]
    out = spoken[0]
    for sound, text in zip(parts[1::2], spoken[1:]):
        out += f" {sound}" + (text if re.match(r"[.,:;?!]", text) else f" {text}")
    return out.strip()


for row in map(json.loads, sys.stdin):
    voice = row["voice"]
    lang, marked = "en-gb" if voice.startswith("b") else "en-us", "⟨" in row["say"]
    line = sounds(row["say"], lang) if marked else row["say"]
    audio, rate = kokoro.create(line, voice=voice, speed=float(row["speed"]), lang=lang, is_phonemes=marked)
    part = row["wav"] + ".part"
    sf.write(part, trim(audio, rate), rate, format="WAV")
    os.replace(part, row["wav"])
