"""
Render lines to WAV with one Piper voice, for scripts/media/build-audio.ts.

Reads one JSON object on stdin: {"model": "<path to .onnx>", "jobs": [{"text": "...", "out": "<wav path>"}]}.
Loads the voice once and writes one WAV per job, printing each finished path,
so the caller can encode while later lines are still being rendered.

Run with the Python that has piper-tts installed (a venv outside the repo):
the app itself never imports this, and nothing here runs at request time.
"""

import json
import sys
import wave

from piper_tts import PiperVoice


def main() -> None:
    request = json.load(sys.stdin)
    voice = PiperVoice.load(request["model"])
    for job in request["jobs"]:
        with wave.open(job["out"], "wb") as wav:
            voice.synthesize_wav(job["text"], wav)
        print(job["out"], flush=True)


if __name__ == "__main__":
    main()
