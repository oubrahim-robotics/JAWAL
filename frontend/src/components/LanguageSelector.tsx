"use client";

import { motion } from "framer-motion";
import { LANGUAGES, LanguageCode } from "@/lib/types";

interface LanguageSelectorProps {
  value: LanguageCode;
  onChange: (lang: LanguageCode) => void;
  layout?: "scroll" | "grid";
}

export default function LanguageSelector({ value, onChange, layout = "scroll" }: LanguageSelectorProps) {
  return (
    <div className={layout === "grid" ? "grid w-full grid-cols-2 gap-2" : "flex w-full gap-3 overflow-x-auto px-1 py-2 no-scrollbar"}>
      {LANGUAGES.map((lang) => {
        const active = value === lang.code;
        return (
          <button
            key={lang.code}
            onClick={() => onChange(lang.code)}
            className={layout === "grid" ? `flex min-w-0 items-center gap-2.5 border px-3 py-2.5 text-left transition-colors ${active ? "border-cobalt bg-cobalt/5" : "border-border bg-surface-raised hover:border-border-strong"}` : "flex shrink-0 flex-col items-center gap-1.5"}
            type="button"
            aria-pressed={active}
          >
            <motion.span
              animate={{
                scale: active ? 1.08 : 1,
                borderColor: active ? "var(--cobalt)" : "var(--border-strong)",
              }}
              whileHover={{ scale: 1.08, rotate: -4 }}
              whileTap={{ scale: 0.95 }}
              className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 ${layout === "grid" ? "h-8 w-8" : "h-11 w-11"} ${
                active ? "border-solid" : "border-dashed"
              }`}
              style={{ borderColor: active ? "var(--cobalt)" : "var(--border-strong)" }}
            >
              <span className={`fi fi-${lang.country} fis !rounded-full ${layout === "grid" ? "!h-6 !w-6" : "!h-8 !w-8"}`} />
            </motion.span>
            <span className={`${layout === "grid" ? "truncate text-xs" : "whitespace-nowrap text-[11px]"} ${active ? "text-cobalt font-medium" : "text-muted"}`}>
              {lang.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
