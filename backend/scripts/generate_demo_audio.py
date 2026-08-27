"""One-time setup script: pre-generates the static demo MP3s referenced by demo/scans.json
so the live pitch's Demo Mode makes zero network calls. Run before the hackathon demo:

    python scripts/generate_demo_audio.py
"""

import asyncio
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import edge_tts

from app.config import DEMO_AUDIO_DIR, LANGUAGE_VOICE_MAP, DATA_DIR

SCANS_FILE = DATA_DIR / "demo" / "scans.json"


async def main():
    DEMO_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    with open(SCANS_FILE, encoding="utf-8") as f:
        scans = json.load(f)["scans"]

    for entry in scans:
        landmark_id = entry["landmark_id"]
        language = entry["language"]
        script = entry["result"]["narrative_script"]
        voice = LANGUAGE_VOICE_MAP[language]
        out_path = DEMO_AUDIO_DIR / f"{landmark_id}_{language}.mp3"

        print(f"Generating {out_path.name} with voice {voice} ...")
        communicate = edge_tts.Communicate(script, voice)
        await communicate.save(str(out_path))
        print(f"  done ({out_path.stat().st_size} bytes)")

    print("All demo audio assets generated.")


if __name__ == "__main__":
    asyncio.run(main())
