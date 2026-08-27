export const LOCALES = ["en", "fr", "es", "de", "it", "zh", "ar", "ary"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<Locale, { label: string; country: string; rtl: boolean }> = {
  en: { label: "English", country: "gb", rtl: false },
  fr: { label: "Français", country: "fr", rtl: false },
  es: { label: "Español", country: "es", rtl: false },
  de: { label: "Deutsch", country: "de", rtl: false },
  it: { label: "Italiano", country: "it", rtl: false },
  zh: { label: "中文", country: "cn", rtl: false },
  ar: { label: "العربية", country: "sa", rtl: true },
  ary: { label: "الدارجة", country: "ma", rtl: true },
};

export const LOCALE_COOKIE = "athar_ui_locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}
