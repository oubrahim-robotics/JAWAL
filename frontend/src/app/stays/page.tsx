import Link from "next/link";
import StarRating from "@/components/StarRating";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function StaysPage() {
  const { dict: t } = await getServerDictionary();

  const stays = await prisma.stay.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      area: true,
      pricePerNight: true,
      currency: true,
      capacity: true,
      amenities: true,
      photoUrl: true,
      host: { select: { displayName: true } },
      reviews: { select: { rating: true } },
    },
  });

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-10 zellige-pattern">
      <section className="w-full max-w-2xl flex flex-col items-center gap-3 text-center">
        <p className="eyebrow text-cobalt text-sm">{t.staysPage.kicker}</p>
        <h1 className="font-display text-3xl leading-tight">
          {t.staysPage.titlePrefix} <em className="not-italic text-cobalt">{t.staysPage.titleEmphasis}</em>{" "}
          {t.staysPage.titleSuffix}
        </h1>
        <p className="text-sm text-muted max-w-md">{t.staysPage.body}</p>
      </section>

      {stays.length === 0 ? (
        <p className="text-sm text-muted">{t.staysPage.empty}</p>
      ) : (
        <section className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-5">
          {stays.map((stay) => (
            <Link
              key={stay.id}
              href={`/stays/${stay.id}`}
              className="flex flex-col gap-3 border border-border-strong bg-surface p-5 hover:bg-surface-raised transition-colors"
            >
              <div>
                <p className="font-display text-lg leading-tight">{stay.title}</p>
                <p className="text-xs text-muted">
                  {stay.area} · {stay.host.displayName}
                </p>
              </div>
              <p className="text-sm text-foreground/90 line-clamp-2">{stay.description}</p>
              {stay.reviews.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <StarRating value={stay.reviews.reduce((s, r) => s + r.rating, 0) / stay.reviews.length} />
                  ({stay.reviews.length})
                </div>
              )}
              <div className="flex items-center justify-between mt-auto">
                <span className="text-sm text-saffron font-medium">
                  {stay.pricePerNight} {stay.currency} {t.staysPage.perNight}
                </span>
                <span className="text-sm text-cobalt">{t.staysPage.viewStay} →</span>
              </div>
            </Link>
          ))}
        </section>
      )}

      <p className="text-sm text-muted text-center">
        {t.staysPage.becomeHostCta}{" "}
        <Link href="/host/register" className="text-cobalt underline underline-offset-4">
          {t.staysPage.becomeHostLink}
        </Link>
      </p>
    </main>
  );
}
