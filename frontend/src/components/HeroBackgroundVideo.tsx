"use client";

import { motion } from "framer-motion";

export default function HeroBackgroundVideo() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <motion.video
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/hero-bg-loop.mp4" type="video/mp4" />
      </motion.video>
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,239,224,0.92)_0%,rgba(245,239,224,0.74)_42%,rgba(245,239,224,0.22)_72%,rgba(245,239,224,0.08)_100%)] lg:block hidden" />
      <div className="absolute inset-0 bg-background/72 lg:hidden" />
    </div>
  );
}
