"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Ban,
  Building2,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Users,
} from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import {
  normalizeRole,
  toBackendRole,
  type AdminStats,
  type PaymentRecord,
  type User,
  type UserRole,
} from "@/lib/types";

interface RawUser extends Partial<User> {
  _id?: string;
}

interface RawPayment extends Partial<PaymentRecord> {
  _id?: string;
  user?: { name?: string; email?: string };
}

function extractArray<T>(res: unknown, keys: string[]): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === "object") {
    const obj = res as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    for (const k of keys) {
      if (Array.isArray(obj[k])) return obj[k] as T[];
      if (
        obj.data &&
        typeof obj.data === "object" &&
        Array.isArray((obj.data as Record<string, unknown>)[k])
      ) {
        return (obj.data as Record<string, unknown>)[k] as T[];
      }
    }
  }
  return [];
}

function AdminDashboardContent() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<"users" | "payments">("users");
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalTurfs: 0,
    totalBookings: 0,
    totalRevenue: 0,
  });
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get<unknown>("/api/admin/stats").catch(() => null),
      api.get<unknown>("/api/admin/users").catch(async (err) => {
        if (err instanceof ApiError && err.status === 404) {
          return api.get<unknown>("/api/users");
        }
        throw err;
      }),
     api.get<unknown>("/api/payments/admin/all").catch(async (err) => {
        if (err instanceof ApiError && err.status === 404) {
          return api.get<unknown>("/api/admin/payments").catch(async (err2) => {
            if (err2 instanceof ApiError && err2.status === 404) {
              return api.get<unknown>("/api/payments");
            }
            throw err2;
          });
        }
        throw err;
      }),
    ])
      .then(([statsRes, usersRes, paymentsRes]) => {
        if (!active) return;

        if (statsRes && typeof statsRes === "object") {
          const sObj =
            "data" in statsRes &&
            statsRes.data &&
            typeof statsRes.data === "object"
              ? (statsRes.data as Partial<AdminStats>)
              : (statsRes as Partial<AdminStats>);
          setStats({
            totalUsers: Number(sObj.totalUsers ?? 0),
            totalTurfs: Number(sObj.totalTurfs ?? 0),
            totalBookings: Number(sObj.totalBookings ?? 0),
            totalRevenue: Number(sObj.totalRevenue ?? 0),
          });
        }

        const rawUsers = extractArray<RawUser>(usersRes, ["users"]);
        setUsers(
          rawUsers.map((u) => ({
            id: u.id || u._id || "",
            name: u.name || u.email || "User",
            email: u.email || "",
            role: normalizeRole(u.role),
            rawRole: u.role,
            isBlocked: Boolean(u.isBlocked || u.status === "BLOCKED"),
            status: u.status,
          }))
        );

        const rawPayments = extractArray<RawPayment>(paymentsRes, ["payments"]);
        setPayments(
          rawPayments.map((p) => ({
            id: p.id || p._id || "",
            bookingId: p.bookingId,
            userName: p.userName || p.user?.name || p.user?.email || "Player",
            userEmail: p.userEmail || p.user?.email,
            amount: Number(p.amount ?? 0),
            currency: p.currency || "BDT",
            status: p.status || "PAID",
            stripeSessionId: p.stripeSessionId,
            createdAt: p.createdAt,
          }))
        );
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load admin dashboard data."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const fetchAdminData = useCallback(() => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  const handleRoleChange = async (targetUser: User, nextRole: UserRole) => {
    setActionError(null);
    const backendRole = toBackendRole(nextRole);
    try {
      try {
        await api.patch(`/api/admin/users/${targetUser.id}/role`, {
          role: backendRole,
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          await api.patch(`/api/users/${targetUser.id}/role`, {
            role: backendRole,
          });
        } else {
          throw err;
        }
      }
      await fetchAdminData();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to update user role."
      );
    }
  };

  const handleToggleBlock = async (targetUser: User) => {
    setActionError(null);
    const nextBlocked = !targetUser.isBlocked;
    try {
      try {
        await api.patch(`/api/admin/users/${targetUser.id}/block`, {
          isBlocked: nextBlocked,
        });
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          await api.patch(`/api/users/${targetUser.id}/block`, {
            isBlocked: nextBlocked,
          });
        } else {
          throw err;
        }
      }
      await fetchAdminData();
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : "Failed to update user status."
      );
    }
  };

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
          Monitor platform stats, manage user roles & access, and inspect
          payments.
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
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.totalUsers || users.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Turfs
            </span>
            <Building2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.totalTurfs}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Bookings
            </span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {stats.totalBookings}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Revenue
            </span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            ৳{stats.totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === "users"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Users ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            activeTab === "payments"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Payments ({payments.length})
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {actionError}
        </div>
      )}

      {/* Content */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {isLoading ? (
          <LoadingState message="Loading admin records..." />
        ) : error ? (
          <ErrorState
            title="Could not load admin data"
            message={error}
            onRetry={() => void fetchAdminData()}
          />
        ) : activeTab === "users" ? (
          users.length === 0 ? (
            <EmptyState
              title="No users found"
              description="Registered platform users will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {u.name}
                      </h3>
                      {u.isBlocked && (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                          Blocked
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Role for ${u.name}`}
                      value={u.role}
                      onChange={(e) =>
                        void handleRoleChange(u, e.target.value as UserRole)
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="player">Player (USER)</option>
                      <option value="owner">Owner (PROVIDER)</option>
                      <option value="admin">Admin (ADMIN)</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleToggleBlock(u)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        u.isBlocked
                          ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          : "border-rose-200 text-rose-600 hover:bg-rose-50"
                      }`}
                    >
                      {u.isBlocked ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Unblock
                        </>
                      ) : (
                        <>
                          <Ban className="h-3.5 w-3.5" />
                          Block
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : payments.length === 0 ? (
          <EmptyState
            title="No payment records"
            description="Completed Stripe Checkout transactions will appear here."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                    <CreditCard className="h-4 w-4 text-emerald-600" />
                    {payment.userName}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {payment.bookingId
                      ? `Booking: ${payment.bookingId}`
                      : payment.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900">
                    ৳{payment.amount.toLocaleString()}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      payment.status.toUpperCase() === "PAID"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {payment.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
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
