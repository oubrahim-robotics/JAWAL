import { AuthUser, ScanRecordDTO, TripPlanDTO, TripPlanResult } from "./types";

async function parseJsonOrThrow(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const res = await fetch("/api/auth/me");
  const data = await parseJsonOrThrow(res);
  return data.user;
}

export async function registerAccount(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AuthUser> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.user;
}

export async function loginAccount(input: { email: string; password: string }): Promise<AuthUser> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.user;
}

export async function logoutAccount(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}

export interface RecordScanInput {
  landmarkId: string | null;
  landmarkName: string;
  scanType: string;
  language: string;
  xpAwarded: number;
  badgeUnlocked: string | null;
  source: string;
}

export interface RecordScanResult {
  xp: number;
  badges: string[];
  isNewBadge: boolean;
  isNewLandmark: boolean;
}

export async function recordScan(input: RecordScanInput): Promise<RecordScanResult> {
  const res = await fetch("/api/scans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJsonOrThrow(res);
}

export async function fetchScanHistory(): Promise<ScanRecordDTO[]> {
  const res = await fetch("/api/scans");
  const data = await parseJsonOrThrow(res);
  return data.scans;
}

export interface SaveTripPlanInput {
  destination: string;
  days: number;
  dailyBudget: number;
  currency: string;
  interests: string[];
  language: string;
  totalEstimatedCost: number;
  budgetNote: string;
  itinerary: TripPlanResult;
}

export async function saveTripPlan(input: SaveTripPlanInput): Promise<{ id: string }> {
  const res = await fetch("/api/trip-plans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseJsonOrThrow(res);
}

export async function fetchTripPlans(): Promise<TripPlanDTO[]> {
  const res = await fetch("/api/trip-plans");
  const data = await parseJsonOrThrow(res);
  return data.tripPlans;
}
