import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentProviderId } from "@/lib/providerSession";

export async function GET() {
  const providerId = await getCurrentProviderId();
  if (!providerId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const bookings = await prisma.serviceBooking.findMany({
    where: { service: { providerId } },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { displayName: true } }, service: { select: { title: true } } },
  });

  return NextResponse.json({ bookings });
}
