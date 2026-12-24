"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { EmptyState, LoadingState } from "@/components/ui";
import { MOCK_SLOTS, MOCK_TURFS } from "@/lib/mockData";

function TurfDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const turf = MOCK_TURFS.find((item) => item.id === id) || MOCK_TURFS[0];

  const [selectedDate, setSelectedDate] = useState("2026-12-25");
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    MOCK_SLOTS.find((s) => s.isAvailable)?.id ?? null
  );
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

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

  const selectedSlot = MOCK_SLOTS.find((slot) => slot.id === selectedSlotId);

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
                  {turf.sport} • {turf.surface}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/60 px-3 py-1 text-xs font-semibold text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-300" />
                  {turf.rating} ({turf.reviewCount} reviews)
                </span>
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
                {turf.description}
              </p>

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
                    setBookingConfirmed(false);
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {MOCK_SLOTS.map((slot) => {
                const isSelected = slot.id === selectedSlotId;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!slot.isAvailable}
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      setBookingConfirmed(false);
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
                      ৳{slot.price.toLocaleString()}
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
                  ৳{(selectedSlot?.price ?? turf.pricePerHour).toLocaleString()}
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

            {bookingConfirmed ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <p className="font-semibold">Slot reserved (placeholder)!</p>
                <p className="mt-1 text-xs text-emerald-700">
                  Connect your booking API to complete checkout and issue a
                  booking confirmation.
                </p>
              </div>
            ) : (
              <button
                type="button"
                disabled={!selectedSlot}
                onClick={() => setBookingConfirmed(true)}
                className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Book Selected Slot
              </button>
            )}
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
    <Suspense fallback={<LoadingState fullScreen message="Loading venue details..." />}>
      <TurfDetailsContent params={params} />
    </Suspense>
  );
}
