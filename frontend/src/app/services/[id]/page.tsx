import Link from "next/link";
import { notFound } from "next/navigation";
import BookServiceButton from "@/components/BookServiceButton";
import MessageProviderButton from "@/components/MessageProviderButton";
import ReviewSection from "@/components/ReviewSection";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { dict: t } = await getServerDictionary();

  const service = await prisma.service.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      area: true,
      price: true,
      priceUnit: true,
      currency: true,
      status: true,
      provider: { select: { displayName: true } },
    },
  });

  if (!service || service.status !== "APPROVED") {
    notFound();
  }

  return (
    <main className="flex-1 py-10 lg:py-14 zellige-pattern">
      <div className="app-container flex flex-col gap-8">
        <div className="w-full">
          <Link href="/services" className="text-sm text-muted hover:text-foreground transition-colors">
            ← {t.serviceDetail.backToServices}
          </Link>
        </div>

        <section className="grid w-full gap-8 lg:grid-cols-[1fr_420px]">
          <div className="panel-raised flex flex-col gap-6 p-7 lg:p-9">
            <div>
              <h1 className="font-display text-2xl leading-tight">{service.title}</h1>
              <p className="text-sm text-muted mt-1">
                {service.category} · {service.area}
              </p>
              <p className="text-sm text-muted">
                {t.serviceDetail.providedBy} {service.provider.displayName}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-foreground/90">{service.description}</p>

            <div>
              <p className="text-[10px] uppercase tracking-wide text-cobalt mb-1.5">{t.servicesPage.priceLabel}</p>
              <p className="text-sm text-saffron font-medium">
                {service.price} {service.currency} / {t.servicesPage.unit[service.priceUnit as "hour" | "day" | "job"]}
              </p>
            </div>
          </div>

          <aside className="panel-raised h-fit p-7 lg:sticky lg:top-28">
            <div className="flex flex-wrap gap-3">
              <MessageProviderButton serviceId={service.id} />
              <BookServiceButton serviceId={service.id} price={service.price} priceUnit={service.priceUnit} currency={service.currency} />
            </div>
          </aside>
        </section>

        <section className="w-full max-w-3xl">
          <ReviewSection kind="service" targetId={service.id} />
        </section>
      </div>
    </main>
  );
}
