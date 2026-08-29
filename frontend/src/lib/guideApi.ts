import {
  AdminGuideDTO,
  GuideBookingDTO,
  GuideConversationDTO,
  GuideProfile,
  MessageDTO,
  PublicGuideDTO,
  ReviewsResponse,
  TouristConversationDTO,
} from "./types";

async function parseJsonOrThrow(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export interface RegisterGuideInput {
  email: string;
  password: string;
  displayName: string;
  photoUrl: string;
  bio: string;
  area: string;
  languages: string[];
  specialties: string[];
  priceRange: string;
  dailyRate?: number;
  currency?: string;
  cinDocumentUrl: string;
  quizAnswers?: number[];
}

export async function uploadCinDocument(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/uploads/cin", { method: "POST", body: form });
  const data = await parseJsonOrThrow(res);
  return data.url;
}

export async function registerGuide(input: RegisterGuideInput): Promise<GuideProfile> {
  const res = await fetch("/api/guide-auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.guide;
}

export async function loginGuide(input: { email: string; password: string }): Promise<GuideProfile> {
  const res = await fetch("/api/guide-auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.guide;
}

export async function logoutGuide(): Promise<void> {
  await fetch("/api/guide-auth/logout", { method: "POST" });
}
export async function changeGuidePassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await fetch("/api/guide-auth/password", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
  await parseJsonOrThrow(res);
}

export async function fetchCurrentGuide(): Promise<GuideProfile | null> {
  const res = await fetch("/api/guide-auth/me");
  const data = await parseJsonOrThrow(res);
  return data.guide;
}

export async function updateGuideProfile(input: Omit<RegisterGuideInput, "email" | "password" | "cinDocumentUrl">): Promise<GuideProfile> {
  const res = await fetch("/api/guide-auth/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.guide;
}

export async function fetchPublicGuides(): Promise<PublicGuideDTO[]> {
  const res = await fetch("/api/guides");
  const data = await parseJsonOrThrow(res);
  return data.guides;
}

export async function fetchPublicGuide(id: string): Promise<PublicGuideDTO> {
  const res = await fetch(`/api/guides/${id}`);
  const data = await parseJsonOrThrow(res);
  return data.guide;
}

export async function startConversation(guideId: string): Promise<{ id: string }> {
  const res = await fetch("/api/conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ guideId }),
  });
  return parseJsonOrThrow(res);
}

export async function fetchTouristConversations(): Promise<TouristConversationDTO[]> {
  const res = await fetch("/api/conversations");
  const data = await parseJsonOrThrow(res);
  return data.conversations;
}

export async function fetchGuideConversations(): Promise<GuideConversationDTO[]> {
  const res = await fetch("/api/guide/conversations");
  const data = await parseJsonOrThrow(res);
  return data.conversations;
}

export async function fetchMessages(conversationId: string): Promise<{ messages: MessageDTO[]; viewerType: "user" | "guide"; otherPartyOnline: boolean }> {
  const res = await fetch(`/api/conversations/${conversationId}/messages`);
  return parseJsonOrThrow(res);
}

export async function sendMessage(conversationId: string, body: string): Promise<MessageDTO> {
  const res = await fetch(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
  const data = await parseJsonOrThrow(res);
  return data.message;
}

export async function fetchGuideReviews(guideId: string): Promise<ReviewsResponse> {
  const res = await fetch(`/api/guides/${guideId}/reviews`);
  return parseJsonOrThrow(res);
}

export async function submitGuideReview(guideId: string, rating: number, comment: string): Promise<void> {
  const res = await fetch(`/api/guides/${guideId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating, comment }),
  });
  await parseJsonOrThrow(res);
}

export async function createGuideBooking(guideId: string, date: string, days: number): Promise<GuideBookingDTO> {
  const res = await fetch(`/api/guides/${guideId}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, days }),
  });
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function fetchGuideBooking(id: string): Promise<GuideBookingDTO> {
  const res = await fetch(`/api/guide-bookings/${id}`);
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function payGuideBooking(id: string): Promise<GuideBookingDTO> {
  const res = await fetch(`/api/guide-bookings/${id}/pay`, { method: "POST" });
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function fetchMyGuideBookings(): Promise<GuideBookingDTO[]> {
  const res = await fetch("/api/guide-bookings");
  const data = await parseJsonOrThrow(res);
  return data.bookings;
}

export async function fetchGuideIncomingBookings(): Promise<GuideBookingDTO[]> {
  const res = await fetch("/api/guide/bookings");
  const data = await parseJsonOrThrow(res);
  return data.bookings;
}

export async function fetchAdminGuides(): Promise<AdminGuideDTO[]> {
  const res = await fetch("/api/admin/guides");
  const data = await parseJsonOrThrow(res);
  return data.guides;
}

export async function updateGuideStatus(id: string, status: "APPROVED" | "REJECTED"): Promise<AdminGuideDTO> {
  const res = await fetch(`/api/admin/guides/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonOrThrow(res);
  return data.guide;
}
