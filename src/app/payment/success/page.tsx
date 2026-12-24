"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [statusMsg, setStatusMsg] = useState("Confirming your booking...");

  useEffect(() => {
    let active = true;
    const confirmPayment = async () => {
      if (!sessionId) {
        setStatusMsg("Payment completed.");
        return;
      }
      try {
        await api.get(`/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`);
      } catch {
        // Webhook or dashboard refresh will reflect final status
      } finally {
        if (active) setStatusMsg("Payment received! Your turf booking is being updated.");
      }
    };
    confirmPayment();
    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <CheckCircle2 className="h-14 w-14 text-emerald-600" />
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Payment Successful</h1>
      <p className="mt-2 text-sm text-slate-600">{statusMsg}</p>
      {sessionId && (
        <p className="mt-2 break-all rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-500">
          Session: {sessionId}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/player"
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Go to Player Dashboard
        </Link>
        <Link
          href="/turfs"
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Browse More Turfs
        </Link>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}