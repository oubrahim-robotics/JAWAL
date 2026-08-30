from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
AUDIO_CACHE_DIR = DATA_DIR / "audio_cache"
DEMO_AUDIO_DIR = DATA_DIR / "demo" / "audio"
LANDMARKS_FILE = DATA_DIR / "landmarks.json"

# edge-tts voice per supported language code
LANGUAGE_VOICE_MAP = {
    "darija": "ar-MA-JamalNeural",
    "msa": "ar-SA-HamedNeural",
    "en": "en-US-AriaNeural",
    "fr": "fr-FR-DeniseNeural",
    "es": "es-ES-ElviraNeural",
    "de": "de-DE-KatjaNeural",
    "it": "it-IT-ElsaNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
}

# ISO-639-1 codes Whisper accepts. Passing this instead of letting Whisper auto-detect
# is the single biggest accuracy win on short clips — auto-detect frequently guesses
# wrong on a few seconds of speech, especially for Darija.
WHISPER_LANGUAGE_MAP = {
    "darija": "ar",
    "msa": "ar",
    "en": "en",
    "fr": "fr",
    "es": "es",
    "de": "de",
    "it": "it",
    "zh": "zh",
}

LANGUAGE_LABELS = {
    "darija": "Moroccan Darija",
    "msa": "Modern Standard Arabic",
    "en": "English",
    "fr": "French",
    "es": "Spanish",
    "de": "German",
    "it": "Italian",
    "zh": "Mandarin Chinese",
}


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://192.168.100.67:3000",
    ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
