import {
  AdminServiceDTO,
  ProviderConversationDTO,
  ProviderProfile,
  ProviderServiceDTO,
  PublicServiceDTO,
  ReviewsResponse,
  ServiceBookingDTO,
  ServiceMessageDTO,
  TouristServiceConversationDTO,
} from "./types";

async function parseJsonOrThrow(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export interface RegisterProviderInput {
  email: string;
  password: string;
  displayName: string;
  bio: string;
  cinDocumentUrl: string;
}

export async function uploadCinDocument(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/uploads/cin", { method: "POST", body: form });
  const data = await parseJsonOrThrow(res);
  return data.url;
}

export async function registerProvider(input: RegisterProviderInput): Promise<ProviderProfile> {
  const res = await fetch("/api/provider-auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.provider;
}

export async function loginProvider(input: { email: string; password: string }): Promise<ProviderProfile> {
  const res = await fetch("/api/provider-auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.provider;
}

export async function logoutProvider(): Promise<void> {
  await fetch("/api/provider-auth/logout", { method: "POST" });
}

export async function fetchCurrentProvider(): Promise<ProviderProfile | null> {
  const res = await fetch("/api/provider-auth/me");
  const data = await parseJsonOrThrow(res);
  return data.provider;
}

export async function updateProviderProfile(input: { displayName: string; bio: string; photoUrl?: string }): Promise<ProviderProfile> {
  const res = await fetch("/api/provider-auth/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.provider;
}

export interface ServiceInput {
  title: string;
  description: string;
  category: string;
  area: string;
  price: number;
  priceUnit: string;
  currency: string;
}

export async function fetchProviderServices(): Promise<ProviderServiceDTO[]> {
  const res = await fetch("/api/provider/services");
  const data = await parseJsonOrThrow(res);
  return data.services;
}

export async function createService(input: ServiceInput): Promise<ProviderServiceDTO> {
  const res = await fetch("/api/provider/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.service;
}

export async function updateService(id: string, input: ServiceInput): Promise<ProviderServiceDTO> {
  const res = await fetch(`/api/provider/services/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = await parseJsonOrThrow(res);
  return data.service;
}

export async function fetchPublicServices(): Promise<PublicServiceDTO[]> {
  const res = await fetch("/api/services");
  const data = await parseJsonOrThrow(res);
  return data.services;
}

export async function fetchPublicService(id: string): Promise<PublicServiceDTO> {
  const res = await fetch(`/api/services/${id}`);
  const data = await parseJsonOrThrow(res);
  return data.service;
}

export async function startServiceConversation(serviceId: string): Promise<{ id: string }> {
  const res = await fetch("/api/service-conversations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ serviceId }),
  });
  return parseJsonOrThrow(res);
}

export async function fetchTouristServiceConversations(): Promise<TouristServiceConversationDTO[]> {
  const res = await fetch("/api/service-conversations");
  const data = await parseJsonOrThrow(res);
  return data.conversations;
}

export async function fetchProviderConversations(): Promise<ProviderConversationDTO[]> {
  const res = await fetch("/api/provider/conversations");
  const data = await parseJsonOrThrow(res);
  return data.conversations;
}

export async function fetchServiceMessages(
  conversationId: string
): Promise<{ messages: ServiceMessageDTO[]; viewerType: "user" | "provider"; otherPartyOnline: boolean }> {
  const res = await fetch(`/api/service-conversations/${conversationId}/messages`);
  return parseJsonOrThrow(res);
}

export async function sendServiceMessage(conversationId: string, body: string): Promise<ServiceMessageDTO> {
  const res = await fetch(`/api/service-conversations/${conversationId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
  const data = await parseJsonOrThrow(res);
  return data.message;
}

export async function fetchServiceReviews(serviceId: string): Promise<ReviewsResponse> {
  const res = await fetch(`/api/services/${serviceId}/reviews`);
  return parseJsonOrThrow(res);
}

export async function submitServiceReview(serviceId: string, rating: number, comment: string): Promise<void> {
  const res = await fetch(`/api/services/${serviceId}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating, comment }),
  });
  await parseJsonOrThrow(res);
}

export async function createServiceBooking(
  serviceId: string,
  quantity: number,
  scheduledFor: string
): Promise<ServiceBookingDTO> {
  const res = await fetch(`/api/services/${serviceId}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity, scheduledFor }),
  });
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function fetchServiceBooking(id: string): Promise<ServiceBookingDTO> {
  const res = await fetch(`/api/service-bookings/${id}`);
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function payServiceBooking(id: string): Promise<ServiceBookingDTO> {
  const res = await fetch(`/api/service-bookings/${id}/pay`, { method: "POST" });
  const data = await parseJsonOrThrow(res);
  return data.booking;
}

export async function fetchMyServiceBookings(): Promise<ServiceBookingDTO[]> {
  const res = await fetch("/api/service-bookings");
  const data = await parseJsonOrThrow(res);
  return data.bookings;
}

export async function fetchProviderIncomingBookings(): Promise<ServiceBookingDTO[]> {
  const res = await fetch("/api/provider/bookings");
  const data = await parseJsonOrThrow(res);
  return data.bookings;
}

export async function fetchAdminServices(): Promise<AdminServiceDTO[]> {
  const res = await fetch("/api/admin/services");
  const data = await parseJsonOrThrow(res);
  return data.services;
}

export async function updateServiceStatus(id: string, status: "APPROVED" | "REJECTED"): Promise<AdminServiceDTO> {
  const res = await fetch(`/api/admin/services/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = await parseJsonOrThrow(res);
  return data.service;
}
