"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Award, Pause, Play } from "lucide-react";
import { ScanResult } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

interface ResultCardProps {
  result: ScanResult;
  audioUrl: string | null;
  isNewBadge: boolean;
  onScanAgain: () => void;
}

export default function ResultCard({ result, audioUrl, isNewBadge, onScanAgain }: ResultCardProps) {
  const { dict: t } = useLocale();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.play().catch(() => {});
  }, [audioUrl]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-sm flex flex-col gap-5 pb-10 border border-border-strong bg-surface px-5 pt-6"
    >
      <motion.span
        initial={{ scale: 1.8, rotate: 25, opacity: 0 }}
        animate={{ scale: 1, rotate: 6, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 14 }}
        className="stamp-ring-saffron absolute -top-4 -right-3 flex h-16 w-16 flex-col items-center justify-center bg-surface-raised text-center"
      >
        <span className="font-display italic text-base text-saffron leading-none">+{result.xp_awarded}</span>
        <span className="text-[9px] tracking-wider text-muted">XP</span>
      </motion.span>

      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted mb-2">
          {result.scan_type}
          {t.resultCard.scanRecord}
        </p>
        <h1 className="font-display text-2xl leading-tight pr-14">{result.landmark_name}</h1>
        <p className="text-sm text-cobalt italic mt-1.5">{result.persona}</p>
        <p className="text-sm text-muted mt-0.5">{result.era_or_style}</p>
      </div>

      {isNewBadge && result.badge_unlocked && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="flex items-center gap-3 border border-dashed border-saffron px-4 py-3"
        >
          <motion.span
            initial={{ rotate: -20, scale: 1.6 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ delay: 0.6, type: "spring", stiffness: 300, damping: 12 }}
            className="stamp-ring-saffron flex h-9 w-9 shrink-0 items-center justify-center text-xs"
          >
            <Award size={17} />
          </motion.span>
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted">{t.resultCard.newBadge}</p>
            <p className="text-sm font-display italic text-saffron">{result.badge_unlocked}</p>
          </div>
        </motion.div>
      )}

      {audioUrl && (
        <div className="flex items-center gap-3 border border-border px-4 py-3">
          <button
            onClick={togglePlay}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-foreground text-surface text-xs"
            aria-label={isPlaying ? "Pause narration" : "Play narration"}
          >
            {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          </button>
          <div className="flex-1">
            <p className="text-sm">{t.resultCard.listen}</p>
            <p className="text-xs text-muted">
              {t.resultCard.narratedBy} {result.persona}
            </p>
          </div>
          {isPlaying && (
            <div className="flex items-end gap-0.5 h-4">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-0.5 bg-cobalt"
                  animate={{ height: ["30%", "100%", "50%", "80%", "30%"] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
                />
              ))}
            </div>
          )}
          <audio
            ref={audioRef}
            src={audioUrl}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {result.materials_detected.map((m) => (
          <span key={m} className="text-xs border border-border px-2.5 py-1 text-muted">
            {m}
          </span>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-foreground/90">{result.historical_context}</p>

      <div className="border-l-2 border-cobalt pl-4 py-1">
        <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1">{t.resultCard.nextQuest}</p>
        <p className="text-sm leading-relaxed">{result.quest_prompt}</p>
      </div>

      <button
        onClick={onScanAgain}
        className="mt-1 border border-border-strong py-3 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
      >
        {t.resultCard.scanAgain}
      </button>
    </motion.div>
  );
}
