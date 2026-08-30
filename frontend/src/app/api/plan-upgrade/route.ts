import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";

const VALID_TIERS = ["FREE", "PLUS", "PREMIUM"] as const;
type Tier = (typeof VALID_TIERS)[number];

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to change your plan." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const tier = body?.plan as Tier | undefined;
  if (!tier || !VALID_TIERS.includes(tier)) {
    return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
  }

  // Mock billing, consistent with the existing booking checkout: no money moves yet.
  const user = await prisma.user.update({
    where: { id: userId },
    data: { plan: tier, planStartedAt: tier === "FREE" ? null : new Date() },
    select: { plan: true, planStartedAt: true },
  });

  return NextResponse.json({ plan: user.plan, planStartedAt: user.planStartedAt });
}
