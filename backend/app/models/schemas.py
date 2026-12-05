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
    gallery: list[str] = Field(default_factory=list)


class DemoLandmarkOption(BaseModel):
    id: str
    landmark_name: str
    scan_type: ScanType


Interest = Literal[
    "culture",
    "history",
    "gastronomy",
    "nature",
    "shopping",
    "nightlife",
    "photography",
    "heritage",
    "adventure",
    "family",
]


class TripPlanRequest(BaseModel):
    days: int = Field(ge=1, le=14)
    daily_budget: int = Field(ge=0)
    currency: str = Field(min_length=1, max_length=8)
    interests: list[Interest]
    language: LanguageCode


TransportMode = Literal["walk", "petit_taxi", "tram", "bus", "car"]


class TripBlock(BaseModel):
    time: str
    title: str
    description: str
    category: str
    estimated_cost: int
    landmark_id: str | None = None
    lat: float | None = None
    lng: float | None = None
    transport_mode: TransportMode = "walk"


class TripDay(BaseModel):
    day_number: int
    theme: str
    day_total_cost: int
    blocks: list[TripBlock]


class TripPlanResult(BaseModel):
    destination: str
    currency: str
    total_estimated_cost: int
    budget_note: str
    days: list[TripDay]


class TranslateResult(BaseModel):
    transcript: str
    translated_text: str
    audio_url: str
    to_language: LanguageCode


class TextTranslateRequest(BaseModel):
    text: str
    to_language: LanguageCode


class TextTranslateResult(BaseModel):
    translated_text: str


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ScanChatResult(BaseModel):
    question: str
    answer: str
    audio_url: str | None = None
