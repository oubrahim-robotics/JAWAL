import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { checkQuota } from "@/lib/quota";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in to save a trip plan." }, { status: 401 });
  }

  const quota = await checkQuota(userId, "tripPlan");
  if (!quota.allowed) {
    return NextResponse.json(
      { error: quota.message, quotaExceeded: true, tier: quota.tier, used: quota.used, limit: quota.limit },
      { status: 402 }
    );
  }

  const body = await request.json().catch(() => null);
  const destination = typeof body?.destination === "string" ? body.destination : "";
  const days = Number.isFinite(body?.days) ? Math.trunc(body.days) : 0;
  const dailyBudget = Number.isFinite(body?.dailyBudget) ? Math.trunc(body.dailyBudget) : 0;
  const currency = typeof body?.currency === "string" ? body.currency : "";
  const interests = Array.isArray(body?.interests) ? body.interests.filter((i: unknown) => typeof i === "string") : [];
  const language = typeof body?.language === "string" ? body.language : "";
  const totalEstimatedCost = Number.isFinite(body?.totalEstimatedCost) ? Math.trunc(body.totalEstimatedCost) : 0;
  const budgetNote = typeof body?.budgetNote === "string" ? body.budgetNote : "";
  const itinerary = body?.itinerary;

  if (!destination || !days || !currency || !language || !itinerary) {
    return NextResponse.json({ error: "Missing trip plan fields." }, { status: 400 });
  }

  const tripPlan = await prisma.tripPlan.create({
    data: {
      userId,
      destination,
      days,
      dailyBudget,
      currency,
      interests,
      language,
      totalEstimatedCost,
      budgetNote,
      itinerary,
    },
  });

  return NextResponse.json({ id: tripPlan.id });
}

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const tripPlans = await prisma.tripPlan.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ tripPlans });
}
