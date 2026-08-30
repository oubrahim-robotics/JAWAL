"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { PLANS, PRICING_HYPOTHESIS_NOTE, type PlanTier } from "@/lib/plans";

export default function PlansSection({
  currentTier,
  heading = "Jawal Plans",
  subheading = "Discover more · Plan smarter · Experience without limits",
}: {
  currentTier?: PlanTier;
  heading?: string;
  subheading?: string;
}) {
  return (
    <section className="app-container py-16 lg:py-24">
      <header className="border-b border-border pb-6">
        <h2 className="font-display text-4xl lg:text-5xl">{heading}</h2>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[.18em] text-brick">{subheading}</p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = currentTier === plan.tier;
          return (
            <div
              key={plan.tier}
              className={`relative flex flex-col rounded-lg border bg-surface p-7 transition-shadow ${
                plan.highlighted
                  ? "border-brick shadow-[0_18px_50px_rgba(20,30,26,.12)]"
                  : "border-border hover:shadow-[0_14px_40px_rgba(20,30,26,.08)]"
              }`}
            >
              {plan.ribbon && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brick px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-white">
                  {plan.ribbon}
                </span>
              )}

              <span
                className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.12em] ${
                  plan.highlighted ? "bg-brick/10 text-brick" : "bg-background text-muted"
                }`}
              >
                {plan.stageLabel}
              </span>

              <h3 className={`mt-5 font-display text-2xl uppercase ${plan.highlighted ? "text-brick" : ""}`}>
                {plan.name}
              </h3>

              <p className="mt-3 flex items-baseline gap-1.5">
                <span className={`font-display text-5xl ${plan.highlighted ? "text-brick" : ""}`}>
                  {plan.price === 0 ? "Free" : plan.price}
                </span>
                {plan.price > 0 && <span className="text-sm text-muted">{plan.currency}</span>}
              </p>

              {plan.price > 0 && <p className="mt-1 text-[11px] italic text-muted">{PRICING_HYPOTHESIS_NOTE}</p>}

              <p className="mt-4 border-b border-border pb-4 text-sm font-semibold uppercase tracking-wide">
                {plan.tagline}
              </p>

              <ul className="mt-5 flex flex-1 flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f.label} className="flex items-start gap-2.5 text-sm">
                    <Check size={15} className={`mt-0.5 shrink-0 ${plan.highlighted ? "text-brick" : "text-saffron"}`} />
                    <span>
                      {f.strong && <strong className="font-semibold">{f.strong} </strong>}
                      {f.label}
                    </span>
                  </li>
                ))}
              </ul>

              {plan.footnote && <p className="mt-4 text-[11px] italic text-muted">*{plan.footnote}</p>}

              {isCurrent ? (
                <span className="mt-7 flex items-center justify-center border border-border-strong px-5 py-3.5 text-sm font-medium text-muted">
                  Your current plan
                </span>
              ) : (
                <Link
                  href={plan.tier === "FREE" ? "/register" : `/upgrade?plan=${plan.tier}`}
                  className={`mt-7 flex items-center justify-center px-5 py-3.5 text-center text-sm font-medium transition-colors ${
                    plan.highlighted
                      ? "bg-foreground text-surface hover:bg-brick"
                      : "border border-border-strong hover:bg-border-strong hover:text-surface"
                  }`}
                >
                  {plan.ctaLabel}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
