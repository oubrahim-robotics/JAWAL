import {
  AdminStayDTO,
  HostConversationDTO,
  HostProfile,
  HostStayDTO,
  PublicStayDTO,
  ReviewsResponse,
  StayBookingDTO,
  StayMessageDTO,
  TouristStayConversationDTO,
} from "./types";

async function parseJsonOrThrow(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export interface RegisterHostInput {
  email: string;
  password: string;
  displayName: string;
  bio: string;
}

export async function registerHost(input: RegisterHostInput): Promise<HostProfile> {
  const res = await fetch("/api/host-auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.host;
}

export async function loginHost(input: { email: string; password: string }): Promise<HostProfile> {
  const res = await fetch("/api/host-auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.host;
}

export async function logoutHost(): Promise<void> {
  await fetch("/api/host-auth/logout", { method: "POST" });
}

export async function fetchCurrentHost(): Promise<HostProfile | null> {
  const res = await fetch("/api/host-auth/me");
  const data = await parseJsonOrThrow(res);
  return data.host;
}

export async function updateHostProfile(input: { displayName: string; bio: string }): Promise<HostProfile> {
  const res = await fetch("/api/host-auth/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.host;
}

export interface StayInput {
  title: string;
  description: string;
  area: string;
  address: string;
  pricePerNight: number;
  currency: string;
  capacity: number;
  amenities: string[];
  photoUrl: string;
  panoramaUrl: string;
  ownershipDocumentUrl: string;
}

export async function uploadStayPanorama(file: File): Promise<string> {
  const form = new FormData(); form.append("file", file);
  const res = await fetch("/api/host/stays/panorama", { method: "POST", body: form });
  const data = await parseJsonOrThrow(res); return data.url;
}

export async function uploadStayPhoto(file: File): Promise<string> {
  const form = new FormData(); form.append("file", file);
  const res = await fetch("/api/host/stays/photo", { method: "POST", body: form });
  const data = await parseJsonOrThrow(res); return data.url;
}

export async function uploadOwnershipDocument(file: File): Promise<string> {
  const form = new FormData(); form.append("file", file);
  const res = await fetch("/api/host/stays/ownership", { method: "POST", body: form });
  const data = await parseJsonOrThrow(res); return data.url;
}

export async function fetchHostStays(): Promise<HostStayDTO[]> {
  const res = await fetch("/api/host/stays");
  const data = await parseJsonOrThrow(res);
  return data.stays;
}

export async function createStay(input: StayInput): Promise<HostStayDTO> {
  const res = await fetch("/api/host/stays", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.stay;
}

export async function updateStay(id: string, input: StayInput): Promise<HostStayDTO> {
  const res = await fetch(`/api/host/stays/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.stay;
}

export async function fetchPublicStays(): Promise<PublicStayDTO[]> {
  const res = await fetch("/api/stays");
  const data = await parseJsonOrThrow(res);
  return data.stays;
}

export async function fetchPublicStay(id: string): Promise<PublicStayDTO> {
  const res = await fetch(`/api/stays/${id}`);
  const data = await parseJsonOrThrow(res);
  return data.stay;
}

export async function startStayConversation(stayId: string): Promise<{ id: string }> {
  const res = await fetch("/api/stay-conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stayId }),
  });
  return parseJsonOrThrow(res);
}

export async function fetchTouristStayConversations(): Promise<TouristStayConversationDTO[]> {
  const res = await fetch("/api/stay-conversations");
  const data = await parseJsonOrThrow(res);
  return data.conversations;
}

export async function fetchHostConversations(): Promise<HostConversationDTO[]> {
  const res = await fetch("/api/host/stay-conversations");
  const data = await parseJsonOrThrow(res);
  return data.conversations;
}

export async function fetchStayMessages(
  conversationId: string
): Promise<{ messages: StayMessageDTO[]; viewerType: "user" | "host"; otherPartyOnline: boolean }> {
  const res = await fetch(`/api/stay-conversations/${conversationId}/messages`);
  return parseJsonOrThrow(res);
}

export async function sendStayMessage(conversationId: string, body: string): Promise<StayMessageDTO> {
  const res = await fetch(`/api/stay-conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
  const data = await parseJsonOrThrow(res);
  return data.message;
}

export async function fetchStayReviews(stayId: string): Promise<ReviewsResponse> {
  const res = await fetch(`/api/stays/${stayId}/reviews`);
  return parseJsonOrThrow(res);
}

export async function submitStayReview(stayId: string, rating: number, comment: string): Promise<void> {
  const res = await fetch(`/api/stays/${stayId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating, comment }),
  });
  await parseJsonOrThrow(res);
}

export async function createStayBooking(
  stayId: string,
  checkIn: string,
  checkOut: string,
  guests: number
): Promise<StayBookingDTO> {
  const res = await fetch(`/api/stays/${stayId}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ checkIn, checkOut, guests }),
  });
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function fetchStayBooking(id: string): Promise<StayBookingDTO> {
  const res = await fetch(`/api/stay-bookings/${id}`);
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function payStayBooking(id: string): Promise<StayBookingDTO> {
  const res = await fetch(`/api/stay-bookings/${id}/pay`, { method: "POST" });
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function fetchMyStayBookings(): Promise<StayBookingDTO[]> {
  const res = await fetch("/api/stay-bookings");
  const data = await parseJsonOrThrow(res);
  return data.bookings;
}

export async function fetchHostIncomingBookings(): Promise<StayBookingDTO[]> {
  const res = await fetch("/api/host/bookings");
  const data = await parseJsonOrThrow(res);
  return data.bookings;
}

export async function fetchAdminStays(): Promise<AdminStayDTO[]> {
  const res = await fetch("/api/admin/stays");
  const data = await parseJsonOrThrow(res);
  return data.stays;
}

export async function updateStayStatus(id: string, status: "APPROVED" | "REJECTED"): Promise<AdminStayDTO> {
  const res = await fetch(`/api/admin/stays/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonOrThrow(res);
  return data.stay;
}
