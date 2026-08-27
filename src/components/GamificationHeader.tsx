"use client";

import { motion } from "framer-motion";
import AnimatedNumber from "./AnimatedNumber";
import { useLocale } from "./LocaleProvider";
import { levelForXp } from "@/lib/xp";

interface GamificationHeaderProps {
  xp: number;
  badgeCount: number;
}

export default function GamificationHeader({ xp, badgeCount }: GamificationHeaderProps) {
  const { dict: t } = useLocale();
  const { level, progress, nextLevelXp } = levelForXp(xp);

  return (
    <div className="w-full max-w-sm flex items-center gap-4 border border-border-strong bg-surface px-4 py-3.5">
      <motion.div
        key={level}
        initial={{ scale: 1.3, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
        className="stamp-ring flex h-11 w-11 shrink-0 items-center justify-center font-display italic text-base"
      >
        {level}
      </motion.div>
      <div className="flex-1">
        <div className="flex items-center justify-between text-xs text-muted mb-1.5 tracking-wide">
          <span>
            <AnimatedNumber value={xp} /> XP
          </span>
          <span>{nextLevelXp} XP</span>
        </div>
        <div className="h-[3px] w-full bg-border overflow-hidden">
          <motion.div
            className="h-full bg-cobalt"
            initial={{ width: 0 }}
            animate={{ width: `${Math.round(progress * 100)}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-sm text-saffron shrink-0 border-l border-border pl-4">
        <span className="font-display italic">
          <AnimatedNumber value={badgeCount} />
        </span>
        <span className="text-xs text-muted">{t.profile.badgesHeading}</span>
      </div>
    </div>
  );
}
