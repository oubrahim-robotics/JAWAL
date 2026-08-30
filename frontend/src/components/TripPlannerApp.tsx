"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Check } from "lucide-react";
import LanguageSelector from "@/components/LanguageSelector";
import { generateTripPlan } from "@/lib/api";
import { saveTripPlan } from "@/lib/accountApi";
import { INTERESTS, Interest, LanguageCode, TripPlanResult } from "@/lib/types";
import { useLocale } from "./LocaleProvider";

const TripRouteMap = dynamic(() => import("./TripRouteMap"), { ssr: false });

type ViewState = "form" | "loading" | "result" | "error";

const CURRENCIES = ["MAD", "EUR", "USD"];

const TRANSPORT_ICON: Record<string, string> = {
  walk: "🚶",
  petit_taxi: "🚕",
  tram: "🚊",
  bus: "🚌",
  car: "🚗",
};

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export default function TripPlannerApp() {
  const { dict: t } = useLocale();
  const [view, setView] = useState<ViewState>("form");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [days, setDays] = useState(3);
  const [dailyBudget, setDailyBudget] = useState(500);
  const [currency, setCurrency] = useState("MAD");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [result, setResult] = useState<TripPlanResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function toggleInterest(interest: Interest) {
    setInterests((prev) => (prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setView("loading");
    setErrorMessage(null);
    try {
      const plan = await generateTripPlan({ days, dailyBudget, currency, interests, language });
      setResult(plan);
      setView("result");
      try {
        await saveTripPlan({
          destination: plan.destination,
          days,
          dailyBudget,
          currency,
          interests,
          language,
          totalEstimatedCost: plan.total_estimated_cost,
          budgetNote: plan.budget_note,
          itinerary: plan,
        });
        setSaved(true);
      } catch {
        setSaved(false);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.planner.genericError);
      setView("error");
    }
  }

  function resetForm() {
    setResult(null);
    setSaved(false);
    setErrorMessage(null);
    setView("form");
  }

  return (
    <main className="relative flex-1 py-10 lg:py-16 overflow-hidden">
      <div className="grid-fade absolute inset-0 pointer-events-none" />
      <div className="app-container relative">
      <AnimatePresence mode="wait">
        {view === "result" && result ? (
          <motion.div key="result" {...fade} className="w-full flex justify-center">
            <div className="w-full max-w-6xl flex flex-col gap-8">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 border-b border-border pb-7">
                <div>
                <p className="eyebrow text-cobalt text-sm mb-1">{t.planner.resultKicker}</p>
                <h1 className="font-display text-2xl">{result.destination}</h1>
                <p className="text-sm text-muted mt-1">
                  {t.planner.totalLabel}: {result.total_estimated_cost} {result.currency}
                </p>
                <p className="text-xs text-muted mt-1">{result.budget_note}</p>
                  {saved && <p className="flex items-center gap-1 text-xs text-saffron mt-2"><Check size={14} />{t.planner.savedNote}</p>}
                </div>
                <button onClick={resetForm} className="rounded-full border border-border-strong px-6 py-3 text-sm hover:bg-foreground hover:text-surface transition-colors">{t.planner.planAgain}</button>
              </div>

              <div className="panel-raised p-4">
                <TripRouteMap days={result.days} />
              </div>

              <div className="flex flex-col gap-5">
                {result.days.map((day) => (
                  <div key={day.day_number} className="panel-raised p-6">
                    <div className="flex items-center justify-between mb-3 gap-3">
                      <p className="font-display text-lg">
                        {t.planner.dayLabel} {day.day_number} · {day.theme}
                      </p>
                      <span className="text-sm text-saffron shrink-0">
                        {day.day_total_cost} {result.currency}
                      </span>
                    </div>
                    <div className="border-t border-border">
                      {day.blocks.map((block, i) => (
                        <div key={i} className="flex gap-4 border-b border-border py-3">
                          <div className="flex flex-col items-center gap-1 shrink-0 w-14">
                            <span className="text-xs text-muted">{block.time}</span>
                            <span className="text-sm" title={block.transport_mode.replace("_", " ")}>
                              {TRANSPORT_ICON[block.transport_mode] ?? ""}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{block.title}</p>
                            <p className="text-xs text-muted mt-0.5">{block.description}</p>
                          </div>
                          <span className="text-xs text-muted shrink-0">
                            {block.estimated_cost} {result.currency}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </motion.div>
        ) : (
          <motion.div key={view} {...fade} className="w-full grid gap-10 lg:grid-cols-[minmax(320px,0.7fr)_minmax(560px,1.3fr)] lg:gap-20 items-start">
            <div className="lg:sticky lg:top-28 pt-3">
              <p className="eyebrow text-cobalt text-sm mb-1">{t.planner.kicker}</p>
              <h1 className="font-display text-4xl lg:text-6xl leading-[1.02] tracking-[-0.03em]">
                {t.planner.titlePrefix} <em className="not-italic text-cobalt">{t.planner.titleEmphasis}</em>{" "}
                {t.planner.titleSuffix}
              </h1>
              <p className="text-base text-muted mt-5 max-w-lg leading-relaxed">{t.planner.body}</p>
            </div>

            {view === "form" && (
              <form onSubmit={handleSubmit} className="panel-raised w-full grid sm:grid-cols-2 gap-6 p-6 lg:p-9">
                <div className="sm:col-span-2">
                <LanguageSelector value={language} onChange={setLanguage} layout="grid" />
                </div>

                <label className="flex flex-col gap-1 text-sm">
                  {t.planner.daysLabel}
                  <input
                    type="number"
                    min={1}
                    max={14}
                    required
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                  />
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                    {t.planner.budgetLabel}
                    <input
                      type="number"
                      min={0}
                      required
                      value={dailyBudget}
                      onChange={(e) => setDailyBudget(Number(e.target.value))}
                      className="border border-border bg-surface-raised px-3 py-2 text-sm outline-none focus:border-cobalt"
                    />
                  </label>
                  <div className="flex shrink-0 flex-col gap-1 text-sm">
                    {t.planner.currencyLabel}
                    <div className="flex gap-1.5">
                      {CURRENCIES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCurrency(c)}
                          className={`px-3 py-2 text-xs font-medium border transition-colors ${
                            currency === c
                              ? "bg-cobalt text-surface border-cobalt"
                              : "bg-surface text-muted border-border"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-3 text-sm border-t border-border pt-5">
                  {t.planner.interestsLabel}
                    <div className="flex flex-wrap gap-2">
                    {INTERESTS.map((interest) => (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleInterest(interest)}
                        className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors ${
                          interests.includes(interest)
                            ? "bg-cobalt text-surface border-cobalt"
                            : "bg-surface text-muted border-border"
                        }`}
                      >
                        {t.planner.interests[interest]}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  data-tour="page-plan-submit"
                  className="sm:col-span-2 mt-1 bg-cobalt text-white py-4 text-sm font-medium hover:bg-cobalt-light transition-colors"
                >
                  {t.planner.submit}
                </button>
              </form>
            )}

            {view === "loading" && (
              <div className="panel-raised flex flex-col items-center gap-4 py-24">
                <div className="h-10 w-10 rounded-full border-2 border-cobalt border-t-transparent animate-spin" />
                <p className="eyebrow text-sm text-muted">{t.planner.submitting}</p>
              </div>
            )}

            {view === "error" && (
              <div className="panel-raised w-full flex flex-col items-center gap-4 border-brick px-6 py-16 text-center">
                <p className="text-sm text-brick">{errorMessage}</p>
                <button
                  onClick={resetForm}
                  className="border border-border-strong px-5 py-2 text-sm font-medium hover:bg-border-strong hover:text-surface transition-colors"
                >
                  {t.planner.planAgain}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </main>
  );
}
