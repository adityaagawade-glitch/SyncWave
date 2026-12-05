import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { isSupabaseConfigured, supabase, supabaseConfigError } from "@/integrations/supabase/client";
import {
  fetchOwnProfileService,
  registerCurrentDeviceService,
  sendPasswordResetService,
  signInWithEmailService,
  signInWithGoogleService,
  signInWithMagicLinkService,
  signUpWithEmailService,
  updatePasswordService,
  upsertOwnProfileService,
} from "@/modules/auth/services/auth.service";
import type { AuthContextValue, ProfileRecord } from "@/modules/auth/types/auth.types";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncWaveStore((s) => s.user);
  const authChecked = useSyncWaveStore((s) => s.authChecked);
  const initAuth = useSyncWaveStore((s) => s.initAuth);
  const storeSignOut = useSyncWaveStore((s) => s.signOut);

  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  const refreshProfile = useCallback(async () => {
    const uid = useSyncWaveStore.getState().user?.id;
    if (!uid) {
      setProfile(null);
      return;
    }
    const p = await fetchOwnProfileService(uid);
    setProfile(p);
  }, []);

  useEffect(() => {
    const cleanupStore = initAuth();
    if (!isSupabaseConfigured || !supabase) {
      return cleanupStore;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession ?? null);
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecovery(true);
      } else if (event === "SIGNED_OUT") {
        setPasswordRecovery(false);
        setProfile(null);
      }
    });

    return () => {
      cleanupStore();
      data.subscription.unsubscribe();
    };
  }, [initAuth]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }
    void refreshProfile();
    void registerCurrentDeviceService(user.id);
  }, [user, refreshProfile]);

  const updateProfile = useCallback(
    async (displayName: string) => {
      if (!user) return { error: "Not authenticated." };
      const res = await upsertOwnProfileService(user.id, displayName);
      if (res.profile) setProfile(res.profile);
      return res.error ? { error: res.error } : { message: "Profile updated." };
    },
    [user]
  );

  const updatePassword = useCallback(async (newPassword: string) => {
    const res = await updatePasswordService(newPassword);
    if (!res.error) setPasswordRecovery(false);
    return res;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading: !authChecked,
      passwordRecovery,
      isConfigured: isSupabaseConfigured,
      configError: supabaseConfigError,
      signInWithEmail: signInWithEmailService,
      signUpWithEmail: signUpWithEmailService,
      signInWithGoogle: signInWithGoogleService,
      signInWithMagicLink: signInWithMagicLinkService,
      sendPasswordReset: sendPasswordResetService,
      updatePassword,
      updateProfile,
      signOut: storeSignOut,
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      authChecked,
      passwordRecovery,
      updatePassword,
      updateProfile,
      storeSignOut,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
