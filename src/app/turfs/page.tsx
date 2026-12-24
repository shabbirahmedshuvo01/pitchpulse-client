"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { Turf } from "@/lib/types";

const SPORTS = ["All", "Football", "Cricket", "Badminton", "Tennis", "Basketball"];
const CITIES = ["All", "Dhaka", "Chattogram", "Sylhet"];
const ITEMS_PER_PAGE = 6;

interface RawTurf extends Partial<Turf> {
  _id?: string;
  sport?: string;
}

interface TurfsApiResponse {
  data?: RawTurf[] | { turfs?: RawTurf[]; items?: RawTurf[]; total?: number; totalPages?: number };
  turfs?: RawTurf[];
  items?: RawTurf[];
  meta?: { total?: number; page?: number; limit?: number; totalPages?: number };
  total?: number;
  totalPages?: number;
}

function normalizeTurf(raw: RawTurf): Turf {
  return {
    id: raw.id || raw._id || "",
    name: raw.name || "Unnamed Turf",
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
    isAvailable: raw.isAvailable,
  };
}

function TurfsListingContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || searchParams.get("search") || "";
  const initialSport =
    searchParams.get("sportType") || searchParams.get("sport") || "All";

  const [query, setQuery] = useState(initialQuery);
  const [sportType, setSportType] = useState(
    SPORTS.includes(initialSport) ? initialSport : "All"
  );
  const [city, setCity] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [page, setPage] = useState(1);

  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (sportType !== "All") params.set("sportType", sportType);
    if (city !== "All") params.set("city", city);
    if (sortBy !== "recommended") params.set("sort", sortBy);
    params.set("page", String(page));
    params.set("limit", String(ITEMS_PER_PAGE));

    api
      .get<TurfsApiResponse | RawTurf[]>(`/api/turfs?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        let rawList: RawTurf[] = [];
        let pages = 1;
        let total = 0;

        if (Array.isArray(res)) {
          rawList = res;
          total = res.length;
        } else if (res && typeof res === "object") {
          if (Array.isArray(res.data)) {
            rawList = res.data;
          } else if (res.data && typeof res.data === "object") {
            rawList = res.data.turfs || res.data.items || [];
            total = res.data.total ?? rawList.length;
            pages = res.data.totalPages ?? 1;
          } else {
            rawList = res.turfs || res.items || [];
          }
          total = res.meta?.total ?? res.total ?? total ?? rawList.length;
          pages =
            res.meta?.totalPages ??
            res.totalPages ??
            Math.max(1, Math.ceil((total || rawList.length) / ITEMS_PER_PAGE));
        }

        setTurfs(rawList.map(normalizeTurf));
        setTotalCount(total || rawList.length);
        setTotalPages(Math.max(1, pages));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setTurfs([]);
        setError(
          err instanceof ApiError
            ? err.message
            : "Unable to load turfs from the server."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query, sportType, city, sortBy, page, reloadTick]);

  const triggerReload = useCallback(() => {
    setIsLoading(true);
    setReloadTick((t) => t + 1);
  }, []);

  const resetFilters = () => {
    setQuery("");
    setSportType("All");
    setCity("All");
    setSortBy("recommended");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Venues Directory
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Browse Sports Turfs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Showing {turfs.length} of {totalCount} verified{" "}
            {totalCount === 1 ? "venue" : "venues"} available for booking.
          </p>
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search turf name, area, or sport..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="sport-filter" className="sr-only">
            Filter by sport
          </label>
          <select
            id="sport-filter"
            value={sportType}
            onChange={(e) => {
              setSportType(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          >
            {SPORTS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Sports" : s}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="city-filter" className="sr-only">
            Filter by city
          </label>
          <select
            id="city-filter"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Cities" : c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 md:col-span-3">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
          <label htmlFor="sort-select" className="sr-only">
            Sort turfs
          </label>
       <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Results Area */}
      <div className="mt-8">
        {isLoading ? (
          <LoadingState message="Loading available turfs..." />
        ) : error ? (
          <ErrorState
            title="Could not load turfs"
            message={error}
            onRetry={triggerReload}
          />
        ) : turfs.length === 0 ? (
          <EmptyState
            title="No turfs match your filters"
            description="Try clearing your search query or selecting a different sport or city."
            actionLabel="Reset Filters"
            onAction={resetFilters}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2">
              {turfs.map((turf) => (
                <article
                  key={turf.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow-md"
                >
                  <div className="h-44 bg-gradient-to-br from-emerald-800 via-emerald-700 to-slate-900 p-5 text-white">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                        {turf.sportType}
                      </span>
                      {typeof turf.rating === "number" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/60 px-2.5 py-1 text-xs font-semibold text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-300" />
                          {turf.rating}
                          {typeof turf.reviewCount === "number"
                            ? ` (${turf.reviewCount})`
                            : ""}
                        </span>
                      )}
                    </div>
                    <div className="mt-10">
                      <p className="text-xs font-medium text-emerald-200">
                        {turf.surface || turf.city}
                      </p>
                      <h2 className="mt-0.5 text-xl font-bold">{turf.name}</h2>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
                        {turf.address}
                      </p>
                      <p className="mt-2.5 line-clamp-2 text-sm text-slate-500">
                        {turf.description}
                      </p>
                      {turf.amenities.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {turf.amenities.slice(0, 3).map((amenity) => (
                            <span
                              key={amenity}
                              className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                            >
                              {amenity}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <span className="text-lg font-bold text-slate-900">
                          ৳{turf.pricePerHour.toLocaleString()}
                        </span>
                        <span className="text-xs text-slate-500"> / hour</span>
                      </div>
                      <Link
                        href={`/turfs/${turf.id}`}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                      >
                        View Slots
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
              <p className="text-sm text-slate-600">
                Page <span className="font-semibold">{page}</span> of{" "}
                <span className="font-semibold">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function TurfsPage() {
  return (
    <Suspense fallback={<LoadingState fullScreen message="Loading turfs..." />}>
      <TurfsListingContent />
    </Suspense>
  );
}
