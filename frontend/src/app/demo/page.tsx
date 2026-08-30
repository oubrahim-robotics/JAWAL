import Reveal from "@/components/Reveal";
import DemoJourney from "@/components/DemoJourney";
import { getServerDictionary } from "@/i18n/server";

export default async function DemoPage() {
  const { dict: t } = await getServerDictionary();

  return (
    <main className="flex-1">
      <section className="px-5 pt-14 pb-10 sm:pt-20 text-center">
        <div className="mx-auto max-w-2xl">
          <Reveal>
            <p className="eyebrow text-cobalt text-lg mb-4">{t.demoPage.kicker}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="text-4xl sm:text-5xl leading-[1.1] mb-6">
              {t.demoPage.titlePrefix}
              <span className="italic text-cobalt">{t.demoPage.titleEmphasis}</span>
              {t.demoPage.titleSuffix}
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="text-muted text-base sm:text-lg leading-relaxed">{t.demoPage.body}</p>
          </Reveal>
        </div>
      </section>

      <section className="px-5 pb-24">
        <Reveal delay={0.2}>
          <DemoJourney />
        </Reveal>
      </section>
    </main>
  );
}
