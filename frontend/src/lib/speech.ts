import type { LanguageCode } from "./types";

const VOICE_LANGUAGES: Record<LanguageCode, string> = {
  darija: "ar-MA",
  msa: "ar-SA",
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  it: "it-IT",
  zh: "zh-CN",
};

export function speakText(text: string, language: LanguageCode, onEnd?: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = VOICE_LANGUAGES[language];
  utterance.onend = onEnd ?? null;
  utterance.onerror = onEnd ?? null;
  window.speechSynthesis.speak(utterance);
  return true;
}
