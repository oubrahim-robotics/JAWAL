import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guide = await prisma.guide.findUnique({
    where: { id },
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
      status: true,
      reviews: { select: { rating: true } },
    },
  });

  if (!guide || guide.status !== "APPROVED") {
    return NextResponse.json({ error: "Guide not found." }, { status: 404 });
  }

  const { reviews, ...rest } = guide;
  return NextResponse.json({
    guide: {
      ...rest,
      reviewCount: reviews.length,
      averageRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
    },
  });
}
