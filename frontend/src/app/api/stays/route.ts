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
      panoramaUrl: true,
      host: { select: { displayName: true } },
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({
    stays: stays.map(({ reviews, ...s }) => ({
      ...s,
      reviewCount: reviews.length,
      averageRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
    })),
  });
}
