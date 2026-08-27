from typing import Literal

from pydantic import BaseModel, Field

ScanType = Literal["Macro", "Micro"]
LanguageCode = Literal["darija", "msa", "en", "fr", "es", "de", "it", "zh"]


class ScanResult(BaseModel):
    scan_type: ScanType
    landmark_name: str
    confidence: float = Field(ge=0, le=1)
    era_or_style: str
    materials_detected: list[str]
    historical_context: str
    persona: str
    narrative_script: str
    quest_unlock_id: str
    quest_prompt: str
    xp_awarded: int
    badge_unlocked: str | None = None
    language: LanguageCode
    audio_url: str | None = None
    matched_landmark_id: str | None = None
    source: Literal["live", "demo"] = "live"


class DemoLandmarkOption(BaseModel):
    id: str
    landmark_name: str
    scan_type: ScanType
