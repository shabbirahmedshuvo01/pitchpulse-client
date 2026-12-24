import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";

const FEATURED_CATEGORIES = [
  {
    name: "Football",
    subtitle: "5v5, 7v7 & 11v11 FIFA-grade turfs",
    count: "42 venues",
    href: "/turfs?sport=Football",
  },
  {
    name: "Cricket",
    subtitle: "Enclosed box cricket & practice nets",
    count: "28 venues",
    href: "/turfs?sport=Cricket",
  },
  {
    name: "Badminton",
    subtitle: "Indoor synthetic & wooden courts",
    count: "19 venues",
    href: "/turfs?sport=Badminton",
  },
  {
    name: "Tennis",
    subtitle: "Hard & clay floodlit courts",
    count: "12 venues",
    href: "/turfs?sport=Tennis",
  },
  {
    name: "Basketball",
    subtitle: "Full-court indoor & outdoor hoops",
    count: "15 venues",
    href: "/turfs?sport=Basketball",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 py-20 text-white sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.22),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(5,150,105,0.16),_transparent_45%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Instant Sports Venue Booking
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Book the best{" "}
              <span className="text-emerald-400">turfs & courts</span> near you
              in seconds.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              No more phone calls or double-booked slots. Compare verified
              pitches, check live hourly availability, and lock in your match
              with PitchPulse.
            </p>

            {/* Quick Search Bar */}
            <form
              action="/turfs"
              method="GET"
              className="mt-8 flex flex-col gap-3 rounded-2xl border border-slate-700/80 bg-slate-800/80 p-2.5 backdrop-blur sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 shrink-0 text-emerald-400" />
                <input
                  type="text"
                  name="q"
                  placeholder="Search by turf name, area, or sport..."
                  className="w-full bg-transparent py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
              >
                Find a Turf
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Hero CTAs & Trust Indicators */}
            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Real-time slot availability
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Verified floodlit venues
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Instant booking confirmation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Sports Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Featured Sports
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Choose your game
            </h2>
          </div>
          <Link
            href="/turfs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
          >
            View all venues
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURED_CATEGORIES.map((category) => (
            <Link
              key={category.name}
              href={category.href}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <Trophy className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {category.subtitle}
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-emerald-700">
                <span>{category.count}</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Simple Workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              From search to kickoff in three steps
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                1. Discover Nearby Turfs
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Filter by sport, city, surface type, and hourly rate to find the
                exact pitch your squad needs.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                2. Pick Your Time Slot
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                View real-time hourly availability and reserve prime evening
                floodlit slots without waiting for callbacks.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Zap className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                3. Show Up & Play
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Manage upcoming matches, track booking history, and share venue
                details with teammates from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-slate-900 p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Shield className="h-3.5 w-3.5" />
              For Venue Owners & Players
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to book your next match or list your turf?
            </h2>
            <p className="mt-2 text-sm text-emerald-50/90 sm:text-base">
              Create a free PitchPulse account to reserve slots instantly or
              manage your sports facility schedule online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/turfs"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
            >
              Explore Turfs
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
