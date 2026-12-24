import Link from "next/link";
import { Trophy } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-bold tracking-tight text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Trophy className="h-4 w-4" />
              </span>
              <span className="text-lg">
                Pitch<span className="text-emerald-400">Pulse</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
              Discover and book verified sports turfs, indoor courts, and
              floodlit pitches in seconds. Built for players, captains, and
              venue owners.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/turfs" className="transition hover:text-emerald-400">
                  Browse Turfs
                </Link>
              </li>
              <li>
                <Link
                  href="/turfs?sport=Football"
                  className="transition hover:text-emerald-400"
                >
                  Football Pitches
                </Link>
              </li>
              <li>
                <Link
                  href="/turfs?sport=Cricket"
                  className="transition hover:text-emerald-400"
                >
                  Box Cricket
                </Link>
              </li>
              <li>
                <Link
                  href="/turfs?sport=Badminton"
                  className="transition hover:text-emerald-400"
                >
                  Badminton Courts
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Account & Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/login" className="transition hover:text-emerald-400">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition hover:text-emerald-400"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/player"
                  className="transition hover:text-emerald-400"
                >
                  Player Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/owner"
                  className="transition hover:text-emerald-400"
                >
                  Owner Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 PitchPulse. All rights reserved.</p>
          <p>Emerald & Slate Sports Venue Booking Platform</p>
        </div>
      </div>
    </footer>
  );
}
