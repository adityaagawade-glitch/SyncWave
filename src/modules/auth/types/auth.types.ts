import type { Session, User } from "@supabase/supabase-js";

export interface ProfileRecord {
  id: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeviceEnvironmentInfo {
  installationId: string;
  deviceName: string;
  deviceType: "desktop" | "tablet" | "mobile" | "unknown";
  browserName: string;
  osName: string;
}

export interface RegisteredDeviceRecord {
  id: string;
  user_id: string;
  device_id: string;
  installation_id: string;
  device_name: string;
  device_type: "desktop" | "tablet" | "mobile" | "unknown" | null;
  browser_name: string | null;
  os_name: string | null;
  last_seen_at: string;
  revoked_at: string | null;
  created_at: string;
}

export interface AuthActionResult {
  error?: string;
  requiresEmailVerification?: boolean;
  message?: string;
}

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: ProfileRecord | null;
  loading: boolean;
  passwordRecovery: boolean;
  isConfigured: boolean;
  configError: string | null;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<AuthActionResult>;
  signInWithGoogle: (redirectPath?: string) => Promise<AuthActionResult>;
  signInWithMagicLink: (email: string, redirectPath?: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (displayName: string) => Promise<AuthActionResult>;
  signOut: (wipeLocal?: boolean) => Promise<void>;
  refreshProfile: () => Promise<void>;
}
