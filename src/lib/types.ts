import { z } from "zod";

export type UserRole = "player" | "owner" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string | null;
}

export interface Turf {
  id: string;
  name: string;
  city: string;
  address: string;
  sport: string;
  surface: string;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  description: string;
  imageUrl?: string;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  price: number;
  isAvailable: boolean;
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

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "owner":
      return "/dashboard/owner";
    case "admin":
      return "/dashboard/admin";
    case "player":
    default:
      return "/dashboard/player";
  }
}
