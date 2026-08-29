import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const services = await prisma.service.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      area: true,
      price: true,
      priceUnit: true,
      currency: true,
      provider: { select: { displayName: true } },
      reviews: { select: { rating: true } },
    },
  });

  return NextResponse.json({
    services: services.map(({ reviews, ...s }) => ({
      ...s,
      reviewCount: reviews.length,
      averageRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
    })),
  });
}
