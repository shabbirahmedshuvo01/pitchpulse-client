"use client";

import Link from "next/link";
import { Calendar, Clock, MapPin, Trophy } from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/components/AuthProvider";

const UPCOMING_BOOKINGS = [
  {
    id: "bk-101",
    turf: "Emerald Arena 5v5",
    location: "Banani, Dhaka",
    date: "2026-12-26",
    slot: "07:00 PM – 08:00 PM",
    status: "Confirmed",
  },
  {
    id: "bk-102",
    turf: "Pulse Box Cricket Hub",
    location: "Uttara, Dhaka",
    date: "2026-12-29",
    slot: "08:00 PM – 09:00 PM",
    status: "Pending",
  },
];

function PlayerDashboardContent() {
  const { user } = useAuth();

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
            Track your upcoming matches, booking history, and favorite turfs.
          </p>
        </div>
        <Link
          href="/turfs"
          className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          Book New Slot
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Upcoming Matches
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">2</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Completed Bookings
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">14</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Favorite Sport
          </p>
          <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-emerald-700">
            <Trophy className="h-5 w-5" />
            Football
          </p>
        </div>
      </div>

      {/* Upcoming Bookings */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Upcoming Bookings</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {UPCOMING_BOOKINGS.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-semibold text-slate-900">{booking.turf}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                    {booking.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                    {booking.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-emerald-600" />
                    {booking.slot}
                  </span>
                </div>
              </div>
              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                  booking.status === "Confirmed"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {booking.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function PlayerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["player"]}>
      <PlayerDashboardContent />
    </AuthGuard>
  );
}
