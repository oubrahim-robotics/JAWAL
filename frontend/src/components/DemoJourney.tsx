"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Camera, Check, CreditCard, MapPinned, Star, UserRound } from "lucide-react";
import DemoScanApp from "@/components/DemoScanApp";
import { DEMO_GUIDE, DEMO_TRIP_PLAN } from "@/lib/demoJourneyData";
import { discountPercentForLevel, levelForXp } from "@/lib/xp";
import { ScanResult } from "@/lib/types";

type Step = 1 | 2 | 3;

const STEPS: { id: Step; label: string; icon: typeof MapPinned }[] = [
  { id: 1, label: "Plan a trip", icon: MapPinned },
  { id: 2, label: "Scan a landmark", icon: Camera },
  { id: 3, label: "Book a guide", icon: Calendar },
];

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export default function DemoJourney() {
  const [step, setStep] = useState<Step>(1);
  const [planning, setPlanning] = useState(false);
  const [planShown, setPlanShown] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [days, setDays] = useState(1);

  function generatePlan() {
    setPlanning(true);
    setTimeout(() => {
      setPlanning(false);
      setPlanShown(true);
    }, 700);
  }

  function handleScanResult(result: ScanResult) {
    setXpEarned(result.xp_awarded);
  }

  const { level } = levelForXp(xpEarned);
  const discount = discountPercentForLevel(level);
  const original = DEMO_GUIDE.dailyRate * days;
  const total = Math.round(original * (1 - discount / 100));

  return (
    <div className="w-full flex flex-col items-center gap-10">
      <div className="flex w-full max-w-2xl items-center">
        {STEPS.map((s, index) => (
          <div key={s.id} className="flex flex-1 items-center last:flex-none">
            <button
              onClick={() => s.id < step && setStep(s.id)}
              disabled={s.id > step}
              className={`flex items-center gap-2 text-xs font-medium transition-colors ${
                s.id === step ? "text-cobalt" : s.id < step ? "text-saffron cursor-pointer" : "text-muted"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm ${
                  s.id === step
                    ? "border-cobalt bg-cobalt/10"
                    : s.id < step
                      ? "border-saffron bg-saffron/10"
                      : "border-border bg-surface"
                }`}
              >
                {s.id < step ? <Check size={14} /> : <s.icon size={14} />}
              </span>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
            {index < STEPS.length - 1 && <span className="mx-2 h-px flex-1 bg-border sm:mx-3" />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" {...fade} className="w-full max-w-3xl">
            {!planShown ? (
              <div className="panel-raised flex flex-col items-center gap-5 p-8 text-center">
                <p className="eyebrow text-sm text-cobalt">Step 1</p>
                <h2 className="font-display text-2xl">Plan a sample trip</h2>
                <p className="max-w-md text-sm text-muted">
                  Real trips are generated live by AI from your days, budget, and interests. This demo shows a
                  pre-built sample so the pitch never depends on a live AI call.
                </p>
                <button
                  onClick={generatePlan}
                  disabled={planning}
                  className="bg-cobalt px-6 py-3.5 text-sm font-medium text-white hover:bg-cobalt-light disabled:opacity-50 transition-colors"
                >
                  {planning ? "Generating itinerary…" : "Generate my itinerary"}
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                <div className="panel-raised p-6">
                  <p className="eyebrow text-sm text-cobalt">{DEMO_TRIP_PLAN.destination}</p>
                  <p className="mt-1 text-sm text-muted">
                    Total est. {DEMO_TRIP_PLAN.total_estimated_cost} {DEMO_TRIP_PLAN.currency} · {DEMO_TRIP_PLAN.budget_note}
                  </p>
                </div>
                {DEMO_TRIP_PLAN.days.map((day) => (
                  <div key={day.day_number} className="panel-raised p-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="font-display text-lg">
                        Day {day.day_number} · {day.theme}
                      </p>
                      <span className="shrink-0 text-sm text-saffron">
                        {day.day_total_cost} {DEMO_TRIP_PLAN.currency}
                      </span>
                    </div>
                    <div className="border-t border-border">
                      {day.blocks.map((block, i) => (
                        <div key={i} className="flex gap-4 border-b border-border py-3 last:border-0">
                          <span className="w-14 shrink-0 text-xs text-muted">{block.time}</span>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{block.title}</p>
                            <p className="mt-0.5 text-xs text-muted">{block.description}</p>
                          </div>
                          <span className="shrink-0 text-xs text-muted">
                            {block.estimated_cost} {DEMO_TRIP_PLAN.currency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => setStep(2)}
                  className="w-full bg-cobalt py-3.5 text-sm font-medium text-white hover:bg-cobalt-light transition-colors"
                >
                  Continue to scanning a landmark →
                </button>
              </div>
            )}
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" {...fade} className="w-full max-w-3xl">
            <div className="mb-6 text-center">
              <p className="eyebrow text-sm text-cobalt">Step 2</p>
              <h2 className="font-display text-2xl">Scan one of your itinerary's landmarks</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Real cached demo data, zero live AI calls — this is the exact failsafe path used on stage.
              </p>
            </div>
            <DemoScanApp onResult={handleScanResult} continueLabel="Continue to booking a guide →" onContinue={() => setStep(3)} />
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="step3" {...fade} className="w-full max-w-3xl">
            <div className="mb-6 text-center">
              <p className="eyebrow text-sm text-cobalt">Step 3</p>
              <h2 className="font-display text-2xl">Book a local guide</h2>
              {xpEarned > 0 && (
                <p className="mx-auto mt-2 max-w-md text-sm text-saffron">
                  🏅 You just earned {xpEarned} XP from that scan — Level {level}, unlocking a -{discount}% booking discount below.
                </p>
              )}
            </div>

            {!bookingConfirmed ? (
              <div className="panel-raised flex flex-col gap-6 p-7">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-background text-cobalt">
                    <UserRound size={26} />
                  </span>
                  <div>
                    <p className="font-display text-xl">{DEMO_GUIDE.displayName}</p>
                    <p className="text-sm text-muted">{DEMO_GUIDE.area}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-saffron">
                      <Star size={12} fill="currentColor" /> {DEMO_GUIDE.averageRating} ({DEMO_GUIDE.reviewCount} reviews)
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted">{DEMO_GUIDE.bio}</p>

                {!bookingOpen ? (
                  <button
                    onClick={() => setBookingOpen(true)}
                    className="border border-cobalt px-5 py-2.5 text-sm font-medium text-cobalt hover:bg-cobalt hover:text-surface transition-colors"
                  >
                    Book this guide
                  </button>
                ) : (
                  <div className="flex flex-col gap-4 border-t border-border pt-6">
                    <label className="flex max-w-[160px] flex-col gap-1 text-sm">
                      Days
                      <input
                        type="number"
                        min={1}
                        value={days}
                        onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                        className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                      />
                    </label>

                    {discount > 0 ? (
                      <div>
                        <p className="text-sm text-muted line-through">
                          {original} {DEMO_GUIDE.currency}
                        </p>
                        <p className="text-sm text-saffron">
                          Total: {total} {DEMO_GUIDE.currency}{" "}
                          <span className="text-xs">(Level {level} discount: -{discount}%)</span>
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-saffron">
                        Total: {original} {DEMO_GUIDE.currency}
                      </p>
                    )}

                    <button
                      onClick={() => setBookingConfirmed(true)}
                      className="flex items-center justify-center gap-2 bg-foreground py-3.5 text-sm font-medium text-surface hover:bg-cobalt transition-colors"
                    >
                      <CreditCard size={16} />
                      Confirm mock booking · {total} {DEMO_GUIDE.currency}
                    </button>
                    <p className="text-center text-xs text-muted">Simulated checkout — no account, no real payment, no data saved.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="panel-raised flex flex-col items-center gap-5 px-8 py-16 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-saffron">
                  <Check size={34} />
                </span>
                <p className="font-display text-3xl">Demo complete</p>
                <p className="max-w-sm text-sm text-muted">
                  That's the full loop: plan a trip, scan a landmark for XP, then spend it as a real booking discount.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  <a href="/register" className="bg-cobalt px-6 py-3 text-sm font-medium text-white hover:bg-cobalt-light transition-colors">
                    Create your free account
                  </a>
                  <a
                    href="/guides"
                    className="border border-border-strong px-6 py-3 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
                  >
                    Browse real guides
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
