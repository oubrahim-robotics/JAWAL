import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const bookings = await prisma.guideBooking.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { guide: { select: { displayName: true } } },
  });

  return NextResponse.json({ bookings });
}
