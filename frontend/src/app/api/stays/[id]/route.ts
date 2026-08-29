import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stay = await prisma.stay.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      area: true,
      address: true,
      pricePerNight: true,
      currency: true,
      capacity: true,
      amenities: true,
      photoUrl: true,
      panoramaUrl: true,
      status: true,
      host: { select: { displayName: true } },
      reviews: { select: { rating: true } },
    },
  });

  if (!stay || stay.status !== "APPROVED") {
    return NextResponse.json({ error: "Stay not found." }, { status: 404 });
  }

  const { reviews, ...rest } = stay;
  return NextResponse.json({
    stay: {
      ...rest,
      reviewCount: reviews.length,
      averageRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
    },
  });
}
