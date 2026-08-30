import { prisma } from "./prisma";
import { getPlan, type PlanTier } from "./plans";

export type QuotaKind = "scan" | "tripPlan" | "aiConversation";

export interface QuotaCheck {
  allowed: boolean;
  used: number;
  limit: number | null;
  tier: PlanTier;
  message?: string;
}

function startOfCurrentMonth(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

/**
 * Usage is counted from the existing records rather than a separate counter table,
 * so a user's quota can never drift out of sync with what they actually did.
 */
export async function checkQuota(userId: string, kind: QuotaKind): Promise<QuotaCheck> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true } });
  const tier = (user?.plan ?? "FREE") as PlanTier;
  const plan = getPlan(tier);
  const since = startOfCurrentMonth();

  const limit =
    kind === "scan"
      ? plan.limits.scansPerMonth
      : kind === "tripPlan"
        ? plan.limits.tripPlansPerMonth
        : plan.limits.aiConversationsPerMonth;

  if (limit === null) {
    return { allowed: true, used: 0, limit: null, tier };
  }

  const used =
    kind === "scan"
      ? await prisma.scanRecord.count({ where: { userId, scannedAt: { gte: since } } })
      : kind === "tripPlan"
        ? await prisma.tripPlan.count({ where: { userId, createdAt: { gte: since } } })
        : await prisma.scanRecord.count({ where: { userId, scannedAt: { gte: since } } });

  const allowed = used < limit;
  const labels: Record<QuotaKind, string> = {
    scan: "scans",
    tripPlan: "AI trip plans",
    aiConversation: "AI conversations",
  };

  return {
    allowed,
    used,
    limit,
    tier,
    message: allowed
      ? undefined
      : `You've used all ${limit} ${labels[kind]} on your ${plan.name} plan this month. Upgrade for more.`,
  };
}
