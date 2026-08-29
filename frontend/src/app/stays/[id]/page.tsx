import Link from "next/link";
import { notFound } from "next/navigation";
import BookStayButton from "@/components/BookStayButton";
import MessageHostButton from "@/components/MessageHostButton";
import ReviewSection from "@/components/ReviewSection";
import PanoramaViewer from "@/components/PanoramaViewer";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function StayDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { dict: t } = await getServerDictionary();

  const stay = await prisma.stay.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      area: true,
      address: true,
      pricePerNight: true,
      currency: true,
      capacity: true,
      amenities: true,
      photoUrl: true,
      panoramaUrl: true,
      status: true,
      host: { select: { displayName: true } },
    },
  });

  if (!stay || stay.status !== "APPROVED") {
    notFound();
  }

  return (
    <main className="flex-1 py-10 lg:py-14 zellige-pattern"><div className="app-container flex flex-col gap-8">
      <div className="w-full">
        <Link href="/stays" className="text-sm text-muted hover:text-foreground transition-colors">
          ← {t.stayDetail.backToStays}
        </Link>
      </div>

      {stay.panoramaUrl && <PanoramaViewer src={stay.panoramaUrl} title={stay.title} />}

      <section className="grid w-full gap-8 lg:grid-cols-[1fr_420px]"><div className="panel-raised flex flex-col gap-6 p-7 lg:p-9">
        <div>
          <h1 className="font-display text-2xl leading-tight">{stay.title}</h1>
          <p className="text-sm text-muted mt-1">{stay.area}</p>
          <p className="text-sm text-muted">
            {t.stayDetail.hostedBy} {stay.host.displayName}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">{stay.description}</p>

        <div className="flex flex-col gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.staysPage.priceLabel}</p>
            <p className="text-sm text-saffron font-medium">
              {stay.pricePerNight} {stay.currency} {t.staysPage.perNight}
            </p>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.staysPage.capacityLabel}</p>
            <p className="text-sm">{stay.capacity}</p>
          </div>

          {stay.amenities.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.staysPage.amenitiesLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {stay.amenities.map((a) => (
                  <span key={a} className="text-xs border border-border px-2.5 py-1 text-muted">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        </div><aside className="panel-raised h-fit p-7 lg:sticky lg:top-28"><div className="flex flex-wrap gap-3">
          <MessageHostButton stayId={stay.id} />
          <BookStayButton stayId={stay.id} pricePerNight={stay.pricePerNight} currency={stay.currency} capacity={stay.capacity} />
        </div></aside>
      </section>

      <section className="w-full max-w-3xl">
        <ReviewSection kind="stay" targetId={stay.id} />
      </section>
    </div></main>
  );
}
