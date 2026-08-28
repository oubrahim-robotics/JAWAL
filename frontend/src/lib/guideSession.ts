import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { GUIDE_SESSION_COOKIE_NAME, verifyGuideSessionToken } from "./guideAuth";

export interface CurrentGuide {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
  languages: string[];
  specialties: string[];
  area: string;
  priceRange: string | null;
  dailyRate: number | null;
  currency: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

export async function getCurrentGuideId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(GUIDE_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyGuideSessionToken(token);
}

export async function getCurrentGuide(): Promise<CurrentGuide | null> {
  const guideId = await getCurrentGuideId();
  if (!guideId) return null;

  const guide = await prisma.guide.findUnique({ where: { id: guideId } });
  if (!guide || guide.status === "REJECTED") return null;

  return {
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
  };
}
