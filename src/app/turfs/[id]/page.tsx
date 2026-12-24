"use client";

import { Suspense, use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { DEFAULT_SLOTS } from "@/lib/mockData";
import type { TimeSlot, Turf } from "@/lib/types";

interface RawTurfDetail extends Partial<Turf> {
  _id?: string;
  sport?: string;
  slots?: TimeSlot[];
}

interface TurfDetailResponse {
  data?: RawTurfDetail;
  turf?: RawTurfDetail;
}

interface BookingResponse {
  id?: string;
  _id?: string;
  booking?: { id?: string; _id?: string };
  data?: { id?: string; _id?: string; booking?: { id?: string; _id?: string } };
}

interface PaymentInitResponse {
  url?: string;
  checkoutUrl?: string;
  sessionUrl?: string;
  data?: { url?: string; checkoutUrl?: string; sessionUrl?: string };
}

function TurfDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [turf, setTurf] = useState<Turf | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState("2026-12-26");
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get<TurfDetailResponse | RawTurfDetail>(`/api/turfs/${id}`)
      .then((res) => {
        if (!active) return;
        const raw: RawTurfDetail =
          (res && typeof res === "object" && "data" in res && res.data) ||
          (res && typeof res === "object" && "turf" in res && res.turf) ||
          (res as RawTurfDetail);

        if (!raw || (!raw.id && !raw._id && !raw.name)) {
          setTurf(null);
          return;
        }

        const normalized: Turf = {
          id: raw.id || raw._id || id,
          name: raw.name || "Sports Turf",
          city: raw.city || "",
          address: raw.address || raw.city || "Location TBA",
          sportType: raw.sportType || raw.sport || "Football",
          surface: raw.surface,
          pricePerHour: Number(raw.pricePerHour ?? 0),
          rating: raw.rating,
          reviewCount: raw.reviewCount,
          amenities: Array.isArray(raw.amenities) ? raw.amenities : [],
          description: raw.description || "",
          imageUrl: raw.imageUrl,
          status: raw.status,
        };

        const resolvedSlots =
          Array.isArray(raw.slots) && raw.slots.length > 0
            ? raw.slots
            : DEFAULT_SLOTS.map((s) => ({
                ...s,
                price: normalized.pricePerHour,
              }));

        setTurf(normalized);
        setSlots(resolvedSlots);
        setSelectedSlotId(
          resolvedSlots.find((s) => s.isAvailable)?.id ?? null
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load turf details."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadTick]);

  const triggerReload = useCallback(() => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);

  const handleBookAndPay = async () => {
    if (!turf || !selectedSlot) return;

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    setIsBooking(true);
    setBookingError(null);

    try {
      // 1. Create booking
      const timeSlot = `${selectedSlot.startTime}-${selectedSlot.endTime}`;
      const bookingRes = await api.post<BookingResponse>("/api/bookings", {
        turfId: turf.id,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        timeSlot,
        slotId: selectedSlot.id,
        totalAmount: selectedSlot.price || turf.pricePerHour,
      });

      const bookingId =
        bookingRes?.id ||
        bookingRes?._id ||
        bookingRes?.booking?.id ||
        bookingRes?.booking?._id ||
        bookingRes?.data?.id ||
        bookingRes?.data?._id ||
        bookingRes?.data?.booking?.id;

      if (!bookingId) {
        throw new Error("Booking created, but no booking ID was returned.");
      }

      // 2. Initialize Stripe Checkout session
      const paymentRes = await api.post<PaymentInitResponse>(
        "/api/payments/init",
        { bookingId }
      );

      const checkoutUrl =
        paymentRes?.url ||
        paymentRes?.checkoutUrl ||
        paymentRes?.sessionUrl ||
        paymentRes?.data?.url ||
        paymentRes?.data?.checkoutUrl ||
        paymentRes?.data?.sessionUrl;

      if (!checkoutUrl) {
        throw new Error("Payment session could not be initialized.");
      }

      window.location.href = checkoutUrl;
    } catch (err) {
      setBookingError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Booking failed. Please try again."
      );
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return <LoadingState fullScreen message="Loading venue details..." />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <ErrorState
          title="Could not load venue"
          message={error}
          onRetry={triggerReload}
          actionLabel="Back to Turfs"
          actionHref="/turfs"
        />
      </div>
    );
  }

  if (!turf) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Turf not found"
          description="This venue may have been removed or is temporarily unavailable."
          actionLabel="Back to Turfs"
          actionHref="/turfs"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/turfs"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all turfs
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Left Column: Venue Details */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex h-64 flex-col justify-between bg-gradient-to-br from-emerald-800 via-emerald-700 to-slate-900 p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur">
                  {turf.sportType}
                  {turf.surface ? ` • ${turf.surface}` : ""}
                </span>
                {typeof turf.rating === "number" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/60 px-3 py-1 text-xs font-semibold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-300" />
                    {turf.rating}
                    {typeof turf.reviewCount === "number"
                      ? ` (${turf.reviewCount} reviews)`
                      : ""}
                  </span>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
                  {turf.name}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-emerald-100">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {turf.address}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">
                About this venue
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {turf.description || "Verified sports turf available for hourly booking."}
              </p>

              {turf.amenities.length > 0 && (
                <>
                  <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-slate-500">
                    Amenities
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {turf.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        {amenity}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Slot Selector */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Select Date & Time Slot
                </h2>
                <p className="text-sm text-slate-500">
                  Choose an available 1-hour slot below.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setBookingError(null);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {slots.map((slot) => {
                const isSelected = slot.id === selectedSlotId;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!slot.isAvailable}
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      setBookingError(null);
                    }}
                    className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                      !slot.isAvailable
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 opacity-70"
                        : isSelected
                          ? "border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500/30"
                          : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-emerald-600" />
                        {slot.startTime}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          slot.isAvailable
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {slot.isAvailable ? "Open" : "Booked"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Ends {slot.endTime}
                    </p>
                    <p className="mt-2.5 text-sm font-bold text-slate-900">
                      ৳{(slot.price || turf.pricePerHour).toLocaleString()}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Booking Summary */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-2xl font-bold text-slate-900">
                  ৳{(selectedSlot?.price || turf.pricePerHour).toLocaleString()}
                </span>
                <span className="text-sm text-slate-500"> / slot</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                Verified Venue
              </span>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Venue</dt>
                <dd className="font-medium text-slate-900">{turf.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Date</dt>
                <dd className="font-medium text-slate-900">{selectedDate}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Selected Slot</dt>
                <dd className="font-medium text-slate-900">
                  {selectedSlot
                    ? `${selectedSlot.startTime} – ${selectedSlot.endTime}`
                    : "None selected"}
                </dd>
              </div>
            </dl>

            {bookingError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {bookingError}
              </div>
            )}

            <button
              type="button"
              disabled={!selectedSlot || isBooking}
              onClick={handleBookAndPay}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isBooking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  {user ? "Book & Pay with Stripe" : "Sign In to Book"}
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function TurfDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<LoadingState fullScreen message="Loading venue details..." />}
    >
      <TurfDetailsContent params={params} />
    </Suspense>
  );
}
