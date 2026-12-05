import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AboutPage } from "@/app/routes/AboutPage";
import { AuthPage } from "@/app/routes/AuthPage";
import { ConflictsPage } from "@/app/routes/ConflictsPage";
import { DashboardHomePage } from "@/app/routes/DashboardHomePage";
import { DevicesAndSettingsPage } from "@/app/routes/DevicesAndSettingsPage";
import { FaqPage } from "@/app/routes/FaqPage";
import { FeaturesPage } from "@/app/routes/FeaturesPage";
import { HowItWorksPage } from "@/app/routes/HowItWorksPage";
import { LandingPage } from "@/app/routes/LandingPage";
import { ProductPage } from "@/app/routes/ProductPage";
import { PublishedViewPage } from "@/app/routes/PublishedViewPage";
import { RecoveryPage } from "@/app/routes/RecoveryPage";
import { SecurityPage } from "@/app/routes/SecurityPage";
import { StudioPage } from "@/app/routes/StudioPage";
import { ProtectedRoute } from "@/modules/auth/components/ProtectedRoute";
import { AuthProvider } from "@/modules/auth/context/AuthProvider";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public 7-Page SaaS Website */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/product" element={<ProductPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Public Authentication & Read-Only Snapshots */}
          <Route path="/login" element={<AuthPage mode="sign-in" />} />
          <Route path="/signup" element={<AuthPage mode="sign-up" />} />
          <Route path="/auth/sign-in" element={<AuthPage mode="sign-in" />} />
          <Route path="/auth/sign-up" element={<AuthPage mode="sign-up" />} />
          <Route path="/forgot-password" element={<AuthPage mode="forgot-password" />} />
          <Route path="/reset-password" element={<AuthPage mode="reset-password" />} />
          <Route path="/view/:workspaceId" element={<PublishedViewPage />} />

          {/* Strict Protected Application Routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <DashboardHomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/w/:workspaceId"
            element={
              <ProtectedRoute>
                <StudioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/workspaces/:workspaceId"
            element={
              <ProtectedRoute>
                <StudioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/w/:workspaceId/conflicts"
            element={
              <ProtectedRoute>
                <ConflictsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/workspaces/:workspaceId/conflicts"
            element={
              <ProtectedRoute>
                <ConflictsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/w/:workspaceId/recovery"
            element={
              <ProtectedRoute>
                <RecoveryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/recovery/:workspaceId"
            element={
              <ProtectedRoute>
                <RecoveryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/history/:workspaceId"
            element={
              <ProtectedRoute>
                <RecoveryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/devices"
            element={
              <ProtectedRoute>
                <DevicesAndSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/app/settings"
            element={
              <ProtectedRoute>
                <DevicesAndSettingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
