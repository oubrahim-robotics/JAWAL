import Image from "next/image";
import Link from "next/link";
import { getServerDictionary } from "@/i18n/server";
import { getCurrentUser } from "@/lib/session";
import { LANGUAGES } from "@/lib/types";
import CamelMascot from "@/components/CamelMascot";
import HeroBackgroundVideo from "@/components/HeroBackgroundVideo";
import HeroEntrance from "@/components/HeroEntrance";
import HowItWorks from "@/components/HowItWorks";
import PassportPanel from "@/components/PassportPanel";
import Reveal from "@/components/Reveal";
import ScrollCue from "@/components/ScrollCue";
import SocialLinks from "@/components/SocialLinks";

export default async function LandingPage() {
  const user = await getCurrentUser();
  const { dict: t } = await getServerDictionary();
  const primaryHref = user ? "/scan" : "/register";
  const primaryLabel = user ? t.hero.ctaStart : t.hero.ctaSignup;

  const craftImages = ["/texture-zellige.jpg", "/texture-cedar.jpg", "/texture-stucco.jpg"];

  return (
    <main className="flex-1 overflow-x-hidden">
      {/* HERO: full screen, asymmetric layout, text left, "passport page" specimen right */}
      <section className="relative min-h-[calc(100svh-65px)] flex items-center px-5 py-14">
        <HeroBackgroundVideo />
        <div className="relative z-10 mx-auto max-w-5xl grid gap-14 lg:grid-cols-[1.1fr_0.9fr] items-center w-full">
          <HeroEntrance user={!!user} primaryHref={primaryHref} />
          <PassportPanel />
        </div>
        <ScrollCue />
      </section>

      {/* HOW IT WORKS: a route of passport stamps */}
      <section className="px-5 py-16 border-t border-border-strong">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-10">{t.howItWorks.eyebrow}</p>
          </Reveal>
          <HowItWorks />
        </div>
      </section>

      {/* CRAFTSMANSHIP: what Micro-Scan actually reveals */}
      <section className="px-5 py-16 border-t border-border-strong">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-2">{t.craft.eyebrow}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display text-2xl sm:text-3xl mb-10 max-w-lg">{t.craft.heading}</h2>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-5">
            {t.craft.items.map((item, i) => (
              <Reveal key={item.label} delay={i * 0.08}>
                <figure className="border border-border-strong bg-surface">
                  <div className="relative aspect-[4/5]">
                    <Image src={craftImages[i]} alt={item.label} fill className="object-cover" sizes="(min-width: 640px) 33vw, 100vw" />
                  </div>
                  <figcaption className="px-4 py-3 border-t border-border-strong">
                    <p className="font-display text-base">{item.label}</p>
                    <p className="text-xs text-muted">{item.detail}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES: field-guide index list */}
      <section className="px-5 py-16 border-t border-border-strong">
        <div className="mx-auto max-w-4xl">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-10">{t.features.eyebrow}</p>
          </Reveal>
          <div className="grid sm:grid-cols-2 border-t border-l rtl:border-l-0 rtl:border-r border-border">
            {t.features.items.map((feature, i) => (
              <Reveal key={feature.title} delay={i * 0.06}>
                <Feature title={feature.title} body={feature.body} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2}>
            <div className="mt-10 flex flex-wrap gap-4">
              {LANGUAGES.map((lang) => (
                <div key={lang.code} className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-dashed border-border-strong">
                    <span className={`fi fi-${lang.country} fis !w-6 !h-6 !rounded-full`} />
                  </span>
                  <span className="text-sm text-muted">{lang.label}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLOSING BAND: inverted for contrast */}
      <section className="px-5 py-20 bg-foreground text-surface zellige-pattern-cobalt relative overflow-hidden">
        <Reveal>
          <div className="mx-auto max-w-xl flex flex-col items-center text-center gap-6 relative">
            <h2 className="text-3xl sm:text-4xl font-display">
              {t.closing.prefix}
              <span className="italic">{t.closing.emphasis}</span>
              {t.closing.suffix}
            </h2>
            <Link
              href={primaryHref}
              className="bg-surface text-foreground px-7 py-3 text-sm font-medium hover:bg-saffron-light transition-colors"
            >
              {primaryLabel}
            </Link>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-border-strong">
        <CamelMascot />
        <div className="px-5 pb-8 flex flex-col items-center gap-3 text-center text-xs text-muted">
          <SocialLinks />
          <p>{t.footer}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <a href="mailto:contact@techermanos.org" className="hover:text-cobalt transition-colors">
              contact@techermanos.org
            </a>
            <span className="opacity-40">·</span>
            <a href="tel:0703285402" className="hover:text-cobalt transition-colors">
              0703285402
            </a>
            <span className="opacity-40">·</span>
            <a
              href="https://techermanos.org"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cobalt transition-colors"
            >
              techermanos.org
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="border-r rtl:border-r-0 rtl:border-l border-b border-border p-6">
      <h3 className="font-display text-lg mb-1.5 text-cobalt">{title}</h3>
      <p className="text-sm text-muted leading-relaxed">{body}</p>
    </div>
  );
}
