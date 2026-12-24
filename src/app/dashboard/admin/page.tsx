"use client";

import { Activity, Building2, ShieldAlert, Users } from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/components/AuthProvider";

const PENDING_APPROVALS = [
  {
    id: "req-1",
    venueName: "Northside Futsal Park",
    ownerName: "Tariq Hasan",
    city: "Dhaka",
    submittedAt: "2 hours ago",
  },
  {
    id: "req-2",
    venueName: "Bayview Cricket Cage",
    ownerName: "Nadia Karim",
    city: "Chattogram",
    submittedAt: "Yesterday",
  },
];

function AdminDashboardContent() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
          Admin Console
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Platform Overview ({user?.name || "Admin"})
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor platform health, verify new venues, and oversee user roles.
        </p>
      </div>

      {/* Platform KPIs */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Users
            </span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">1,284</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Verified Turfs
            </span>
            <Building2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">116</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Bookings Today
            </span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">89</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Pending Approvals
            </span>
            <ShieldAlert className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">2</p>
        </div>
      </div>

      {/* Approval Queue */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Pending Venue Approvals
        </h2>
        <div className="mt-4 divide-y divide-slate-100">
          {PENDING_APPROVALS.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-semibold text-slate-900">
                  {item.venueName}
                </h3>
                <p className="text-xs text-slate-500">
                  Owner: {item.ownerName} • {item.city} • Submitted{" "}
                  {item.submittedAt}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Review
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </AuthGuard>
  );
}
