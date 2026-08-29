import { redirect } from "next/navigation";
import { getServerDictionary } from "@/i18n/server";
import { prisma } from "@/lib/prisma";

export default async function QrResolvePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const qr = await prisma.qrCode.findUnique({ where: { code } });

  if (!qr) {
    const { dict: t } = await getServerDictionary();
    return (
      <main className="flex-1 flex items-center justify-center px-5 py-16 zellige-pattern">
        <p className="text-sm text-brick">{t.qr.invalidCode}</p>
      </main>
    );
  }

  await prisma.qrCode.update({ where: { id: qr.id }, data: { scanCount: { increment: 1 } } });

  if (qr.targetType === "GUIDE") {
    redirect(`/guides/${qr.targetId}`);
  }
  if (qr.targetType === "STAY") {
    redirect(`/stays/${qr.targetId}`);
  }
  redirect(`/scan?landmark=${encodeURIComponent(qr.targetId)}`);
}
