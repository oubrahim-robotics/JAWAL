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

export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Jowal 👋",
    body: "Let's take a 30-second look around — where things are and how to make the most of your trip.",
  },
  {
    id: "scan",
    target: "nav-scan",
    title: "Digital Guide",
    body: "Point your camera at a monument or a craft detail to get an instant, spoken explanation — in your language.",
  },
  {
    id: "plan",
    target: "nav-plan",
    title: "AI Trip Planner",
    body: "Tell it your days, budget, and interests, and get a real day-by-day Casablanca itinerary with routes.",
  },
  {
    id: "guides",
    target: "nav-guides",
    title: "Local Guides",
    body: "Browse real, vetted local guides, message them directly, and book a tour.",
  },
  {
    id: "stays",
    target: "nav-stays",
    title: "Local Stays",
    body: "Homestays and rooms hosted by locals — same easy message-then-book flow.",
  },
  {
    id: "services",
    target: "nav-services",
    title: "Local Services",
    body: "Drivers, photographers, cleaners and more, priced per hour, day, or job.",
  },
  {
    id: "lang",
    target: "nav-lang",
    title: "8 languages",
    body: "Switch the whole app — including narration and RTL support — anytime.",
  },
  {
    id: "account",
    target: "nav-account",
    title: "Your account",
    body: "Create a free account to earn XP, level up, and unlock booking discounts of up to 20% off guides, stays, and services.",
  },
  {
    id: "done",
    title: "You're all set! 🎉",
    body: "Explore on your own, or walk through a full sample trip — plan, scan, and book — with zero setup.",
  },
];

const STORAGE_KEY = "jowal_tour_v1_seen";
const EXCLUDED_PREFIXES = ["/admin", "/guide", "/host", "/provider", "/checkout", "/login"];

interface TourContextValue {
  active: boolean;
  stepIndex: number;
  step: TourStep;
  isFirst: boolean;
  isLast: boolean;
  start: () => void;
  next: () => void;
  prev: () => void;
  skip: () => void;
  available: boolean;
}

const TourContext = createContext<TourContextValue | null>(null);

export default function TourProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [available, setAvailable] = useState(false);

  const eligiblePath = !EXCLUDED_PREFIXES.some((p) => pathname?.startsWith(p));

  useEffect(() => {
    if (!eligiblePath) return;
    setAvailable(true);
    let seen = true;
    try {
      seen = localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = true;
    }
    if (!seen) {
      const timer = setTimeout(() => {
        setStepIndex(0);
        setActive(true);
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = useCallback(() => {
    setActive(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const start = useCallback(() => {
    setStepIndex(0);
    setActive(true);
  }, []);

  const next = useCallback(() => {
    setStepIndex((current) => {
      if (current >= TOUR_STEPS.length - 1) {
        finish();
        return current;
      }
      return current + 1;
    });
  }, [finish]);

  const prev = useCallback(() => {
    setStepIndex((current) => Math.max(0, current - 1));
  }, []);

  const skip = useCallback(() => {
    finish();
  }, [finish]);

  const value: TourContextValue = {
    active,
    stepIndex,
    step: TOUR_STEPS[stepIndex],
    isFirst: stepIndex === 0,
    isLast: stepIndex === TOUR_STEPS.length - 1,
    start,
    next,
    prev,
    skip,
    available,
  };

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used within TourProvider");
  return ctx;
}

export { TourContext };
