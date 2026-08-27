"use client";

import { motion } from "framer-motion";

const LEGS = [
  { cx: 26, swing: 8 },
  { cx: 35, swing: -8 },
  { cx: 47, swing: -8 },
  { cx: 55, swing: 8 },
];

export default function CamelMascot() {
  return (
    <div className="relative h-24 w-full overflow-hidden">
      {/* dashed ground line, matches the itinerary motif used elsewhere */}
      <div className="absolute left-0 right-0 bottom-6 border-t-2 border-dashed border-border-strong/25" />

      <motion.div
        className="absolute bottom-6 left-0"
        initial={{ x: "-15vw" }}
        animate={{ x: "115vw" }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      >
        <motion.svg
          viewBox="0 0 100 60"
          className="h-16 w-auto text-foreground"
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* legs, behind the body */}
          {LEGS.map((leg) => (
            <motion.rect
              key={leg.cx}
              x={leg.cx - 2}
              y={38}
              width={4}
              height={18}
              rx={2}
              fill="currentColor"
              animate={{ rotate: [leg.swing, -leg.swing, leg.swing] }}
              transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: `${leg.cx}px 38px` }}
            />
          ))}

          {/* tail */}
          <path
            d="M21 28 Q13 33 16 43"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* body + single hump, one continuous silhouette */}
          <path
            d="M18 32
               C 22 19, 30 13, 36 14
               C 42 15, 45 19, 49 25
               C 53 29, 55 33, 55 38
               L 55 41
               L 18 41
               C 15 39, 15 34, 18 32
               Z"
            fill="currentColor"
          />

          {/* neck + head, one continuous silhouette springing from the shoulder */}
          <path
            d="M49 37
               C 52 29, 58 21, 65 16
               C 70 12, 75 10, 79 9.5
               C 85 9, 89 11.5, 88.5 15.5
               C 88 19, 83 20, 78 18.5
               C 74 17.5, 70 19, 66 24
               C 61 30, 56 35, 52 40
               Z"
            fill="currentColor"
          />

          {/* ear */}
          <path d="M75 10 L72 4 L79 7 Z" fill="currentColor" />
          {/* eye */}
          <circle cx="82" cy="13" r="1.1" fill="var(--background)" />
        </motion.svg>
      </motion.div>
    </div>
  );
}
