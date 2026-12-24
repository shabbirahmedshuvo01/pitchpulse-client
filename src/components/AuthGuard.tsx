"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ErrorState, LoadingState } from "@/components/ui";
import {
  getDashboardPathForRole,
  normalizeRole,
  type UserRole,
} from "@/lib/types";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: Array<UserRole | "USER" | "PROVIDER" | "ADMIN">;
}

export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      const redirectParam = encodeURIComponent(pathname || "/");
      router.replace(`/login?redirect=${redirectParam}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading) {
    return <LoadingState fullScreen message="Checking your session..." />;
  }

  if (!user) {
    return <LoadingState fullScreen message="Redirecting to login..." />;
  }

  const normalizedUserRole = normalizeRole(user.role);
  const normalizedAllowed = allowedRoles?.map((r) => normalizeRole(r));

  if (normalizedAllowed && !normalizedAllowed.includes(normalizedUserRole)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState
          title="Access Denied"
          message={`Your account role (${normalizedUserRole}) does not have permission to view this page.`}
          actionLabel="Go to My Dashboard"
          actionHref={getDashboardPathForRole(normalizedUserRole)}
        />
      </div>
    );
  }

  return <>{children}</>;
}
