import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentGuideId } from "@/lib/guideSession";

export async function PATCH(request: Request) {
  const guideId = await getCurrentGuideId();
  if (!guideId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const displayName = typeof body?.displayName === "string" ? body.displayName.trim() : "";
  const photoUrl = typeof body?.photoUrl === "string" ? body.photoUrl.trim() : "";
  const bio = typeof body?.bio === "string" ? body.bio.trim() : "";
  const area = typeof body?.area === "string" ? body.area.trim() : "";
  const languages = Array.isArray(body?.languages) ? body.languages.filter((l: unknown) => typeof l === "string") : [];
  const specialties = Array.isArray(body?.specialties) ? body.specialties.filter((s: unknown) => typeof s === "string") : [];
  const priceRange = typeof body?.priceRange === "string" ? body.priceRange.trim() : null;
  const dailyRate = Number.isFinite(body?.dailyRate) && body.dailyRate > 0 ? Math.trunc(body.dailyRate) : null;
  const currency = typeof body?.currency === "string" && body.currency ? body.currency : "MAD";

  if (!displayName || !photoUrl || !bio || !area) {
    return NextResponse.json({ error: "Name, photo, bio, and area are required." }, { status: 400 });
  }

  const guide = await prisma.guide.update({
    where: { id: guideId },
    data: { displayName, photoUrl, bio, area, languages, specialties, priceRange, dailyRate, currency },
  });

  return NextResponse.json({
    guide: {
      id: guide.id,
      email: guide.email,
      displayName: guide.displayName,
      bio: guide.bio,
      photoUrl: guide.photoUrl,
      languages: guide.languages,
      specialties: guide.specialties,
      area: guide.area,
      priceRange: guide.priceRange,
      dailyRate: guide.dailyRate,
      currency: guide.currency,
      status: guide.status,
    },
  });
}
