"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Award, Compass, History, Layers3, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { ScanResult } from "@/lib/types";
import { useLocale } from "./LocaleProvider";
import { speakText } from "@/lib/speech";
import LandmarkGallery from "./LandmarkGallery";
import LandmarkChat from "./LandmarkChat";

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
    if (!audioUrl) {
      if (isPlaying && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      } else {
        setIsPlaying(speakText(result.narrative_script, result.language, () => setIsPlaying(false)));
      }
      return;
    }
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
      className="relative grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,.75fr)]"
    >
      <motion.span
        initial={{ scale: 1.8, rotate: 25, opacity: 0 }}
        animate={{ scale: 1, rotate: 6, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 260, damping: 14 }}
        className="stamp-ring-saffron absolute -top-4 -right-2 z-20 flex h-20 w-20 flex-col items-center justify-center bg-surface-raised text-center shadow-lg"
      >
        <span className="font-display italic text-base text-saffron leading-none">+{result.xp_awarded}</span>
        <span className="text-[9px] tracking-wider text-muted">XP</span>
      </motion.span>

      <section className="panel-raised flex flex-col gap-7 p-6 lg:p-9">
      <div className="border-b border-border pb-6">
        <p className="text-[10px] uppercase tracking-widest text-muted mb-2">
          {result.scan_type}
          {t.resultCard.scanRecord}
        </p>
        <h1 className="font-display text-4xl leading-tight pr-14 lg:text-5xl">{result.landmark_name}</h1>
        <p className="text-sm text-cobalt italic mt-1.5">{result.persona}</p>
        <p className="text-sm text-muted mt-0.5">{result.era_or_style}</p>
      </div>

      {result.gallery.length > 0 && <LandmarkGallery photos={result.gallery} title={result.landmark_name} />}
      <div className="grid gap-4 sm:grid-cols-2"><div className="bg-background p-5"><div className="flex items-center gap-2 text-cobalt"><History size={17}/><p className="text-xs uppercase tracking-wider">Era & style</p></div><p className="mt-3 font-display text-xl">{result.era_or_style}</p></div><div className="bg-background p-5"><div className="flex items-center gap-2 text-saffron"><Layers3 size={17}/><p className="text-xs uppercase tracking-wider">Materials</p></div><div className="mt-3 flex flex-wrap gap-2">{result.materials_detected.map(m => <span key={m} className="rounded-full border border-border bg-surface px-3 py-1 text-xs">{m}</span>)}</div></div></div>
      <div><div className="mb-3 flex items-center gap-2 text-cobalt"><Sparkles size={17}/><p className="text-xs uppercase tracking-wider">The story</p></div><p className="text-base leading-8 text-foreground/85">{result.historical_context}</p></div>
      <div className="border-l-2 border-cobalt bg-background p-5"><div className="mb-2 flex items-center gap-2 text-cobalt"><Compass size={17}/><p className="text-xs uppercase tracking-wide">{t.resultCard.nextQuest}</p></div><p className="text-sm leading-relaxed">{result.quest_prompt}</p></div>
      </section>
      <aside className="flex flex-col gap-5">
      {isNewBadge && result.badge_unlocked && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="panel-raised flex items-center gap-3 border-dashed border-saffron px-5 py-4"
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

        <div className="panel-raised p-6"><p className="eyebrow mb-4 text-sm text-cobalt">Audio guide</p><div className="flex items-center gap-4">
          <button
            onClick={togglePlay}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cobalt text-white shadow-lg"
            aria-label={isPlaying ? "Pause narration" : "Play narration"}
          >
            {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
          </button>
          <div className="flex-1">
            <p className="text-sm">{t.resultCard.listen}</p>
            <p className="text-xs text-muted">
              {audioUrl ? `${t.resultCard.narratedBy} ${result.persona}` : "Using your browser's voice"}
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
          {audioUrl && <audio
            ref={audioRef}
            src={audioUrl}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          />}</div>
        </div>
      <LandmarkChat result={result} />
      <button
        onClick={onScanAgain}
        className="flex items-center justify-center gap-2 bg-foreground py-4 text-sm font-medium text-surface hover:bg-cobalt transition-colors"
      >
        <RotateCcw size={16}/>{t.resultCard.scanAgain}
      </button>
      </aside>
    </motion.div>
  );
}
