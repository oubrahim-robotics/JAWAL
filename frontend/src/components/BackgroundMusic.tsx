"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Music2 } from "lucide-react";

const STORAGE_KEY = "athar_music_on";

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const wanted = localStorage.getItem(STORAGE_KEY) === "1";
    if (wanted && audioRef.current) {
      audioRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      localStorage.setItem(STORAGE_KEY, "0");
    } else {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          localStorage.setItem(STORAGE_KEY, "1");
        })
        .catch(() => setPlaying(false));
    }
  }

  if (!available) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src="/bg-music.mp3"
        loop
        onError={() => setAvailable(false)}
      />
      <button
        onClick={toggle}
        aria-label={playing ? "Mute background music" : "Play background music"}
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border-strong bg-surface-raised shadow-[2px_2px_0_var(--border-strong)] hover:bg-surface transition-colors lg:bottom-5 lg:left-5"
      >
        {playing ? (
          <span className="flex items-end gap-0.5 h-3.5">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-0.5 bg-cobalt"
                animate={{ height: ["30%", "100%", "45%", "80%", "30%"] }}
                transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
              />
            ))}
          </span>
        ) : (
          <Music2 size={17} className="text-muted" />
        )}
      </button>
    </>
  );
}
