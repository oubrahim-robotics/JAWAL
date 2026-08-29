import Link from "next/link";
import { notFound } from "next/navigation";
import BookGuideButton from "@/components/BookGuideButton";
import MessageGuideButton from "@/components/MessageGuideButton";
import ReviewSection from "@/components/ReviewSection";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function GuideDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { dict: t } = await getServerDictionary();

  const guide = await prisma.guide.findUnique({
    where: { id },
    select: {
      id: true,
      displayName: true,
      bio: true,
      photoUrl: true,
      languages: true,
      specialties: true,
      area: true,
      priceRange: true,
      dailyRate: true,
      currency: true,
      status: true,
    },
  });

  if (!guide || guide.status !== "APPROVED") {
    notFound();
  }

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-8 zellige-pattern">
      <div className="w-full max-w-xl">
        <Link href="/guides" className="text-sm text-muted hover:text-foreground transition-colors">
          ← {t.guideDetail.backToGuides}
        </Link>
      </div>

      <section className="w-full max-w-xl flex flex-col gap-6 border border-border-strong bg-surface p-7">
        <div className="flex items-center gap-4">
          <span className="stamp-ring flex h-20 w-20 shrink-0 bg-cover bg-center" style={{ backgroundImage: `url(${guide.photoUrl})` }} aria-label={`${guide.displayName} profile photo`} />
          <div>
            <h1 className="font-display text-2xl leading-tight">{guide.displayName}</h1>
            <p className="text-sm text-muted">{guide.area}</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">{guide.bio}</p>

        <div className="flex flex-col gap-4">
          {guide.languages.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.guidesPage.languagesLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {guide.languages.map((lang) => (
                  <span key={lang} className="text-xs border border-border px-2.5 py-1 text-muted">
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          )}

          {guide.specialties.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.guidesPage.specialtiesLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {guide.specialties.map((s) => (
                  <span key={s} className="text-xs border border-border px-2.5 py-1 text-muted">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {guide.priceRange && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.guidesPage.priceLabel}</p>
              <p className="text-sm">{guide.priceRange}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <MessageGuideButton guideId={guide.id} />
          {guide.dailyRate && (
            <BookGuideButton guideId={guide.id} dailyRate={guide.dailyRate} currency={guide.currency} />
          )}
        </div>
      </section>

      <section className="w-full max-w-xl">
        <ReviewSection kind="guide" targetId={guide.id} />
      </section>
    </main>
  );
}
