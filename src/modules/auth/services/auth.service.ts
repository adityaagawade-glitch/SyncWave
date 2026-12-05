import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import type {
  AuthActionResult,
  DeviceEnvironmentInfo,
  ProfileRecord,
  RegisteredDeviceRecord,
} from "@/modules/auth/types/auth.types";

const INSTALLATION_STORAGE_KEY = "syncwave_device_id";
const DEVICE_NAME_STORAGE_KEY = "syncwave_device_name";

export function detectDeviceEnvironment(): DeviceEnvironmentInfo {
  if (typeof window === "undefined") {
    return {
      installationId: "server-render",
      deviceName: "Server",
      deviceType: "unknown",
      browserName: "Server",
      osName: "Server",
    };
  }

  let installationId = window.localStorage.getItem(INSTALLATION_STORAGE_KEY);
  if (!installationId) {
    installationId = `dev-${crypto.randomUUID().slice(0, 8)}`;
    window.localStorage.setItem(INSTALLATION_STORAGE_KEY, installationId);
  }

  const ua = navigator.userAgent;
  const deviceType: DeviceEnvironmentInfo["deviceType"] = /iPad|Tablet/i.test(ua)
    ? "tablet"
    : /Mobile|Android|iPhone/i.test(ua)
    ? "mobile"
    : /Mozilla|Chrome|Safari|Firefox|Edg/i.test(ua)
    ? "desktop"
    : "unknown";

  const browserName = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua) && !/Edg\//i.test(ua)
    ? "Chrome"
    : /Firefox\//i.test(ua)
    ? "Firefox"
    : /Safari\//i.test(ua) && !/Chrome\//i.test(ua)
    ? "Safari"
    : "Browser";

  const osName = /Windows/i.test(ua)
    ? "Windows"
    : /Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad/i.test(ua)
    ? "macOS"
    : /iPhone|iPad/i.test(ua)
    ? "iOS"
    : /Android/i.test(ua)
    ? "Android"
    : /Linux/i.test(ua)
    ? "Linux"
    : "Unknown OS";

  let deviceName = window.localStorage.getItem(DEVICE_NAME_STORAGE_KEY);
  if (!deviceName) {
    const label =
      deviceType === "mobile"
        ? "Mobile Browser"
        : deviceType === "tablet"
        ? "Tablet Browser"
        : "Laptop Browser";
    deviceName = `${label} (${installationId.slice(4, 8)})`;
    window.localStorage.setItem(DEVICE_NAME_STORAGE_KEY, deviceName);
  }

  return { installationId, deviceName, deviceType, browserName, osName };
}

export async function signInWithEmailService(
  email: string,
  password: string
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  return {};
}

export async function signUpWithEmailService(
  email: string,
  password: string,
  displayName?: string
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const emailRedirectTo =
    typeof window !== "undefined" ? `${window.location.origin}/app` : undefined;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo,
      data: displayName?.trim() ? { full_name: displayName.trim() } : undefined,
    },
  });
  if (error) return { error: error.message };

  if (data.user && !data.session) {
    return {
      requiresEmailVerification: true,
      message: "Check your email to confirm your account before signing in.",
    };
  }
  return {};
}

export async function signInWithGoogleService(redirectPath = "/app"): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}${redirectPath.startsWith("/") ? redirectPath : "/app"}`
      : undefined;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) return { error: error.message };
  return {};
}

export async function signInWithMagicLinkService(
  email: string,
  redirectPath = "/app"
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const emailRedirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}${redirectPath.startsWith("/") ? redirectPath : "/app"}`
      : undefined;
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo },
  });
  if (error) return { error: error.message };
  return { message: "Magic sign-in link sent. Open the link from your email to sign in." };
}

export async function sendPasswordResetService(email: string): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const redirectTo =
    typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) return { error: error.message };
  return {
    message: "Password reset link sent. Open the email link on this device to set a new password.",
  };
}

export async function updatePasswordService(newPassword: string): Promise<AuthActionResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: error.message };
  return { message: "Password updated successfully." };
}

export async function fetchOwnProfileService(userId: string): Promise<ProfileRecord | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return data as ProfileRecord;
}

export async function upsertOwnProfileService(
  userId: string,
  displayName: string
): Promise<{ profile?: ProfileRecord; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const { data, error } = await supabase
    .from("profiles")
    .upsert({ id: userId, display_name: displayName.trim() }, { onConflict: "id" })
    .select("id, display_name, avatar_url, created_at, updated_at")
    .single();
  if (error) return { error: error.message };
  return { profile: data as ProfileRecord };
}

export async function registerCurrentDeviceService(
  userId: string
): Promise<RegisteredDeviceRecord | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const env = detectDeviceEnvironment();
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("registered_devices")
    .upsert(
      {
        user_id: userId,
        device_id: env.installationId,
        installation_id: env.installationId,
        device_name: env.deviceName,
        device_type: env.deviceType,
        browser_name: env.browserName,
        os_name: env.osName,
        last_seen_at: nowIso,
      },
      { onConflict: "user_id,device_id" }
    )
    .select("*")
    .maybeSingle();
  if (error || !data) return null;
  return data as RegisteredDeviceRecord;
}

export async function listUserDevicesWithStatus(
  userId: string
): Promise<{ ok: true; devices: RegisteredDeviceRecord[] } | { ok: false; error: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase is not configured." };
  }
  const { data, error } = await supabase
    .from("registered_devices")
    .select("*")
    .eq("user_id", userId)
    .order("last_seen_at", { ascending: false });
  if (error) return { ok: false, error: error.message };
  return { ok: true, devices: (data ?? []) as RegisteredDeviceRecord[] };
}

export async function listUserDevicesService(
  userId: string
): Promise<RegisteredDeviceRecord[]> {
  const res = await listUserDevicesWithStatus(userId);
  return res.ok ? res.devices : [];
}

export async function revokeDeviceService(
  userId: string,
  deviceRowId: string
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { error: "Supabase is not configured." };
  }
  const { error } = await supabase
    .from("registered_devices")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", deviceRowId)
    .eq("user_id", userId);
  if (error) return { error: error.message };
  return {};
}
