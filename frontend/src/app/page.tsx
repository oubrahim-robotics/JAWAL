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
import PlansSection from "@/components/PlansSection";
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
      <section className="relative min-h-[calc(100svh-72px)] flex items-center py-14 lg:py-20">
        <HeroBackgroundVideo />
        <div className="app-container relative z-10 grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(520px,1.1fr)] items-center">
          <HeroEntrance user={!!user} primaryHref={primaryHref} />
          <PassportPanel />
        </div>
        <ScrollCue />
      </section>

      {/* HOW IT WORKS: a route of passport stamps */}
      <section className="py-20 lg:py-28 border-t border-border">
        <div className="app-container">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-10">{t.howItWorks.eyebrow}</p>
          </Reveal>
          <HowItWorks />
        </div>
      </section>

      {/* CRAFTSMANSHIP: what Micro-Scan actually reveals */}
      <section className="py-20 lg:py-28 border-t border-border bg-surface/45">
        <div className="app-container">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-2">{t.craft.eyebrow}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display text-3xl sm:text-5xl mb-12 max-w-3xl">{t.craft.heading}</h2>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-4 lg:gap-7">
            {t.craft.items.map((item, i) => (
              <Reveal key={item.label} delay={i * 0.08}>
                <figure className="group border border-border bg-surface overflow-hidden transition-transform duration-500 hover:-translate-y-2 hover:shadow-[var(--shadow-soft)]">
                  <div className="relative aspect-[4/3] lg:aspect-[4/5] overflow-hidden">
                    <Image src={craftImages[i]} alt={item.label} fill className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="(min-width: 640px) 33vw, 100vw" />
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
      <section className="py-20 lg:py-28 border-t border-border">
        <div className="app-container">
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

      {/* PLANS */}
      <section className="border-t border-border">
        <Reveal>
          <PlansSection currentTier={user?.plan} />
        </Reveal>
      </section>

      {/* CLOSING BAND: inverted for contrast */}
      <section className="px-5 py-24 lg:py-36 bg-foreground text-surface zellige-pattern-cobalt relative overflow-hidden">
        <Reveal>
          <div className="mx-auto max-w-4xl flex flex-col items-center text-center gap-8 relative">
            <h2 className="text-4xl sm:text-6xl font-display">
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
            <Link href="/guide/register" className="hover:text-cobalt transition-colors">
              {t.guidesPage.becomeGuideLink}
            </Link>
            <span className="opacity-40">·</span>
            <Link href="/host/register" className="hover:text-cobalt transition-colors">
              {t.staysPage.becomeHostLink}
            </Link>
            <span className="opacity-40">·</span>
            <Link href="/provider/register" className="hover:text-cobalt transition-colors">
              {t.servicesPage.becomeProviderLink}
            </Link>
          </div>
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
