import Link from "next/link";
import { notFound } from "next/navigation";
import MessageHostButton from "@/components/MessageHostButton";
import ReviewSection from "@/components/ReviewSection";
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
      status: true,
      host: { select: { displayName: true } },
    },
  });

  if (!stay || stay.status !== "APPROVED") {
    notFound();
  }

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-8 zellige-pattern">
      <div className="w-full max-w-xl">
        <Link href="/stays" className="text-sm text-muted hover:text-foreground transition-colors">
          ← {t.stayDetail.backToStays}
        </Link>
      </div>

      <section className="w-full max-w-xl flex flex-col gap-6 border border-border-strong bg-surface p-7">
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

        <MessageHostButton stayId={stay.id} />
      </section>

      <section className="w-full max-w-xl">
        <ReviewSection kind="stay" targetId={stay.id} />
      </section>
    </main>
  );
}
