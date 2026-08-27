"use client";

import { motion } from "framer-motion";
import { LANGUAGES, LanguageCode } from "@/lib/types";

interface LanguageSelectorProps {
  value: LanguageCode;
  onChange: (lang: LanguageCode) => void;
}

export default function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
  return (
    <div className="flex gap-3 overflow-x-auto px-1 py-2 w-full max-w-sm no-scrollbar">
      {LANGUAGES.map((lang) => {
        const active = value === lang.code;
        return (
          <button
            key={lang.code}
            onClick={() => onChange(lang.code)}
            className="flex flex-col items-center gap-1.5 shrink-0"
          >
            <motion.span
              animate={{
                scale: active ? 1.08 : 1,
                borderColor: active ? "var(--cobalt)" : "var(--border-strong)",
              }}
              whileHover={{ scale: 1.08, rotate: -4 }}
              whileTap={{ scale: 0.95 }}
              className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 ${
                active ? "border-solid" : "border-dashed"
              }`}
              style={{ borderColor: active ? "var(--cobalt)" : "var(--border-strong)" }}
            >
              <span className={`fi fi-${lang.country} fis !w-8 !h-8 !rounded-full`} />
            </motion.span>
            <span className={`text-[11px] whitespace-nowrap ${active ? "text-cobalt font-medium" : "text-muted"}`}>
              {lang.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
