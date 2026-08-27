"use client";

import { motion } from "framer-motion";
import { useLocale } from "./LocaleProvider";

export default function ScrollCue() {
  const { dict: t } = useLocale();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2, duration: 0.6 }}
      className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-muted"
    >
      <span className="eyebrow text-xs">{t.scrollCue}</span>
      <motion.span
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="text-cobalt"
      >
        ↓
      </motion.span>
    </motion.div>
  );
}
