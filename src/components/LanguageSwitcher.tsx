"use client";

import { useState } from "react";
import { LOCALES, LOCALE_META, type Locale } from "@/i18n/config";
import { useLocale } from "./LocaleProvider";

export default function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Change site language"
        className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-dashed border-border-strong hover:border-cobalt transition-colors"
      >
        <span className={`fi fi-${LOCALE_META[locale].country} fis !w-6 !h-6 !rounded-full`} />
      </button>
      {open && (
        <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-48 bg-surface-raised border border-border-strong py-1 shadow-[3px_3px_0_var(--border-strong)] z-50">
          {LOCALES.map((code) => (
            <button
              key={code}
              onClick={() => {
                setLocale(code as Locale);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2.5 px-3 py-2 text-sm text-left rtl:text-right hover:bg-background transition-colors ${
                code === locale ? "text-cobalt font-medium" : ""
              }`}
            >
              <span className={`fi fi-${LOCALE_META[code].country} fis !w-5 !h-5 !rounded-full shrink-0`} />
              {LOCALE_META[code].label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
