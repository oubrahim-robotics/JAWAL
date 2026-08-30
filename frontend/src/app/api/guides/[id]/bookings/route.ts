import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { applyLevelDiscount } from "@/lib/xp";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to book a guide." }, { status: 401 });
  }

  const { id: guideId } = await params;
  const guide = await prisma.guide.findUnique({ where: { id: guideId } });
  if (!guide || guide.status !== "APPROVED") {
    return NextResponse.json({ error: "Guide not found." }, { status: 404 });
  }
  if (!guide.dailyRate) {
    return NextResponse.json({ error: "This guide hasn't set a rate yet." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const date = typeof body?.date === "string" ? new Date(body.date) : null;
  const days = Number.isFinite(body?.days) ? Math.trunc(body.days) : 0;

  if (!date || Number.isNaN(date.getTime()) || days < 1) {
    return NextResponse.json({ error: "A valid date and number of days are required." }, { status: 400 });
  }

  const originalPrice = guide.dailyRate * days;
  const xpAgg = await prisma.scanRecord.aggregate({ where: { userId }, _sum: { xpAwarded: true } });
  const { totalPrice, discountPercent } = applyLevelDiscount(originalPrice, xpAgg._sum.xpAwarded ?? 0);

  const booking = await prisma.guideBooking.create({
    data: {
      userId,
      guideId,
      date,
      days,
      totalPrice,
      originalPrice,
      discountPercent,
      currency: guide.currency,
    },
  });

  return NextResponse.json({ booking });
}
