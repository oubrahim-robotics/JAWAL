import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { getServerDictionary } from "@/i18n/server";

export default async function AboutPage() {
  const { dict: t } = await getServerDictionary();

  return (
    <main className="flex-1">
      <section className="px-5 pt-16 pb-14 sm:pt-24 sm:pb-20">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="eyebrow text-cobalt text-lg mb-4">{t.about.kicker}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="text-4xl sm:text-5xl leading-[1.1] mb-6">
              {t.about.titlePrefix}
              <span className="italic text-cobalt">{t.about.titleEmphasis}</span>
              {t.about.titleSuffix}
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="text-muted text-base sm:text-lg leading-relaxed max-w-xl mx-auto">{t.about.intro}</p>
          </Reveal>
        </div>
      </section>

      <section className="px-5 py-16 border-t border-border-strong">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-10">{t.about.pillarsKicker}</p>
          </Reveal>
          <div className="flex flex-col">
            {t.about.pillars.map((item, i, arr) => (
              <Reveal key={item.title} delay={i * 0.06}>
                <div className={`py-7 ${i !== arr.length - 1 ? "border-b border-border" : ""}`}>
                  <h3 className="font-display text-xl mb-2 text-cobalt">{item.title}</h3>
                  <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 border-t border-border-strong">
        <div className="mx-auto max-w-3xl grid gap-10 sm:grid-cols-[0.85fr_1fr] items-start">
          <Reveal>
            <figure className="border border-border-strong bg-surface">
              <div className="relative aspect-[4/5]">
                <Image
                  src="/texture-artdeco.jpg"
                  alt="Art Deco facade detail, Casablanca"
                  fill
                  className="object-cover"
                  sizes="(min-width: 640px) 40vw, 100vw"
                />
              </div>
              <figcaption className="px-4 py-3 border-t border-border-strong">
                <p className="text-xs text-muted uppercase tracking-wide">{t.about.facadeCaption}</p>
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.1}>
            <div>
              <p className="eyebrow text-cobalt text-sm mb-3">{t.about.whyKicker}</p>
              <p className="text-base leading-relaxed text-foreground/90 mb-4">{t.about.whyPara1}</p>
              <p className="text-base leading-relaxed text-foreground/90">{t.about.whyPara2}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-5 py-16 border-t border-border-strong">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <p className="eyebrow text-cobalt text-sm mb-6">{t.about.fieldNotesKicker}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="border border-dashed border-border-strong p-6 flex flex-col gap-3 text-sm">
              {t.about.fieldNotes.map((row) => (
                <Row key={row.label} label={row.label} value={row.value} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-5 py-20 bg-foreground text-surface zellige-pattern-cobalt">
        <Reveal>
          <div className="mx-auto max-w-xl flex flex-col items-center text-center gap-6">
            <h2 className="text-3xl sm:text-4xl font-display">
              {t.about.closingPrefix}
              <span className="italic">{t.about.closingEmphasis}</span>
              {t.about.closingSuffix}
            </h2>
            <Link
              href="/demo"
              className="bg-surface text-foreground px-7 py-3 text-sm font-medium hover:bg-saffron-light transition-colors"
            >
              {t.about.closingCta}
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0">
      <span className="text-cobalt font-medium w-20 shrink-0">{label}</span>
      <span className="text-muted">{value}</span>
    </div>
  );
}
