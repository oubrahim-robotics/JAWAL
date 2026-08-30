import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { applyLevelDiscount } from "@/lib/xp";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to book a stay." }, { status: 401 });
  }

  const { id: stayId } = await params;
  const stay = await prisma.stay.findUnique({ where: { id: stayId } });
  if (!stay || stay.status !== "APPROVED") {
    return NextResponse.json({ error: "Stay not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const checkIn = typeof body?.checkIn === "string" ? new Date(body.checkIn) : null;
  const checkOut = typeof body?.checkOut === "string" ? new Date(body.checkOut) : null;
  const guests = Number.isFinite(body?.guests) ? Math.trunc(body.guests) : 0;

  if (!checkIn || !checkOut || Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    return NextResponse.json({ error: "Valid check-in and check-out dates are required." }, { status: 400 });
  }
  const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  if (nights < 1) {
    return NextResponse.json({ error: "Check-out must be after check-in." }, { status: 400 });
  }
  if (guests < 1 || guests > stay.capacity) {
    return NextResponse.json({ error: `Guests must be between 1 and ${stay.capacity}.` }, { status: 400 });
  }

  const originalPrice = stay.pricePerNight * nights;
  const xpAgg = await prisma.scanRecord.aggregate({ where: { userId }, _sum: { xpAwarded: true } });
  const { totalPrice, discountPercent } = applyLevelDiscount(originalPrice, xpAgg._sum.xpAwarded ?? 0);

  const booking = await prisma.stayBooking.create({
    data: {
      userId,
      stayId,
      checkIn,
      checkOut,
      guests,
      totalPrice,
      originalPrice,
      discountPercent,
      currency: stay.currency,
    },
  });

  return NextResponse.json({ booking });
}
