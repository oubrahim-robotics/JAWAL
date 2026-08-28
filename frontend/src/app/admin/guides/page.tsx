import { redirect } from "next/navigation";
import AdminGuideList from "@/components/AdminGuideList";
import { getServerDictionary } from "@/i18n/server";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export default async function AdminGuidesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin/guides");

  const { dict: t } = await getServerDictionary();

  if (!isAdminEmail(user.email)) {
    return (
      <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
        <p className="text-sm text-brick">{t.admin.forbidden}</p>
      </main>
    );
  }

  const guides = await prisma.guide.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <main className="flex-1 flex flex-col items-center px-5 py-14 gap-6 zellige-pattern">
      <h1 className="font-display text-2xl">{t.admin.guidesHeading}</h1>
      <AdminGuideList
        initialGuides={guides.map((g) => ({
          id: g.id,
          email: g.email,
          displayName: g.displayName,
          bio: g.bio,
          photoUrl: g.photoUrl,
          languages: g.languages,
          specialties: g.specialties,
          area: g.area,
          priceRange: g.priceRange,
          status: g.status,
          createdAt: g.createdAt.toISOString(),
        }))}
      />
    </main>
  );
}
