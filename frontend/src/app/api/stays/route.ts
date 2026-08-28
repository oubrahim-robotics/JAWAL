import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const stays = await prisma.stay.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      area: true,
      pricePerNight: true,
      currency: true,
      capacity: true,
      amenities: true,
      photoUrl: true,
      host: { select: { displayName: true } },
    },
  });
  return NextResponse.json({ stays });
}
