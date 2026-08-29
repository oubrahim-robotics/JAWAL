import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const { id } = await params;
  const booking = await prisma.serviceBooking.findUnique({ where: { id } });
  if (!booking || booking.userId !== userId) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if (booking.status !== "PENDING_PAYMENT") {
    return NextResponse.json({ error: "This booking isn't awaiting payment." }, { status: 400 });
  }

  const updated = await prisma.serviceBooking.update({ where: { id }, data: { status: "PAID" } });
  return NextResponse.json({ booking: updated });
}
