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
    },
  });
  return NextResponse.json({ guides });
}
