"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Trophy,
} from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { Booking } from "@/lib/types";

interface RawBooking extends Partial<Booking> {
  _id?: string;
  price?: number;
  amount?: number;
}

function normalizeBooking(raw: RawBooking): Booking {
  return {
    id: raw.id || raw._id || "",
    turfId: raw.turfId || raw.turf?.id || "",
    turfName: raw.turfName || raw.turf?.name || "Sports Turf",
    turf: raw.turf,
    date: raw.date ? String(raw.date).slice(0, 10) : "TBA",
    startTime: raw.startTime || "TBA",
    endTime: raw.endTime || "",
    totalAmount: Number(raw.totalAmount ?? raw.amount ?? raw.price ?? 0),
    status: raw.status || "PENDING",
    paymentStatus: raw.paymentStatus || "PENDING",
    createdAt: raw.createdAt,
  };
}

function extractBookings(res: unknown): Booking[] {
  if (Array.isArray(res)) return res.map(normalizeBooking);
  if (res && typeof res === "object") {
    const obj = res as {
      data?: RawBooking[] | { bookings?: RawBooking[] };
      bookings?: RawBooking[];
    };
    if (Array.isArray(obj.data)) return obj.data.map(normalizeBooking);
    if (obj.data && typeof obj.data === "object" && Array.isArray(obj.data.bookings)) {
      return obj.data.bookings.map(normalizeBooking);
    }
    if (Array.isArray(obj.bookings)) return obj.bookings.map(normalizeBooking);
  }
  return [];
}

function PlayerDashboardContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [paymentNotice, setPaymentNotice] = useState<{
    type: "verifying" | "success" | "error";
    message: string;
  } | null>(() =>
    sessionId
      ? {
          type: "verifying",
          message: "Verifying your Stripe payment...",
        }
      : null
  );

  useEffect(() => {
    let active = true;

    api
      .get<unknown>("/api/bookings/my")
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          return api.get<unknown>("/api/bookings");
        }
        throw err;
      })
      .then((res) => {
        if (!active) return;
        setBookings(extractBookings(res));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load your bookings."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const triggerReload = useCallback(() => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    let active = true;

    api
      .post("/api/payments/verify", { sessionId, session_id: sessionId })
      .then(() => {
        if (!active) return;
        setPaymentNotice({
          type: "success",
          message: "Payment verified! Your turf booking is confirmed.",
        });
        setReloadTick((t) => t + 1);
        router.replace("/dashboard/player");
      })
      .catch((err) => {
        if (!active) return;
        setPaymentNotice({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "Could not verify payment automatically. Please check booking status below.",
        });
      });

    return () => {
      active = false;
    };
  }, [sessionId, router]);

  const paidCount = bookings.filter(
    (b) => (b.paymentStatus || "").toUpperCase() === "PAID"
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Player Portal
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Welcome, {user?.name || "Player"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your bookings, payment status, and upcoming matches.
          </p>
        </div>
        <Link
          href="/turfs"
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          Book New Slot
        </Link>
      </div>

      {/* Payment Verification Banner */}
      {paymentNotice && (
        <div
          role="status"
          className={`mt-6 flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium ${
            paymentNotice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : paymentNotice.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          {paymentNotice.type === "verifying" ? (
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{paymentNotice.message}</span>
        </div>
      )}

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Bookings
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Paid Reservations
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {paidCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Account Role
          </p>
          <p className="mt-2 flex items-center gap-2 text-2xl font-bold capitalize text-slate-900">
            <Trophy className="h-5 w-5 text-emerald-600" />
            {user?.role || "player"}
          </p>
        </div>
      </div>

      {/* Bookings List */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Your Bookings</h2>

        <div className="mt-4">
          {isLoading ? (
            <LoadingState message="Loading your bookings..." />
          ) : error ? (
            <ErrorState
              title="Could not load bookings"
              message={error}
              onRetry={triggerReload}
            />
          ) : bookings.length === 0 ? (
            <EmptyState
              title="No bookings yet"
              description="Browse verified sports turfs and reserve your first match slot."
              actionLabel="Browse Turfs"
              actionHref="/turfs"
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {bookings.map((booking) => {
                const isPaid =
                  (booking.paymentStatus || "").toUpperCase() === "PAID";
                return (
                  <div
                    key={booking.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {booking.turfName}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        {booking.turf?.address && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                            {booking.turf.address}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                          {booking.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-emerald-600" />
                          {booking.startTime}
                          {booking.endTime ? ` – ${booking.endTime}` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                          ৳{booking.totalAmount.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          isPaid
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        Payment: {booking.paymentStatus || "PENDING"}
                      </span>
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {booking.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default function PlayerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["player"]}>
      <Suspense
        fallback={
          <LoadingState fullScreen message="Loading player dashboard..." />
        }
      >
        <PlayerDashboardContent />
      </Suspense>
    </AuthGuard>
  );
}
