"use client";

import { motion } from "framer-motion";

const STAR_POINTS =
  "50,8 56.9,33.4 79.7,20.3 66.6,43.1 92,50 66.6,56.9 79.7,79.7 56.9,66.6 50,92 43.1,66.6 20.3,79.7 33.4,56.9 8,50 33.4,43.1 20.3,20.3 43.1,33.4";

export default function ZelligeStar({
  className,
  spin = true,
  strokeWidth = 1.2,
}: {
  className?: string;
  spin?: boolean;
  strokeWidth?: number;
}) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      animate={spin ? { rotate: 360 } : undefined}
      transition={spin ? { duration: 48, repeat: Infinity, ease: "linear" } : undefined}
    >
      <polygon points={STAR_POINTS} />
      <circle cx="50" cy="50" r="8" />
    </motion.svg>
  );
}
