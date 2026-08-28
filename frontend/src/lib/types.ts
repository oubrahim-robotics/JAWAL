export type ScanType = "Macro" | "Micro";

export type LanguageCode = "darija" | "msa" | "en" | "fr" | "es" | "de" | "it" | "zh";

export const LANGUAGES: { code: LanguageCode; label: string; country: string }[] = [
  { code: "darija", label: "Darija", country: "ma" },
  { code: "msa", label: "Arabic (MSA)", country: "sa" },
  { code: "en", label: "English", country: "gb" },
  { code: "fr", label: "Français", country: "fr" },
  { code: "es", label: "Español", country: "es" },
  { code: "de", label: "Deutsch", country: "de" },
  { code: "it", label: "Italiano", country: "it" },
  { code: "zh", label: "中文", country: "cn" },
];

export interface ScanResult {
  scan_type: ScanType;
  landmark_name: string;
  confidence: number;
  era_or_style: string;
  materials_detected: string[];
  historical_context: string;
  persona: string;
  narrative_script: string;
  quest_unlock_id: string;
  quest_prompt: string;
  xp_awarded: number;
  badge_unlocked: string | null;
  language: LanguageCode;
  audio_url: string | null;
  matched_landmark_id: string | null;
  source: "live" | "demo";
}

export interface DemoLandmarkOption {
  id: string;
  landmark_name: string;
  scan_type: ScanType;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  xp: number;
  badges: string[];
}

export interface ScanRecordDTO {
  id: string;
  landmarkId: string | null;
  landmarkName: string;
  scanType: string;
  language: string;
  xpAwarded: number;
  badgeUnlocked: string | null;
  source: string;
  scannedAt: string;
}

export type Interest =
  | "culture"
  | "history"
  | "gastronomy"
  | "nature"
  | "shopping"
  | "nightlife"
  | "photography"
  | "heritage"
  | "adventure"
  | "family";

export const INTERESTS: Interest[] = [
  "culture",
  "history",
  "gastronomy",
  "nature",
  "shopping",
  "nightlife",
  "photography",
  "heritage",
  "adventure",
  "family",
];

export interface TripBlock {
  time: string;
  title: string;
  description: string;
  category: string;
  estimated_cost: number;
  landmark_id: string | null;
}

export interface TripDay {
  day_number: number;
  theme: string;
  day_total_cost: number;
  blocks: TripBlock[];
}

export interface TripPlanResult {
  destination: string;
  currency: string;
  total_estimated_cost: number;
  budget_note: string;
  days: TripDay[];
}

export interface TripPlanDTO {
  id: string;
  destination: string;
  days: number;
  dailyBudget: number;
  currency: string;
  interests: string[];
  language: string;
  totalEstimatedCost: number;
  budgetNote: string;
  itinerary: TripPlanResult;
  createdAt: string;
}
