import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuideId } from "@/lib/guideSession";

export async function GET() {
  const guideId = await getCurrentGuideId();
  if (!guideId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const bookings = await prisma.guideBooking.findMany({
    where: { guideId },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { displayName: true } } },
  });

  return NextResponse.json({ bookings });
}
