"use client";

import { Building2, CalendarCheck, DollarSign, Plus } from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/components/AuthProvider";

const OWNER_TURFS = [
  {
    id: "emerald-arena-5v5",
    name: "Emerald Arena 5v5",
    sport: "Football",
    todayBookings: 6,
    status: "Active",
  },
  {
    id: "greenfield-7v7",
    name: "Greenfield 7v7 Stadium",
    sport: "Football",
    todayBookings: 4,
    status: "Active",
  },
];

function OwnerDashboardContent() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Owner Portal
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Venue Manager — {user?.name || "Owner"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your turf listings, slot pricing, and daily reservations.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add New Turf
        </button>
      </div>

      {/* KPIs */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Active Venues
            </span>
            <Building2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">2</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Today&apos;s Bookings
            </span>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">10</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Monthly Revenue
            </span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">৳148,000</p>
        </div>
      </div>

      {/* Managed Turfs */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Your Listed Turfs</h2>
        <div className="mt-4 divide-y divide-slate-100">
          {OWNER_TURFS.map((turf) => (
            <div
              key={turf.id}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-semibold text-slate-900">{turf.name}</h3>
                <p className="text-xs text-slate-500">
                  {turf.sport} • {turf.todayBookings} bookings today
                </p>
              </div>
              <span className="inline-flex w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                {turf.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function OwnerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["owner"]}>
      <OwnerDashboardContent />
    </AuthGuard>
  );
}
