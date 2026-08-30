export type PlanTier = "FREE" | "PLUS" | "PREMIUM";

export interface PlanDefinition {
  tier: PlanTier;
  stageLabel: string;
  name: string;
  price: number;
  currency: string;
  tagline: string;
  features: { label: string; strong?: string }[];
  ctaLabel: string;
  highlighted?: boolean;
  ribbon?: string;
  footnote?: string;
  /** null means unlimited (subject to fair use). */
  limits: {
    scansPerMonth: number | null;
    tripPlansPerMonth: number | null;
    aiConversationsPerMonth: number | null;
    translationCalls: boolean;
  };
}

export const PLANS: PlanDefinition[] = [
  {
    tier: "FREE",
    stageLabel: "Stage 1 • Discover",
    name: "Jawal Free",
    price: 0,
    currency: "MAD",
    tagline: "Start your journey.",
    features: [
      { label: "Scan up to 3 places" },
      { label: "Up to 3 AI trip planning requests" },
      { label: "Basic destination discovery" },
      { label: "Cultural information" },
      { label: "Interactive map access" },
      { label: "Access to selected basic services" },
    ],
    ctaLabel: "Try Jawal • Discover the destination",
    limits: { scansPerMonth: 3, tripPlansPerMonth: 3, aiConversationsPerMonth: 3, translationCalls: false },
  },
  {
    tier: "PLUS",
    stageLabel: "Stage 2 • Plan",
    name: "Jawal Plus",
    price: 49,
    currency: "MAD",
    tagline: "Plan more. Experience more.",
    features: [
      { label: "Up to 20 AI trip planning requests" },
      { label: "Enhanced destination discovery" },
      { label: "Faster access to curated experiences" },
      { label: "Enhanced personalization" },
      { label: "Extended access to local experiences" },
      { label: "More intelligent travel recommendations" },
    ],
    ctaLabel: "Go beyond discovery",
    limits: { scansPerMonth: 30, tripPlansPerMonth: 20, aiConversationsPerMonth: 30, translationCalls: false },
  },
  {
    tier: "PREMIUM",
    stageLabel: "Stage 3 • Connect & Experience",
    name: "Jawal Premium",
    price: 199,
    currency: "MAD",
    tagline: "Your intelligent travel companion.",
    ribbon: "Most popular • Hero offer",
    highlighted: true,
    features: [
      { strong: "Unlimited", label: "place scans" },
      { strong: "Unlimited", label: "AI trip planning" },
      { strong: "Unlimited", label: "AI conversations" },
      { label: "Advanced personalization" },
      { label: "Smart dynamic itinerary" },
      { label: "AI-assisted live translation calls" },
      { label: "Multi-input AI interaction" },
      { label: "Priority access to premium features" },
    ],
    ctaLabel: "Experience without friction",
    footnote: "Subject to fair-use and product policy.",
    limits: { scansPerMonth: null, tripPlansPerMonth: null, aiConversationsPerMonth: null, translationCalls: true },
  },
];

export function getPlan(tier: PlanTier): PlanDefinition {
  return PLANS.find((p) => p.tier === tier) ?? PLANS[0];
}

export const PRICING_HYPOTHESIS_NOTE = "Initial pricing hypothesis";
