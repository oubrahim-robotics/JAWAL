"use client";

import { HelpCircle } from "lucide-react";
import { useTour } from "./TourProvider";

export default function TourLauncher() {
  const tour = useTour();

  if (!tour.available || tour.active) return null;

  return (
    <button
      onClick={tour.start}
      aria-label="Replay app tour"
      title="Replay app tour"
      className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-4 z-[70] flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface text-cobalt shadow-lg hover:bg-cobalt hover:text-white transition-colors lg:bottom-24 lg:left-5"
    >
      <HelpCircle size={20} />
    </button>
  );
}
