import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const service = await prisma.service.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      area: true,
      price: true,
      priceUnit: true,
      currency: true,
      status: true,
      provider: { select: { displayName: true } },
      reviews: { select: { rating: true } },
    },
  });

  if (!service || service.status !== "APPROVED") {
    return NextResponse.json({ error: "Service not found." }, { status: 404 });
  }

  const { reviews, ...rest } = service;
  return NextResponse.json({
    service: {
      ...rest,
      reviewCount: reviews.length,
      averageRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
    },
  });
}
