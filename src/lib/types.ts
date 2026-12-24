import { z } from "zod";

export type UserRole = "player" | "owner" | "admin";
export type BackendRole = "USER" | "PROVIDER" | "ADMIN";

export function normalizeRole(role?: string | null): UserRole {
  const upper = (role || "").trim().toUpperCase();
  switch (upper) {
    case "PROVIDER":
    case "OWNER":
      return "owner";
    case "ADMIN":
      return "admin";
    case "USER":
    case "PLAYER":
    default:
      return "player";
  }
}

export function toBackendRole(role: UserRole): BackendRole {
  switch (role) {
    case "owner":
      return "PROVIDER";
    case "admin":
      return "ADMIN";
    case "player":
    default:
      return "USER";
  }
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  rawRole?: string;
  isBlocked?: boolean;
  status?: string;
  avatarUrl?: string | null;
}

export interface Turf {
  id: string;
  name: string;
  city: string;
  address: string;
  sportType: string;
  surface?: string;
  pricePerHour: number;
  rating?: number;
  reviewCount?: number;
  amenities: string[];
  description: string;
  imageUrl?: string;
  status?: string;
  isAvailable?: boolean;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  price: number;
  isAvailable: boolean;
}

export interface Booking {
  id: string;
  turfId: string;
  turfName?: string;
  turf?: {
    id: string;
    name: string;
    city?: string;
    address?: string;
    sportType?: string;
  };
  date: string;
  startTime: string;
  endTime: string;
  totalAmount: number;
  status: string;
  paymentStatus?: string;
  createdAt?: string;
}

export interface PaymentRecord {
  id: string;
  bookingId?: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  amount: number;
  currency?: string;
  status: string;
  stripeSessionId?: string;
  createdAt?: string;
}

export interface AdminStats {
  totalUsers: number;
  totalTurfs: number;
  totalBookings: number;
  totalRevenue: number;
  pendingTurfs?: number;
}

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["player", "owner"]),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const turfFormSchema = z.object({
  name: z.string().min(2, "Turf name is required"),
  city: z.string().min(2, "City is required"),
  address: z.string().min(3, "Address is required"),
  sportType: z.string().min(2, "Sport type is required"),
  surface: z.string().optional(),
  pricePerHour: z.coerce.number().positive("Price must be greater than 0"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  amenities: z.string().optional(),
});

export function getDashboardPathForRole(role?: string | null): string {
  const normalized = normalizeRole(role);
  switch (normalized) {
    case "owner":
      return "/dashboard/owner";
    case "admin":
      return "/dashboard/admin";
    case "player":
    default:
      return "/dashboard/player";
  }
}
