"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useTour } from "./TourProvider";

export default function TourHint() {
  const tour = useTour();

  return (
    <AnimatePresence>
      {tour.hint && !tour.active && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-[80] w-[min(360px,calc(100vw-32px))] -translate-x-1/2 lg:bottom-5"
        >
          <div className="flex items-center gap-3 border border-border-strong bg-surface px-4 py-3 shadow-xl">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cobalt/10 text-cobalt">
              <Sparkles size={15} />
            </span>
            <p className="flex-1 text-sm">{tour.hint.hintTitle}</p>
            <button
              onClick={tour.acceptHint}
              className="shrink-0 bg-cobalt px-3 py-1.5 text-xs font-medium text-white hover:bg-cobalt-light transition-colors"
            >
              Show me
            </button>
            <button onClick={tour.dismissHint} className="shrink-0 text-muted hover:text-foreground" aria-label="Dismiss">
              <X size={15} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
