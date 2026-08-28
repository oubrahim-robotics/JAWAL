"use client";

import { motion } from "framer-motion";
import ZelligeStar from "./ZelligeStar";

export default function PassportPanel() {
  return (
    <div className="relative mx-auto w-full max-w-2xl aspect-[4/3] lg:aspect-[5/4]">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, rotate: 0 }}
        animate={{ opacity: 1, scale: 1, rotate: 2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 overflow-hidden border border-border-strong bg-surface"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/hero-loop.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-surface/72" />
      </motion.div>

      <div className="absolute inset-0 flex items-center justify-center rotate-2">
        <ZelligeStar className="w-40 h-40 text-cobalt drop-shadow-[0_1px_1px_rgba(251,247,236,0.9)]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 1.5, rotate: -30 }}
        animate={{ opacity: 1, scale: 1, rotate: -12 }}
        transition={{ duration: 0.5, delay: 0.5, ease: "backOut" }}
        whileHover={{ rotate: -6, scale: 1.05 }}
        className="stamp-ring absolute -top-3 -left-3 flex h-24 w-24 flex-col items-center justify-center bg-surface-raised text-center px-2 shadow-[2px_2px_0_var(--border-strong)]"
      >
        <span className="font-display italic text-xs text-brick leading-tight">Habous</span>
        <span className="font-display italic text-xs text-brick leading-tight">Master</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 1.5, rotate: 30 }}
        animate={{ opacity: 1, scale: 1, rotate: 6 }}
        transition={{ duration: 0.5, delay: 0.65, ease: "backOut" }}
        whileHover={{ rotate: 10, scale: 1.05 }}
        className="stamp-ring-saffron absolute -bottom-4 -right-2 flex h-20 w-20 flex-col items-center justify-center bg-surface-raised text-center shadow-[2px_2px_0_var(--border-strong)]"
      >
        <span className="font-display italic text-lg text-saffron">+100</span>
        <span className="text-[10px] tracking-wider text-muted">XP</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12, rotate: -3 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="absolute bottom-6 left-4 bg-surface-raised border border-border-strong px-3 py-2 shadow-[2px_2px_0_var(--border-strong)]"
      >
        <p className="text-[10px] tracking-wider text-muted uppercase">Macro-Scan</p>
        <p className="font-display text-sm">Hassan II Mosque</p>
      </motion.div>
    </div>
  );
}
