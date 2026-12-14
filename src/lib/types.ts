// Domain types. Field names mirror the SPEC.md data model (snake_case → camelCase),
// so swapping the mock data layer for Supabase is a direct mapping.

export type SportId = string;

export interface Sport {
  id: SportId;
  nameHe: string;
  nameEn: string;
  /** Optional short clarifier shown beside the name in small type, e.g. "Gym training". */
  detailEn?: string;
  active: boolean;
}

export type Format = "personal" | "group";
export type Gender = "female" | "male";
export type Level = "beginner" | "intermediate" | "advanced";
export type Audience = "adults" | "teens" | "kids";
export type LocationType = "coach_place" | "client_home" | "outdoors" | "online";
export type EquipmentProvider = "coach" | "client";
export type SessionMinutes = 30 | 45 | 60 | 90;
export type CancellationPolicy = "flexible_24h" | "moderate_48h" | "strict_72h";
export type ProfileStatus = "draft" | "pending" | "approved" | "returned" | "hidden";

/** One of the six accent colors a coach may pick. Values live in globals.css. */
export type AccentColor = "accent-1" | "accent-2" | "accent-3" | "accent-4" | "accent-5" | "accent-6";

/** 0 = Sunday … 6 = Saturday (Israeli week starts on Sunday). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface AvailabilitySlot {
  weekday: Weekday;
  /** "HH:MM", 24h */
  startTime: string;
  endTime: string;
}

export interface CoachProfile {
  id: string;
  /** Owning user's display name (users.name). */
  name: string;
  gender: Gender;
  /** Profile photo URL. Missing means the initials plate stands in. */
  photo?: string;
  sportIds: SportId[];
  headline: string;
  bio?: string;
  yearsExperience: number;
  formats: Format[];
  pricePersonal?: number;
  priceGroup?: number;
  groupCapacity?: number;
  sessionMinutes: SessionMinutes;
  equipment: EquipmentProvider;
  equipmentNote?: string;
  levels: Level[];
  audiences: Audience[];
  languages: string[];
  locationTypes: LocationType[];
  city: string;
  area?: string;
  accentColor: AccentColor;
  galleryCount: number;
  hasVideo: boolean;
  cancellationPolicy: CancellationPolicy;
  status: ProfileStatus;
  certificateVerified: boolean;
  ratingAvg: number;
  ratingCount: number;
  availability: AvailabilitySlot[];
}

export interface Review {
  id: string;
  coachId: string;
  clientName: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text?: string;
  coachReply?: string;
  hidden: boolean;
  /** ISO date */
  createdAt: string;
}

export type TimeOfDay = "morning" | "noon" | "evening" | "weekend";
export type SortKey = "recommended" | "price" | "rating";

export interface SearchFilters {
  sport?: SportId;
  format?: Format;
  gender?: Gender;
  maxPrice?: number;
  equipment?: "has_own" | "coach_brings";
  city?: string;
  locationTypes?: LocationType[];
  level?: Level;
  audience?: Audience;
  times?: TimeOfDay[];
  minRating?: 4;
  sort?: SortKey;
}

/** SPEC booking states. "expired" and auto-"completed" are derived from time, see bookingRules. */
export type BookingStatus =
  | "requested"
  | "confirmed"
  | "declined"
  | "expired"
  | "cancelled"
  | "completed"
  | "no_show";

export interface BookingReview {
  stars: 1 | 2 | 3 | 4 | 5;
  text?: string;
  coachReply?: string;
  /** Local Israel time, "YYYY-MM-DDTHH:MM" */
  createdAt: string;
}

export interface Booking {
  id: string;
  clientId: string;
  coachId: string;
  format: Format;
  /** Local Israel wall-clock time, "YYYY-MM-DDTHH:MM". */
  startsAt: string;
  endsAt: string;
  price: number;
  clientNote?: string;
  status: BookingStatus;
  cancelledBy?: "client" | "coach";
  createdAt: string;
  review?: BookingReview;
}

export interface Client {
  id: string;
  name: string;
  city: string;
}
