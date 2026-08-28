"use client";

import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { useLocale } from "./LocaleProvider";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function HeroEntrance({ user, primaryHref }: { user: boolean; primaryHref: string }) {
  const { dict: t } = useLocale();

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <motion.p variants={item} className="eyebrow text-cobalt text-lg mb-5">
        {t.hero.eyebrow}
      </motion.p>
      <motion.h1 variants={item} className="text-[3rem] sm:text-6xl xl:text-7xl leading-[0.98] tracking-[-0.04em] mb-7">
        {t.hero.headline1}
        <br />
        <span className="italic text-cobalt">{t.hero.headline2}</span>
      </motion.h1>
      <motion.p variants={item} className="text-muted text-base sm:text-lg max-w-xl leading-relaxed mb-9">
        {t.hero.body}
      </motion.p>
      <motion.div variants={item} className="flex flex-wrap items-center gap-4">
        <Link
          href={primaryHref}
          className="btn-stamp bg-cobalt text-white px-8 py-4 text-sm font-medium hover:bg-cobalt-light transition-colors"
        >
          {user ? t.hero.ctaStart : t.hero.ctaSignup}
        </Link>
        <Link
          href={user ? "/profile" : "/login"}
          className="border border-border-strong px-8 py-4 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
        >
          {user ? t.hero.ctaProfile : t.hero.ctaLogin}
        </Link>
      </motion.div>
    </motion.div>
  );
}
