import AdminGuideList from "@/components/AdminGuideList";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function AdminGuidesPage() {
  const { dict: t } = await getServerDictionary();
  const guides = await prisma.guide.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <main className="px-8 py-10 flex flex-col items-start gap-6">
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
