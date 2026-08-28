import json

from openai import AsyncOpenAI

from app.config import get_settings
from app.services.database import grounding_context

RESPONSE_SCHEMA = {
    "type": "json_schema",
    "json_schema": {
        "name": "jowal_trip_plan",
        "strict": True,
        "schema": {
            "type": "object",
            "properties": {
                "destination": {"type": "string"},
                "currency": {"type": "string"},
                "total_estimated_cost": {"type": "integer"},
                "budget_note": {"type": "string"},
                "days": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "day_number": {"type": "integer"},
                            "theme": {"type": "string"},
                            "day_total_cost": {"type": "integer"},
                            "blocks": {
                                "type": "array",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "time": {"type": "string"},
                                        "title": {"type": "string"},
                                        "description": {"type": "string"},
                                        "category": {
                                            "type": "string",
                                            "enum": [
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
                                                "transport",
                                                "rest",
                                            ],
                                        },
                                        "estimated_cost": {"type": "integer"},
                                        "landmark_id": {"type": ["string", "null"]},
                                    },
                                    "required": [
                                        "time",
                                        "title",
                                        "description",
                                        "category",
                                        "estimated_cost",
                                        "landmark_id",
                                    ],
                                    "additionalProperties": False,
                                },
                            },
                        },
                        "required": ["day_number", "theme", "day_total_cost", "blocks"],
                        "additionalProperties": False,
                    },
                },
            },
            "required": ["destination", "currency", "total_estimated_cost", "budget_note", "days"],
            "additionalProperties": False,
        },
    },
}

SYSTEM_PROMPT = """You are jowal (جوال), an AI trip planner for Casablanca, Morocco.

Build a realistic, walkable day-by-day itinerary from the traveler's stated duration, daily budget, and \
interests. Ground activities in the verified local database below whenever relevant, using each entry's "id" as \
the block's landmark_id so the app can link back to it. If you suggest something not in the database (a meal, a \
rest stop, a generic shopping street), leave landmark_id null and keep it plausible and generic rather than \
inventing a specific named business that may not exist.

VERIFIED DATABASE:
{grounding}

Field guidance:
- Write everything (theme, title, description, budget_note) in {language_label} ({language_code}).
- Each day should have 4-6 time blocks spanning roughly 09:00-21:00, including at least one meal block.
- category must reflect the block's dominant nature; prefer categories the traveler picked as interests when a \
reasonable fit exists, but don't force a bad fit.
- estimated_cost is in the given currency, per person, integer, 0 for free activities.
- day_total_cost is the sum of that day's block costs. total_estimated_cost is the sum across all days.
- budget_note: one short sentence noting whether the plan fits the stated daily budget, and by how much.
- Keep descriptions to 1-2 concise sentences, written for someone deciding whether to go, not a narration script.
"""


async def generate_trip_plan(
    days: int,
    daily_budget: int,
    currency: str,
    interests: list[str],
    language_code: str,
    language_label: str,
) -> dict:
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    system_prompt = SYSTEM_PROMPT.format(
        grounding=grounding_context(),
        language_label=language_label,
        language_code=language_code,
    )

    interests_text = ", ".join(interests) if interests else "no particular preference, keep it well-rounded"
    user_text = (
        f"Plan a {days}-day trip to Casablanca. Daily budget: {daily_budget} {currency} per person. "
        f"Interests: {interests_text}."
    )

    response = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_text},
        ],
        response_format=RESPONSE_SCHEMA,
        max_tokens=2500,
    )

    return json.loads(response.choices[0].message.content)
