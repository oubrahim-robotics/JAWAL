import AdminStayList from "@/components/AdminStayList";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function AdminStaysPage() {
  const { dict: t } = await getServerDictionary();
  const stays = await prisma.stay.findMany({
    orderBy: { createdAt: "desc" },
    include: { host: { select: { displayName: true, email: true } } },
  });

  return (
    <main className="px-8 py-10 flex flex-col items-start gap-6">
      <h1 className="font-display text-2xl">{t.admin.staysHeading}</h1>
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
          status: s.status,
          createdAt: s.createdAt.toISOString(),
          host: s.host,
        }))}
      />
    </main>
  );
}
