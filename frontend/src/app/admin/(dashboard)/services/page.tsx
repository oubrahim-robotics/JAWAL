import AdminServiceList from "@/components/AdminServiceList";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function AdminServicesPage() {
  const { dict: t } = await getServerDictionary();
  const services = await prisma.service.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      provider: { select: { displayName: true, email: true, cinDocumentUrl: true } },
      bookings: { orderBy: { createdAt: "desc" }, include: { user: { select: { displayName: true } } } },
    },
  });

  return (
    <main className="p-5 md:p-8 xl:p-12">
      <div className="mx-auto max-w-[1280px]">
        <header className="mb-8 border-b border-border pb-7">
          <p className="eyebrow text-sm text-cobalt">Moderation</p>
          <h1 className="mt-1 font-display text-4xl lg:text-5xl">{t.admin.servicesHeading}</h1>
          <p className="mt-2 text-sm text-muted">Review provider listings, pricing and categories.</p>
        </header>
        <AdminServiceList
          initialServices={services.map((s) => ({
            id: s.id,
            providerId: s.providerId,
            title: s.title,
            description: s.description,
            category: s.category,
            area: s.area,
            price: s.price,
            priceUnit: s.priceUnit as "hour" | "day" | "job",
            currency: s.currency,
            status: s.status,
            createdAt: s.createdAt.toISOString(),
            provider: s.provider,
            bookings: s.bookings.map((b) => ({
              id: b.id,
              serviceId: b.serviceId,
              user: b.user,
              quantity: b.quantity,
              scheduledFor: b.scheduledFor ? b.scheduledFor.toISOString() : null,
              totalPrice: b.totalPrice,
              originalPrice: b.originalPrice,
              discountPercent: b.discountPercent,
              currency: b.currency,
              status: b.status,
              createdAt: b.createdAt.toISOString(),
            })),
          }))}
        />
      </div>
    </main>
  );
}
