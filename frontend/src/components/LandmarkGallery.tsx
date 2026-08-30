"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";

export default function LandmarkGallery({ photos, title }: { photos: string[]; title: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;

  function show(delta: number) {
    setOpenIndex((current) => {
      if (current === null) return current;
      return (current + delta + photos.length) % photos.length;
    });
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-cobalt">
        <Images size={17} />
        <p className="text-xs uppercase tracking-wider">Gallery</p>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {photos.map((src, index) => (
          <button
            key={src}
            onClick={() => setOpenIndex(index)}
            className="h-28 w-40 shrink-0 overflow-hidden rounded-lg border border-border bg-cover bg-center transition-opacity hover:opacity-90"
            style={{ backgroundImage: `url(${src})` }}
            aria-label={`Open photo ${index + 1} of ${title}`}
          />
        ))}
      </div>

      <AnimatePresence>
        {openIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpenIndex(null);
            }}
          >
            <button
              onClick={() => setOpenIndex(null)}
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              aria-label="Close gallery"
            >
              <X size={18} />
            </button>

            {photos.length > 1 && (
              <button
                onClick={() => show(-1)}
                className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-6"
                aria-label="Previous photo"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <motion.img
              key={photos[openIndex]}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              src={photos[openIndex]}
              alt={`${title} photo ${openIndex + 1}`}
              className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain"
            />

            {photos.length > 1 && (
              <button
                onClick={() => show(1)}
                className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-6"
                aria-label="Next photo"
              >
                <ChevronRight size={20} />
              </button>
            )}

            {photos.length > 1 && (
              <p className="absolute bottom-6 text-xs text-white/70">
                {openIndex + 1} / {photos.length}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
