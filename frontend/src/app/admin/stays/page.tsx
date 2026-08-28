import { redirect } from "next/navigation";
import AdminStayList from "@/components/AdminStayList";
import { getServerDictionary } from "@/i18n/server";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function AdminStaysPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/stays");

  const { dict: t } = await getServerDictionary();

  if (!isAdminEmail(user.email)) {
    return (
      <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
        <p className="text-sm text-brick">{t.admin.forbidden}</p>
      </main>
    );
  }

  const stays = await prisma.stay.findMany({
    orderBy: { createdAt: "desc" },
    include: { host: { select: { displayName: true, email: true } } },
  });

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-6 zellige-pattern">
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
