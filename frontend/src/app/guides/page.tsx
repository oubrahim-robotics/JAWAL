import Link from "next/link";
import StarRating from "@/components/StarRating";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function GuidesPage() {
  const { dict: t } = await getServerDictionary();

  const guides = await prisma.guide.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      displayName: true,
      bio: true,
      photoUrl: true,
      languages: true,
      specialties: true,
      area: true,
      priceRange: true,
      reviews: { select: { rating: true } },
    },
  });

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-10 zellige-pattern">
      <section className="w-full max-w-2xl flex flex-col items-center gap-3 text-center">
        <p className="eyebrow text-cobalt text-sm">{t.guidesPage.kicker}</p>
        <h1 className="font-display text-3xl leading-tight">
          {t.guidesPage.titlePrefix} <em className="not-italic text-cobalt">{t.guidesPage.titleEmphasis}</em>{" "}
          {t.guidesPage.titleSuffix}
        </h1>
        <p className="text-sm text-muted max-w-md">{t.guidesPage.body}</p>
      </section>

      {guides.length === 0 ? (
        <p className="text-sm text-muted">{t.guidesPage.empty}</p>
      ) : (
        <section className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-5">
          {guides.map((guide) => (
            <Link
              key={guide.id}
              href={`/guides/${guide.id}`}
              className="flex flex-col gap-3 border border-border-strong bg-surface p-5 hover:bg-surface-raised transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="stamp-ring flex h-12 w-12 shrink-0 items-center justify-center font-display italic text-lg">
                  {guide.displayName.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="font-display text-lg leading-tight">{guide.displayName}</p>
                  <p className="text-xs text-muted">{guide.area}</p>
                </div>
              </div>
              {guide.reviews.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <StarRating value={guide.reviews.reduce((s, r) => s + r.rating, 0) / guide.reviews.length} />
                  ({guide.reviews.length})
                </div>
              )}
              <p className="text-sm text-foreground/90 line-clamp-2">{guide.bio}</p>
              {guide.languages.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {guide.languages.map((lang) => (
                    <span key={lang} className="text-xs border border-border px-2 py-0.5 text-muted">
                      {lang}
                    </span>
                  ))}
                </div>
              )}
              <span className="text-sm text-cobalt mt-auto">{t.guidesPage.viewProfile} →</span>
            </Link>
          ))}
        </section>
      )}

      <p className="text-sm text-muted text-center">
        {t.guidesPage.becomeGuideCta}{" "}
        <Link href="/guide/register" className="text-cobalt underline underline-offset-4">
          {t.guidesPage.becomeGuideLink}
        </Link>
      </p>
    </main>
  );
}
