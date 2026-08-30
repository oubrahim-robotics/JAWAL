import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./auth";

import type { PlanTier } from "./plans";

export interface CurrentUser {
  id: string;
  email: string;
  displayName: string;
  xp: number;
  badges: string[];
  plan: PlanTier;
}

export async function getCurrentUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const userId = await getCurrentUserId();
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      scans: { select: { xpAwarded: true } },
      badges: { select: { name: true }, orderBy: { earnedAt: "asc" } },
    },
  });
  if (!user || user.banned) return null;

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    xp: user.scans.reduce((sum, s) => sum + s.xpAwarded, 0),
    badges: user.badges.map((b) => b.name),
    plan: user.plan as PlanTier,
  };
}
