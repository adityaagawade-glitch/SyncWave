import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { useAuth } from "@/modules/auth/hooks/useAuth";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#090A0C] text-[#F2F3F5]">
        <SyncWaveLogo size="md" showWordmark />
        <p className="text-xs text-[#A4ABB5]">Restoring session…</p>
      </div>
    );
  }

  if (isConfigured && !user) {
    const target = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?redirectTo=${encodeURIComponent(target)}`}
        replace
        state={{ from: location }}
      />
    );
  }

  return <>{children}</>;
}
