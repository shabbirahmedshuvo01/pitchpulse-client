"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  CalendarCheck,
  Edit3,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import { AuthGuard } from "@/components/AuthGuard";
import { useAuth } from "@/components/AuthProvider";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import { turfFormSchema, type Turf } from "@/lib/types";

interface RawTurf extends Partial<Turf> {
  _id?: string;
  sport?: string;
}

function normalizeOwnerTurf(raw: RawTurf): Turf {
  return {
    id: raw.id || raw._id || "",
    name: raw.name || "Unnamed Turf",
    city: raw.city || "",
    address: raw.address || "",
    sportType: raw.sportType || raw.sport || "Football",
    surface: raw.surface || "",
    pricePerHour: Number(raw.pricePerHour ?? 0),
    amenities: Array.isArray(raw.amenities) ? raw.amenities : [],
    description: raw.description || "",
    status: raw.status || (raw.isAvailable === false ? "INACTIVE" : "ACTIVE"),
    isAvailable: raw.isAvailable ?? raw.status !== "INACTIVE",
  };
}

function extractOwnerTurfs(res: unknown): Turf[] {
  if (Array.isArray(res)) return res.map(normalizeOwnerTurf);
  if (res && typeof res === "object") {
    const obj = res as {
      data?: RawTurf[] | { turfs?: RawTurf[] };
      turfs?: RawTurf[];
    };
    if (Array.isArray(obj.data)) return obj.data.map(normalizeOwnerTurf);
    if (obj.data && typeof obj.data === "object" && Array.isArray(obj.data.turfs)) {
      return obj.data.turfs.map(normalizeOwnerTurf);
    }
    if (Array.isArray(obj.turfs)) return obj.turfs.map(normalizeOwnerTurf);
  }
  return [];
}

function OwnerDashboardContent() {
  const { user } = useAuth();

  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTurf, setEditingTurf] = useState<Turf | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [sportType, setSportType] = useState("Football");
  const [surface, setSurface] = useState("Artificial Turf");
  const [pricePerHour, setPricePerHour] = useState("2000");
  const [description, setDescription] = useState("");
  const [amenities, setAmenities] = useState("Floodlights, Parking");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get<unknown>("/api/turfs/my")
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          return api.get<unknown>("/api/turfs");
        }
        throw err;
      })
      .then((res) => {
        if (!active) return;
        setTurfs(extractOwnerTurfs(res));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError ? err.message : "Unable to load your turfs."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  const fetchOwnerTurfs = useCallback(() => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  const openCreateModal = () => {
    setEditingTurf(null);
    setName("");
    setCity("Dhaka");
    setAddress("");
    setSportType("Football");
    setSurface("Artificial Turf");
    setPricePerHour("2000");
    setDescription("");
    setAmenities("Floodlights, Parking");
    setActionError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (turf: Turf) => {
    setEditingTurf(turf);
    setName(turf.name);
    setCity(turf.city);
    setAddress(turf.address);
    setSportType(turf.sportType);
    setSurface(turf.surface || "");
    setPricePerHour(String(turf.pricePerHour));
    setDescription(turf.description);
    setAmenities(turf.amenities.join(", "));
    setActionError(null);
    setIsModalOpen(true);
  };

  const handleSaveTurf = async (e: FormEvent) => {
    e.preventDefault();
    setActionError(null);

    const parsed = turfFormSchema.safeParse({
      name,
      city,
      address,
      sportType,
      surface,
      pricePerHour,
      description,
      amenities,
    });

    if (!parsed.success) {
      setActionError(parsed.error.issues[0]?.message || "Invalid turf data.");
      return;
    }

   const locationValue =
      parsed.data.address?.trim() || parsed.data.city?.trim() || "";

    const payload = {
      ...parsed.data,
      location: locationValue,
      amenities: (parsed.data.amenities || "")
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
    };

    setIsSaving(true);
    try {
      if (editingTurf) {
        await api.patch(`/api/turfs/${editingTurf.id}`, payload);
      } else {
        await api.post("/api/turfs", payload);
      }
      setIsModalOpen(false);
      await fetchOwnerTurfs();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to save turf."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (turf: Turf) => {
    setActionError(null);
    const nextActive = turf.status === "INACTIVE" || turf.isAvailable === false;
    try {
      await api.patch(`/api/turfs/${turf.id}`, {
        status: nextActive ? "ACTIVE" : "INACTIVE",
        isAvailable: nextActive,
      });
      await fetchOwnerTurfs();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to update status."
      );
    }
  };

  const handleDeleteTurf = async (turfId: string) => {
    setActionError(null);
    try {
      await api.delete(`/api/turfs/${turfId}`);
      await fetchOwnerTurfs();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to delete turf."
      );
    }
  };

  const activeCount = turfs.filter(
    (t) => t.status !== "INACTIVE" && t.isAvailable !== false
  ).length;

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
            Create, edit, and manage availability for your sports turfs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Add New Turf
        </button>
      </div>

      {/* KPIs */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Venues
            </span>
            <Building2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {turfs.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Active Venues
            </span>
            <CalendarCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {activeCount}
          </p>
        </div>
      </div>

      {actionError && !isModalOpen && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {actionError}
        </div>
      )}

      {/* Managed Turfs */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Your Listed Turfs</h2>

        <div className="mt-4">
          {isLoading ? (
            <LoadingState message="Loading your turfs..." />
          ) : error ? (
            <ErrorState
              title="Could not load turfs"
              message={error}
              onRetry={() => void fetchOwnerTurfs()}
            />
          ) : turfs.length === 0 ? (
            <EmptyState
              title="No turfs listed yet"
              description="Add your first sports turf so players can discover and book slots."
              actionLabel="Add New Turf"
              onAction={openCreateModal}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {turfs.map((turf) => {
                const isActive =
                  turf.status !== "INACTIVE" && turf.isAvailable !== false;
                return (
                  <div
                    key={turf.id}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-semibold text-slate-900">
                          {turf.name}
                        </h3>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {turf.status || (isActive ? "ACTIVE" : "INACTIVE")}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {turf.sportType} • {turf.city} • ৳
                        {turf.pricePerHour.toLocaleString()}/hr
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleStatus(turf)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Power className="h-3.5 w-3.5 text-emerald-600" />
                        {isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(turf)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteTurf(turf.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Create/Edit Turf Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingTurf ? "Edit Turf" : "Add New Turf"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {actionError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveTurf} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Turf Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Sport Type
                  </label>
                  <select
                    value={sportType}
                    onChange={(e) => setSportType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    <option value="Football">Football</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Badminton">Badminton</option>
                    <option value="Tennis">Tennis</option>
                    <option value="Basketball">Basketball</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Price / Hour (৳)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={pricePerHour}
                    onChange={(e) => setPricePerHour(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Surface
                  </label>
                  <input
                    type="text"
                    value={surface}
                    onChange={(e) => setSurface(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  value={amenities}
                  onChange={(e) => setAmenities(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                >
                  {isSaving
                    ? "Saving..."
                    : editingTurf
                      ? "Save Changes"
                      : "Create Turf"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
