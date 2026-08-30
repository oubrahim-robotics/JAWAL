"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import type { PlanTier } from "@/lib/plans";

export default function UpgradeCheckout({
  tier,
  planName,
  price,
  currency,
  tagline,
  features,
}: {
  tier: PlanTier;
  planName: string;
  price: number;
  currency: string;
  tagline: string;
  features: string[];
}) {
  const router = useRouter();
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProcessing(true);
    setError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const res = await fetch("/api/plan-upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: tier }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? "Upgrade failed.");
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upgrade failed.");
    } finally {
      setProcessing(false);
    }
  }

  if (done) {
    return (
      <div className="panel-raised mx-auto flex w-full max-w-2xl flex-col items-center gap-5 px-8 py-16 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-saffron">
          <Check size={34} />
        </span>
        <p className="font-display text-4xl">You&apos;re on {planName}</p>
        <p className="text-sm text-muted">Your new limits are active immediately.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="/scan" className="bg-cobalt px-6 py-3 text-sm font-medium text-white hover:bg-cobalt-light transition-colors">
            Start scanning
          </Link>
          <Link href="/profile" className="border border-border-strong px-6 py-3 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors">
            View profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid w-full max-w-6xl gap-6 lg:grid-cols-[.75fr_1.25fr]">
      <aside className="panel-raised order-2 p-7 lg:order-1">
        <p className="eyebrow text-sm text-cobalt">Plan summary</p>
        <h2 className="mt-2 font-display text-3xl">{planName}</h2>
        <p className="mt-1 text-sm text-muted">{tagline}</p>
        <ul className="mt-6 space-y-2.5 border-y border-border py-5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm">
              <Check size={14} className="mt-1 shrink-0 text-saffron" />
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-end justify-between">
          <span className="text-sm text-muted">Due today</span>
          <p className="font-display text-3xl">
            {price} <span className="text-base">{currency}</span>
          </p>
        </div>
        <div className="mt-8 space-y-3 border-t border-border pt-6 text-xs text-muted">
          <p className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-saffron" />
            Cancel anytime
          </p>
          <p className="flex items-center gap-2">
            <LockKeyhole size={15} className="text-saffron" />
            Secure checkout simulation
          </p>
        </div>
      </aside>

      <section className="panel-raised order-1 p-7 lg:order-2 lg:p-9">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="eyebrow text-sm text-cobalt">Payment details</p>
            <h2 className="mt-1 font-display text-3xl">Confirm upgrade</h2>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background text-cobalt">
            <CreditCard size={22} />
          </span>
        </div>

        <div className="grid gap-5">
          <label className="flex flex-col gap-1 text-sm">
            Name on card
            <input
              type="text"
              required
              value={nameOnCard}
              onChange={(e) => setNameOnCard(e.target.value)}
              className="border border-border bg-surface-raised px-4 py-3.5 text-sm outline-none focus:border-cobalt"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            Card number
            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={19}
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) =>
                setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim())
              }
              className="border border-border bg-surface-raised px-4 py-3.5 font-mono text-sm tracking-wider outline-none focus:border-cobalt"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 text-sm">
              Expiry
              <input
                type="text"
                required
                placeholder="MM/YY"
                maxLength={5}
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="border border-border bg-surface-raised px-4 py-3.5 text-sm outline-none focus:border-cobalt"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              CVC
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={4}
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
                className="border border-border bg-surface-raised px-4 py-3.5 text-sm outline-none focus:border-cobalt"
              />
            </label>
          </div>

          <p className="text-xs text-muted">
            Mock checkout — no real payment is taken. Your plan is applied immediately.
          </p>

          {error && <p className="text-sm text-brick">{error}</p>}

          <button
            type="submit"
            disabled={processing}
            className="flex items-center justify-center gap-2 bg-cobalt py-4 text-sm font-medium text-white hover:bg-cobalt-light disabled:opacity-50 transition-colors"
          >
            {processing ? "Processing…" : `Upgrade · ${price} ${currency}`}
          </button>
        </div>
      </section>
    </form>
  );
}
