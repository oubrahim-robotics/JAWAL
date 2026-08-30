import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { applyLevelDiscount } from "@/lib/xp";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to book a service." }, { status: 401 });
  }

  const { id: serviceId } = await params;
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service || service.status !== "APPROVED") {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const quantity = Number.isFinite(body?.quantity) ? Math.trunc(body.quantity) : 0;
  const scheduledFor = typeof body?.scheduledFor === "string" && body.scheduledFor ? new Date(body.scheduledFor) : null;

  if (quantity < 1) {
    return NextResponse.json({ error: "Quantity must be at least 1." }, { status: 400 });
  }
  if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  const originalPrice = service.price * quantity;
  const xpAgg = await prisma.scanRecord.aggregate({ where: { userId }, _sum: { xpAwarded: true } });
  const { totalPrice, discountPercent } = applyLevelDiscount(originalPrice, xpAgg._sum.xpAwarded ?? 0);

  const booking = await prisma.serviceBooking.create({
    data: {
      userId,
      serviceId,
      quantity,
      scheduledFor,
      totalPrice,
      originalPrice,
      discountPercent,
      currency: service.currency,
    },
  });

  return NextResponse.json({ booking });
}
