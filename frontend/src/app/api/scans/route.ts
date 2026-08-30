import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { checkQuota } from "@/lib/quota";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to record a scan." }, { status: 401 });
  }

  const quota = await checkQuota(userId, "scan");
  if (!quota.allowed) {
    return NextResponse.json(
      { error: quota.message, quotaExceeded: true, tier: quota.tier, used: quota.used, limit: quota.limit },
      { status: 402 }
    );
  }

  const body = await request.json().catch(() => null);
  const landmarkId = typeof body?.landmarkId === "string" ? body.landmarkId : null;
  const landmarkName = typeof body?.landmarkName === "string" ? body.landmarkName : "";
  const scanType = typeof body?.scanType === "string" ? body.scanType : "";
  const language = typeof body?.language === "string" ? body.language : "";
  const xpAwarded = Number.isFinite(body?.xpAwarded) ? Math.max(0, Math.trunc(body.xpAwarded)) : 0;
  const badgeUnlocked = typeof body?.badgeUnlocked === "string" ? body.badgeUnlocked : null;
  const source = typeof body?.source === "string" ? body.source : "live";

  if (!landmarkName || !scanType || !language) {
    return NextResponse.json({ error: "Missing scan fields." }, { status: 400 });
  }

  const isNewLandmark = landmarkId
    ? (await prisma.scanRecord.count({ where: { userId, landmarkId } })) === 0
    : true;

  await prisma.scanRecord.create({
    data: { userId, landmarkId, landmarkName, scanType, language, xpAwarded, badgeUnlocked, source },
  });

  let isNewBadge = false;
  if (badgeUnlocked) {
    const existing = await prisma.badge.findUnique({
      where: { userId_name: { userId, name: badgeUnlocked } },
    });
    if (!existing) {
      await prisma.badge.create({ data: { userId, name: badgeUnlocked } });
      isNewBadge = true;
    }
  }

  const [xpAgg, badges] = await Promise.all([
    prisma.scanRecord.aggregate({ where: { userId }, _sum: { xpAwarded: true } }),
    prisma.badge.findMany({ where: { userId }, select: { name: true }, orderBy: { earnedAt: "asc" } }),
  ]);

  return NextResponse.json({
    xp: xpAgg._sum.xpAwarded ?? 0,
    badges: badges.map((b) => b.name),
    isNewBadge,
    isNewLandmark,
  });
}

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const scans = await prisma.scanRecord.findMany({
    where: { userId },
    orderBy: { scannedAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ scans });
}
