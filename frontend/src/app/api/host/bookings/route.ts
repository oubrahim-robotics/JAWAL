import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentHostId } from "@/lib/hostSession";

export async function GET() {
  const hostId = await getCurrentHostId();
  if (!hostId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const bookings = await prisma.stayBooking.findMany({
    where: { stay: { hostId } },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { displayName: true } }, stay: { select: { title: true } } },
  });

  return NextResponse.json({ bookings });
}
