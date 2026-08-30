import { ChatTurn, DemoLandmarkOption, Interest, LanguageCode, ScanChatResult, ScanResult, ScanType, TranslateResult, TripPlanResult } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export function resolveAudioUrl(audioUrl: string | null): string | null {
  if (!audioUrl) return null;
  return `${API_BASE}${audioUrl}`;
}

export async function scanImage(
  image: Blob,
  language: LanguageCode,
  hintScanType?: ScanType
): Promise<ScanResult> {
  const form = new FormData();
  form.append("image", image, "scan.jpg");
  form.append("language", language);
  if (hintScanType) form.append("hint_scan_type", hintScanType);

  const res = await fetch(`${API_BASE}/api/scan`, { method: "POST", body: form });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Scan failed (${res.status}): ${detail}`);
  }
  return res.json();
}

export async function fetchDemoLandmarks(): Promise<DemoLandmarkOption[]> {
  const res = await fetch(`${API_BASE}/api/demo/landmarks`);
  if (!res.ok) throw new Error("Failed to load demo landmarks");
  return res.json();
}

export async function fetchDemoScan(landmarkId: string, language: LanguageCode): Promise<ScanResult> {
  const params = new URLSearchParams({ landmark_id: landmarkId, language });
  const res = await fetch(`${API_BASE}/api/demo/scan?${params.toString()}`);
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Demo scan failed (${res.status}): ${detail}`);
  }
  return res.json();
}

export async function generateTripPlan(input: {
  days: number;
  dailyBudget: number;
  currency: string;
  interests: Interest[];
  language: LanguageCode;
}): Promise<TripPlanResult> {
  const res = await fetch(`${API_BASE}/api/plan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      days: input.days,
      daily_budget: input.dailyBudget,
      currency: input.currency,
      interests: input.interests,
      language: input.language,
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Trip plan failed (${res.status}): ${detail}`);
  }
  return res.json();
}

export async function askLandmark(
  audio: Blob,
  context: { landmarkName: string; persona: string; eraOrStyle: string; historicalContext: string },
  language: LanguageCode,
  history: ChatTurn[]
): Promise<ScanChatResult> {
  const form = new FormData();
  const ext = audio.type.includes("mp4") ? "mp4" : "webm";
  form.append("audio", audio, `question.${ext}`);
  form.append("landmark_name", context.landmarkName);
  form.append("persona", context.persona);
  form.append("era_or_style", context.eraOrStyle);
  form.append("historical_context", context.historicalContext);
  form.append("language", language);
  form.append("history", JSON.stringify(history));

  const res = await fetch(`${API_BASE}/api/scan/chat`, { method: "POST", body: form });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Question failed (${res.status}): ${detail}`);
  }
  return res.json();
}

export async function translateText(text: string, toLanguage: LanguageCode): Promise<string> {
  const res = await fetch(`${API_BASE}/api/translate/text`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, to_language: toLanguage }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Translation failed (${res.status}): ${detail}`);
  }
  const data = await res.json();
  return data.translated_text;
}

export async function translateSpeech(audio: Blob, toLanguage: LanguageCode): Promise<TranslateResult> {
  const form = new FormData();
  form.append("audio", audio, "speech.webm");
  form.append("to_language", toLanguage);

  const res = await fetch(`${API_BASE}/api/translate`, { method: "POST", body: form });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Translation failed (${res.status}): ${detail}`);
  }
  return res.json();
}
