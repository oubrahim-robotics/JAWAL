import AdminStayList from "@/components/AdminStayList";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function AdminStaysPage() {
  const { dict: t } = await getServerDictionary();
  const stays = await prisma.stay.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      host: { select: { displayName: true, email: true } },
      bookings: { orderBy: { createdAt: "desc" }, include: { user: { select: { displayName: true } } } },
    },
  });

  return (
    <main className="p-5 md:p-8 xl:p-12"><div className="mx-auto max-w-[1280px]">
      <header className="mb-8 border-b border-border pb-7"><p className="eyebrow text-sm text-cobalt">Moderation</p><h1 className="mt-1 font-display text-4xl lg:text-5xl">{t.admin.staysHeading}</h1><p className="mt-2 text-sm text-muted">Inspect submitted properties, host details, pricing and capacity.</p></header>
      <AdminStayList
        initialStays={stays.map((s) => ({
          id: s.id,
          hostId: s.hostId,
          title: s.title,
          description: s.description,
          area: s.area,
          address: s.address,
          pricePerNight: s.pricePerNight,
          currency: s.currency,
          capacity: s.capacity,
          amenities: s.amenities,
          photoUrl: s.photoUrl,
          panoramaUrl: s.panoramaUrl,
          ownershipDocumentUrl: s.ownershipDocumentUrl,
          status: s.status,
          createdAt: s.createdAt.toISOString(),
          host: s.host,
          bookings: s.bookings.map((b) => ({
            id: b.id,
            stayId: b.stayId,
            user: b.user,
            checkIn: b.checkIn.toISOString(),
            checkOut: b.checkOut.toISOString(),
            guests: b.guests,
            totalPrice: b.totalPrice,
            originalPrice: b.originalPrice,
            discountPercent: b.discountPercent,
            currency: b.currency,
            status: b.status,
            createdAt: b.createdAt.toISOString(),
          })),
        }))}
      />
    </div></main>
  );
}
