import type { Locale } from "./config";
import type { Dictionary } from "./locales/en";
import en from "./locales/en";
import fr from "./locales/fr";
import es from "./locales/es";
import de from "./locales/de";
import it from "./locales/it";
import zh from "./locales/zh";
import ar from "./locales/ar";
import ary from "./locales/ary";

export const DICTIONARIES: Record<Locale, Dictionary> = { en, fr, es, de, it, zh, ar, ary };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? en;
}

export type { Dictionary };
