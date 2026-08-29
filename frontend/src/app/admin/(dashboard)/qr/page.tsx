import QrCodeManager from "@/components/QrCodeManager";
import { fetchDemoLandmarks } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export default async function AdminQrPage() {
  const [codes, guides, stays, landmarks] = await Promise.all([
    prisma.qrCode.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.guide.findMany({ where: { status: "APPROVED" }, select: { id: true, displayName: true } }),
    prisma.stay.findMany({ where: { status: "APPROVED" }, select: { id: true, title: true } }),
    fetchDemoLandmarks().catch(() => []),
  ]);

  return (
    <main className="p-5 md:p-8 xl:p-12">
      <div className="mx-auto max-w-[1280px]">
        <header className="mb-8 border-b border-border pb-7">
          <p className="eyebrow text-sm text-cobalt">Discovery</p>
          <h1 className="mt-1 font-display text-4xl lg:text-5xl">QR codes</h1>
          <p className="mt-2 text-sm text-muted">
            Generate scannable codes that link a physical spot (a landmark plaque, a guide's badge, a stay's welcome
            sign) straight into the app.
          </p>
        </header>
        <QrCodeManager
          initialCodes={codes.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() }))}
          guides={guides}
          stays={stays.map((s) => ({ id: s.id, displayName: s.title }))}
          landmarks={landmarks.map((l) => ({ id: l.id, displayName: l.landmark_name }))}
        />
      </div>
    </main>
  );
}
