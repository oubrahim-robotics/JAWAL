import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const guides = await prisma.guide.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      displayName: true,
      bio: true,
      photoUrl: true,
      languages: true,
      specialties: true,
      area: true,
      priceRange: true,
      dailyRate: true,
      currency: true,
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({
    guides: guides.map(({ reviews, ...g }) => ({
      ...g,
      reviewCount: reviews.length,
      averageRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
    })),
  });
}
