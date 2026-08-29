"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import Logo from "./Logo";

export default function AuthSplit({ eyebrow, title, body, children, variant = "traveler" }: { eyebrow: string; title: string; body?: string; children: ReactNode; variant?: "traveler" | "guide" | "host" | "provider" }) {
  const labels = variant === "guide" ? ["Local knowledge", "Direct messages", "Flexible tours"] : variant === "host" ? ["Manage stays", "Meet travelers", "Grow bookings"] : variant === "provider" ? ["Offer your skills", "Direct messages", "Get booked"] : ["Scan culture", "Plan journeys", "Meet locals"];
  return (
    <main className="grid min-h-[calc(100svh-72px)] flex-1 lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-foreground p-12 text-surface lg:flex lg:flex-col xl:p-16">
        <video autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover opacity-40"><source src="/hero-bg-loop.mp4" type="video/mp4" /></video>
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(23,19,15,.96),rgba(23,19,15,.44))]" />
        <div className="relative z-10"><Logo /></div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 my-auto max-w-xl"><p className="eyebrow mb-5 text-lg text-red-300">{eyebrow}</p><h2 className="font-display text-5xl leading-[1.02] xl:text-7xl">Your doorway to a more human Morocco.</h2><p className="mt-6 max-w-lg text-base leading-relaxed text-white/65">{body ?? "One account connects every story, itinerary, local expert and unforgettable stay."}</p></motion.div>
        <div className="relative z-10 grid grid-cols-3 gap-3">{labels.map((label, i) => <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 + i * .1 }} className="border-t border-white/20 pt-4 text-sm text-white/70"><span className="mb-2 block text-red-300">0{i + 1}</span>{label}</motion.div>)}</div>
      </section>
      <section className="relative flex items-center justify-center overflow-hidden p-5 py-12 sm:p-10"><div className="grid-fade absolute inset-0"/><motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }} className="relative w-full max-w-lg"><div className="mb-8"><p className="eyebrow mb-2 text-sm text-cobalt">{eyebrow}</p><h1 className="font-display text-4xl leading-tight">{title}</h1></div>{children}</motion.div></section>
    </main>
  );
}
