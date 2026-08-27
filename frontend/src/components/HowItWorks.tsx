"use client";

import { motion } from "framer-motion";
import { useLocale } from "./LocaleProvider";

export default function HowItWorks() {
  const { dict: t } = useLocale();
  const icons = [<ScanIcon key="scan" />, <ListenIcon key="listen" />, <LevelIcon key="level" />];

  return (
    <div className="relative">
      {/* connecting route line */}
      <div className="hidden sm:block absolute left-0 right-0 top-11 border-t-2 border-dashed border-border-strong/40 -z-0" />
      <div className="sm:hidden absolute top-0 bottom-0 left-11 rtl:left-auto rtl:right-11 border-l-2 rtl:border-l-0 rtl:border-r-2 border-dashed border-border-strong/40 -z-0" />

      <div className="relative grid gap-10 sm:grid-cols-3">
        {t.howItWorks.steps.map((step, i) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="flex sm:flex-col items-start sm:items-center gap-4 sm:text-center"
          >
            <motion.div
              initial={{ scale: 0.6, rotate: -8 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 + 0.15, type: "spring", stiffness: 260, damping: 16 }}
              whileHover={{ rotate: -6, scale: 1.06 }}
              className="relative z-10 flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-full border-2 border-dashed border-cobalt bg-surface text-cobalt"
            >
              {icons[i]}
            </motion.div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-saffron mb-1">{step.stop}</p>
              <h3 className="font-display text-xl mb-1.5">{step.title}</h3>
              <p className="text-sm sm:text-base text-muted leading-relaxed sm:max-w-[15rem]">{step.body}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function ScanIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 11V7h4" strokeLinecap="round" />
      <path d="M26 11V7h-4" strokeLinecap="round" />
      <path d="M6 21v4h4" strokeLinecap="round" />
      <path d="M26 21v4h-4" strokeLinecap="round" />
      <circle cx="16" cy="16" r="4.5" />
    </svg>
  );
}

function ListenIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="16" cy="16" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12.2 12.2a5.4 5.4 0 0 0 0 7.6" strokeLinecap="round" />
      <path d="M19.8 12.2a5.4 5.4 0 0 1 0 7.6" strokeLinecap="round" />
      <path d="M8.4 8.4a10.8 10.8 0 0 0 0 15.2" strokeLinecap="round" />
      <path d="M23.6 8.4a10.8 10.8 0 0 1 0 15.2" strokeLinecap="round" />
    </svg>
  );
}

function LevelIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <polygon points="16,4 19.2,12.3 28,13.3 21.3,19 23.4,27.6 16,22.9 8.6,27.6 10.7,19 4,13.3 12.8,12.3" />
    </svg>
  );
}
