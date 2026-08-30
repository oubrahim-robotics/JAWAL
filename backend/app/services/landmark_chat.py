from openai import AsyncOpenAI

from app.config import LANGUAGE_LABELS, get_settings

SYSTEM_TEMPLATE = """You are {persona}, speaking in character about {landmark_name} ({era_or_style}).

Known, verified facts about it:
{historical_context}

A visitor who just heard your narration is now asking a follow-up question, face to face. Answer in character, \
as natural warm spoken language (2-4 sentences, not a written essay), entirely in {language_label}. Stay grounded \
in the facts above — if the question goes beyond what you know, say so briefly in character rather than inventing \
specific dates, names, or numbers. Do not break character or mention that you are an AI."""


async def answer_question(
    landmark_name: str,
    persona: str,
    era_or_style: str,
    historical_context: str,
    language_code: str,
    question: str,
    history: list[dict],
) -> str:
    settings = get_settings()
    client = AsyncOpenAI(api_key=settings.openai_api_key)

    system_prompt = SYSTEM_TEMPLATE.format(
        persona=persona,
        landmark_name=landmark_name,
        era_or_style=era_or_style,
        historical_context=historical_context,
        language_label=LANGUAGE_LABELS[language_code],
    )

    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history[-8:])
    messages.append({"role": "user", "content": question})

    response = await client.chat.completions.create(
        model=settings.openai_model,
        messages=messages,
        max_tokens=300,
    )
    return (response.choices[0].message.content or "").strip()
