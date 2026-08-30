import { redirect } from "next/navigation";
import { Suspense } from "react";
import UpgradeCheckout from "@/components/UpgradeCheckout";
import { getCurrentUser } from "@/lib/session";
import { PLANS } from "@/lib/plans";

export default async function UpgradePage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const user = await getCurrentUser();
  const { plan: requested } = await searchParams;

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/upgrade?plan=${requested ?? "PREMIUM"}`)}`);
  }

  const plan = PLANS.find((p) => p.tier === requested) ?? PLANS[2];

  return (
    <main className="relative flex-1 py-10 lg:py-16">
      <div className="grid-fade absolute inset-0" />
      <div className="app-container relative">
        <header className="mb-9 text-center">
          <p className="eyebrow text-sm text-cobalt">Upgrade</p>
          <h1 className="mt-2 font-display text-4xl lg:text-5xl">{plan.name}</h1>
        </header>
        <Suspense>
          <UpgradeCheckout
            tier={plan.tier}
            planName={plan.name}
            price={plan.price}
            currency={plan.currency}
            tagline={plan.tagline}
            features={plan.features.map((f) => (f.strong ? `${f.strong} ${f.label}` : f.label))}
          />
        </Suspense>
      </div>
    </main>
  );
}
