import AdminGuideList from "@/components/AdminGuideList";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function AdminGuidesPage() {
  const { dict: t } = await getServerDictionary();
  const guides = await prisma.guide.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <main className="p-5 md:p-8 xl:p-12"><div className="mx-auto max-w-[1280px]">
      <header className="mb-8 border-b border-border pb-7"><p className="eyebrow text-sm text-cobalt">Moderation</p><h1 className="mt-1 font-display text-4xl lg:text-5xl">{t.admin.guidesHeading}</h1><p className="mt-2 text-sm text-muted">Review guide profiles, local expertise and approval status.</p></header>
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
          quizScore: g.quizScore,
          quizPassed: g.quizPassed,
          cinDocumentUrl: g.cinDocumentUrl,
          createdAt: g.createdAt.toISOString(),
        }))}
      />
    </div></main>
  );
}
