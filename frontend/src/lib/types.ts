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
  gallery: string[];
}

export interface DemoLandmarkOption {
  id: string;
  landmark_name: string;
  scan_type: ScanType;
}

export interface TranslateResult {
  transcript: string;
  translated_text: string;
  audio_url: string;
  to_language: LanguageCode;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ScanChatResult {
  question: string;
  answer: string;
  audio_url: string | null;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  xp: number;
  badges: string[];
  plan?: "FREE" | "PLUS" | "PREMIUM";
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

export type TransportMode = "walk" | "petit_taxi" | "tram" | "bus" | "car";

export interface TripBlock {
  time: string;
  title: string;
  description: string;
  category: string;
  estimated_cost: number;
  landmark_id: string | null;
  lat: number | null;
  lng: number | null;
  transport_mode: TransportMode;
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

export type GuideStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PublicGuideDTO {
  id: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
  languages: string[];
  specialties: string[];
  area: string;
  priceRange: string | null;
  dailyRate?: number | null;
  currency?: string;
  averageRating?: number | null;
  reviewCount?: number;
}

export interface GuideProfile extends PublicGuideDTO {
  email: string;
  status: GuideStatus;
}

export interface AdminGuideDTO extends GuideProfile {
  createdAt: string;
  quizScore?: number | null;
  quizPassed?: boolean;
  quizAnswers?: number[];
  cinDocumentUrl?: string | null;
}

export interface MessageDTO {
  id: string;
  conversationId: string;
  senderType: "user" | "guide";
  body: string;
  createdAt: string;
}

export interface TouristConversationDTO {
  id: string;
  guide: { id: string; displayName: string; photoUrl: string | null };
  lastMessage: MessageDTO | null;
}

export interface GuideConversationDTO {
  id: string;
  user: { id: string; displayName: string };
  lastMessage: MessageDTO | null;
}

export type StayStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface PublicStayDTO {
  id: string;
  title: string;
  description: string;
  area: string;
  address?: string | null;
  pricePerNight: number;
  currency: string;
  capacity: number;
  amenities: string[];
  photoUrl: string | null;
  panoramaUrl: string | null;
  host: { displayName: string };
  averageRating?: number | null;
  reviewCount?: number;
}

export interface HostStayDTO {
  id: string;
  hostId: string;
  title: string;
  description: string;
  area: string;
  address: string | null;
  pricePerNight: number;
  currency: string;
  capacity: number;
  amenities: string[];
  photoUrl: string | null;
  panoramaUrl: string | null;
  ownershipDocumentUrl: string | null;
  status: StayStatus;
  createdAt: string;
}

export interface AdminStayDTO extends HostStayDTO {
  host: { displayName: string; email: string };
  bookings: StayBookingDTO[];
}

export interface HostProfile {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
}

export interface StayMessageDTO {
  id: string;
  stayConversationId: string;
  senderType: "user" | "host";
  body: string;
  createdAt: string;
}

export interface TouristStayConversationDTO {
  id: string;
  stay: { id: string; title: string; photoUrl: string | null };
  lastMessage: StayMessageDTO | null;
}

export interface HostConversationDTO {
  id: string;
  user: { id: string; displayName: string };
  stay: { id: string; title: string };
  lastMessage: StayMessageDTO | null;
}

export interface ReviewDTO {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  reviewerName: string;
}

export interface ReviewsResponse {
  reviews: ReviewDTO[];
  average: number | null;
  count: number;
}

export type BookingStatus = "PENDING_PAYMENT" | "PAID" | "CANCELLED";

export interface GuideBookingDTO {
  id: string;
  guideId: string;
  guide?: { displayName: string };
  user?: { displayName: string };
  date: string;
  days: number;
  totalPrice: number;
  originalPrice: number | null;
  discountPercent: number;
  currency: string;
  status: BookingStatus;
  createdAt: string;
}

export interface StayBookingDTO {
  id: string;
  stayId: string;
  stay?: { title: string };
  user?: { displayName: string };
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  originalPrice: number | null;
  discountPercent: number;
  currency: string;
  status: BookingStatus;
  createdAt: string;
}

export type QrTargetType = "LANDMARK" | "GUIDE" | "STAY";

export interface QrCodeDTO {
  id: string;
  code: string;
  targetType: QrTargetType;
  targetId: string;
  targetLabel: string;
  scanCount: number;
  createdAt: string;
}

export type AdminRole = "SUPER_ADMIN" | "MODERATOR";

export interface AdminDTO {
  id: string;
  email: string;
  displayName: string;
  role: AdminRole;
  createdAt: string;
}

export type ServiceStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ServicePriceUnit = "hour" | "day" | "job";

export interface PublicServiceDTO {
  id: string;
  title: string;
  description: string;
  category: string;
  area: string;
  price: number;
  priceUnit: ServicePriceUnit;
  currency: string;
  provider: { displayName: string };
  averageRating?: number | null;
  reviewCount?: number;
}

export interface ProviderServiceDTO {
  id: string;
  providerId: string;
  title: string;
  description: string;
  category: string;
  area: string;
  price: number;
  priceUnit: ServicePriceUnit;
  currency: string;
  status: ServiceStatus;
  createdAt: string;
}

export interface AdminServiceDTO extends ProviderServiceDTO {
  provider: { displayName: string; email: string; cinDocumentUrl?: string | null };
  bookings: ServiceBookingDTO[];
}

export interface ProviderProfile {
  id: string;
  email: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
}

export interface ServiceMessageDTO {
  id: string;
  serviceConversationId: string;
  senderType: "user" | "provider";
  body: string;
  createdAt: string;
}

export interface TouristServiceConversationDTO {
  id: string;
  service: { id: string; title: string };
  lastMessage: ServiceMessageDTO | null;
}

export interface ProviderConversationDTO {
  id: string;
  user: { id: string; displayName: string };
  service: { id: string; title: string };
  lastMessage: ServiceMessageDTO | null;
}

export interface ServiceBookingDTO {
  id: string;
  serviceId: string;
  service?: { title: string };
  user?: { displayName: string };
  quantity: number;
  scheduledFor: string | null;
  totalPrice: number;
  originalPrice: number | null;
  discountPercent: number;
  currency: string;
  status: BookingStatus;
  createdAt: string;
}
