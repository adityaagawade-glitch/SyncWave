import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthPage } from "@/app/routes/AuthPage";
import { DashboardHomePage } from "@/app/routes/DashboardHomePage";
import { DevicesAndSettingsPage } from "@/app/routes/DevicesAndSettingsPage";
import { LandingPage } from "@/app/routes/LandingPage";
import { RecoveryPage } from "@/app/routes/RecoveryPage";
import { StudioPage } from "@/app/routes/StudioPage";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function App() {
  const initAuth = useSyncWaveStore((s) => s.initAuth);

  useEffect(() => {
    const cleanup = initAuth();
    return cleanup;
  }, [initAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="/auth/sign-up" element={<AuthPage mode="sign-up" />} />
        <Route path="/app" element={<DashboardHomePage />} />
        <Route path="/app/workspaces/:workspaceId" element={<StudioPage />} />
        <Route path="/app/recovery/:workspaceId" element={<RecoveryPage />} />
        <Route path="/app/history/:workspaceId" element={<RecoveryPage />} />
        <Route path="/app/devices" element={<DevicesAndSettingsPage />} />
        <Route path="/app/settings" element={<DevicesAndSettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
