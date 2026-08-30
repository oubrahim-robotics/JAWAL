"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export interface TourStep {
  id: string;
  /** data-tour token to spotlight, e.g. "nav-scan". Omit for a centered, non-spotlight card. */
  target?: string;
  title: string;
  body: string;
}

export interface TourDef {
  id: string;
  hintTitle: string;
  match: (pathname: string) => boolean;
  steps: TourStep[];
}

const GLOBAL_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Jowal 👋",
    body: "Let's take a 30-second look around — where things are and how to make the most of your trip.",
  },
  { id: "scan", target: "nav-scan", title: "Digital Guide", body: "Point your camera at a monument or a craft detail to get an instant, spoken explanation — in your language." },
  { id: "plan", target: "nav-plan", title: "AI Trip Planner", body: "Tell it your days, budget, and interests, and get a real day-by-day Casablanca itinerary with routes." },
  { id: "guides", target: "nav-guides", title: "Local Guides", body: "Browse real, vetted local guides, message them directly, and book a tour." },
  { id: "stays", target: "nav-stays", title: "Local Stays", body: "Homestays and rooms hosted by locals — same easy message-then-book flow." },
  { id: "services", target: "nav-services", title: "Local Services", body: "Drivers, photographers, cleaners and more, priced per hour, day, or job." },
  { id: "lang", target: "nav-lang", title: "8 languages", body: "Switch the whole app — including narration and RTL support — anytime." },
  { id: "account", target: "nav-account", title: "Your account", body: "Create a free account to earn XP, level up, and unlock booking discounts of up to 20% off guides, stays, and services." },
  { id: "done", title: "You're all set! 🎉", body: "Explore on your own, or walk through a full sample trip — plan, scan, and book — with zero setup." },
];

const PAGE_TOURS: TourDef[] = [
  {
    id: "page-scan",
    hintTitle: "New here? See how scanning works",
    match: (p) => p.startsWith("/scan"),
    steps: [
      { id: "intro", title: "The Digital Guide", body: "Point your camera at a monument or a craft detail — jowal identifies it and narrates its story out loud, in your language." },
      { id: "demo", target: "page-scan-demo-toggle", title: "No camera handy?", body: "Flip this on to try instant cached scans of real landmarks — zero network calls, works on any wifi." },
    ],
  },
  {
    id: "page-plan",
    hintTitle: "New here? See how trip planning works",
    match: (p) => p.startsWith("/plan"),
    steps: [
      { id: "intro", title: "AI Trip Planner", body: "Set your number of days, daily budget, and interests, and get a real day-by-day Casablanca itinerary." },
      { id: "submit", target: "page-plan-submit", title: "Every stop is real", body: "Coordinates and transport modes (walk, petit taxi, tram…) are computed from actual distance — not guessed." },
    ],
  },
  {
    id: "page-guides",
    hintTitle: "New here? See how Guides works",
    match: (p) => p === "/guides",
    steps: [
      { id: "intro", title: "Local Guides", body: "Every guide here is vetted and admin-approved. Message one directly before you can book or review them." },
      { id: "search", target: "page-search", title: "Search by area or specialty", body: "Try a neighborhood name or an interest like \"food\" or \"history\"." },
    ],
  },
  {
    id: "page-stays",
    hintTitle: "New here? See how Stays works",
    match: (p) => p === "/stays",
    steps: [
      { id: "intro", title: "Local Stays", body: "Homestays and rooms hosted by locals. Message the host, agree on dates, then book." },
      { id: "search", target: "page-search", title: "Search by area", body: "Filter down to the neighborhood you want to stay in." },
    ],
  },
  {
    id: "page-services",
    hintTitle: "New here? See how Services works",
    match: (p) => p === "/services",
    steps: [
      { id: "intro", title: "Local Services", body: "Drivers, photographers, cleaners, and more — priced per hour, day, or job." },
      { id: "search", target: "page-search", title: "Search by category or area", body: "Try \"driver\", \"photographer\", or a neighborhood name." },
    ],
  },
  {
    id: "page-profile",
    hintTitle: "New here? See how XP & levels work",
    match: (p) => p.startsWith("/profile"),
    steps: [
      { id: "level", target: "page-profile-level", title: "XP, levels & discounts", body: "Every scan earns XP. Level up to unlock a real booking discount — up to 20% off guides, stays, and services." },
    ],
  },
];

const STORAGE_PREFIX = "jowal_tour_v1_seen_";
// Roots for other account types' dashboards (guide/host/provider/admin) plus auth/checkout flows.
// Matched as exact-path-or-subpath so "/guide" doesn't also swallow the "/guides" tourist marketplace.
const EXCLUDED_ROOTS = ["/admin", "/guide", "/host", "/provider", "/checkout", "/login"];

function isExcludedPath(pathname: string): boolean {
  return EXCLUDED_ROOTS.some((root) => pathname === root || pathname.startsWith(root + "/"));
}

function isSeen(id: string): boolean {
  try {
    return localStorage.getItem(STORAGE_PREFIX + id) === "1";
  } catch {
    return true;
  }
}

function markSeen(id: string) {
  try {
    localStorage.setItem(STORAGE_PREFIX + id, "1");
  } catch {
    // ignore
  }
}

interface TourContextValue {
  active: boolean;
  stepIndex: number;
  step: TourStep;
  totalSteps: number;
  isFirst: boolean;
  isLast: boolean;
  start: () => void;
  next: () => void;
  prev: () => void;
  skip: () => void;
  available: boolean;
  hint: TourDef | null;
  acceptHint: () => void;
  dismissHint: () => void;
}

const TourContext = createContext<TourContextValue | null>(null);

export default function TourProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [activeSteps, setActiveSteps] = useState<TourStep[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [available, setAvailable] = useState(false);
  const [hint, setHint] = useState<TourDef | null>(null);

  const eligiblePath = !!pathname && !isExcludedPath(pathname);

  // Global first-visit tour: fires once, ever, on whichever eligible page loads first.
  useEffect(() => {
    if (!eligiblePath) return;
    setAvailable(true);
    if (!isSeen("global")) {
      const timer = setTimeout(() => {
        setActiveId("global");
        setActiveSteps(GLOBAL_STEPS);
        setStepIndex(0);
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Per-page hint: on route change, if the global tour is done and this page has an
  // unseen page-tour, surface a small dismissible prompt (not a forced overlay).
  useEffect(() => {
    if (!eligiblePath || !pathname) return;
    if (activeId) return;
    if (!isSeen("global")) return;
    const match = PAGE_TOURS.find((t) => t.match(pathname) && !isSeen(t.id));
    if (!match) {
      setHint(null);
      return;
    }
    const timer = setTimeout(() => setHint(match), 1100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, activeId]);

  const finish = useCallback(() => {
    if (activeId) markSeen(activeId);
    setActiveId(null);
    setActiveSteps(null);
  }, [activeId]);

  const start = useCallback(() => {
    setActiveId("global");
    setActiveSteps(GLOBAL_STEPS);
    setStepIndex(0);
    setHint(null);
  }, []);

  const acceptHint = useCallback(() => {
    if (!hint) return;
    setActiveId(hint.id);
    setActiveSteps(hint.steps);
    setStepIndex(0);
    setHint(null);
  }, [hint]);

  const dismissHint = useCallback(() => {
    if (hint) markSeen(hint.id);
    setHint(null);
  }, [hint]);

  const next = useCallback(() => {
    setStepIndex((current) => {
      if (!activeSteps || current >= activeSteps.length - 1) {
        finish();
        return current;
      }
      return current + 1;
    });
  }, [activeSteps, finish]);

  const prev = useCallback(() => {
    setStepIndex((current) => Math.max(0, current - 1));
  }, []);

  const skip = useCallback(() => {
    finish();
  }, [finish]);

  const steps = activeSteps ?? GLOBAL_STEPS;
  const value: TourContextValue = {
    active: !!activeId,
    stepIndex,
    step: steps[stepIndex],
    totalSteps: steps.length,
    isFirst: stepIndex === 0,
    isLast: stepIndex === steps.length - 1,
    start,
    next,
    prev,
    skip,
    available,
    hint,
    acceptHint,
    dismissHint,
  };

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used within TourProvider");
  return ctx;
}

export { TourContext };
