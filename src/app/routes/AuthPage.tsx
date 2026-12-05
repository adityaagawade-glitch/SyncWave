import { KeyRound, Laptop, Mail, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { TactileButton } from "@/components/ui/TactileButton";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/modules/auth/schemas/auth.schemas";

interface AuthPageProps {
  mode: "sign-in" | "sign-up" | "forgot-password" | "reset-password";
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get("redirectTo") ?? "/app";

  const {
    user,
    isConfigured,
    configError,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signInWithMagicLink,
    sendPasswordReset,
    updatePassword,
  } = useAuth();

  const [authMethod, setAuthMethod] = useState<"password" | "magic">("password");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(
    () => searchParams.get("error_description") ?? searchParams.get("error")
  );
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user && (mode === "sign-in" || mode === "sign-up")) {
      navigate(redirectTarget.startsWith("/") ? redirectTarget : "/app", { replace: true });
    }
  }, [user, mode, redirectTarget, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (mode === "forgot-password") {
      const parsed = forgotPasswordSchema.safeParse({ email });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Invalid email.");
        return;
      }
      setBusy(true);
      try {
        const res = await sendPasswordReset(parsed.data.email);
        if (res.error) setError(res.error);
        else setInfo(res.message ?? "Check your inbox for a password reset link.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === "reset-password") {
      const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Invalid password.");
        return;
      }
      setBusy(true);
      try {
        const res = await updatePassword(parsed.data.password);
        if (res.error) setError(res.error);
        else {
          setInfo(res.message ?? "Password updated. Redirecting…");
          window.setTimeout(() => navigate("/app", { replace: true }), 900);
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (authMethod === "magic") {
      const parsed = forgotPasswordSchema.safeParse({ email });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Enter a valid email address.");
        return;
      }
      setBusy(true);
      try {
        const res = await signInWithMagicLink(parsed.data.email, redirectTarget);
        if (res.error) setError(res.error);
        else setInfo(res.message ?? "Magic sign-in link sent.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === "sign-in") {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Invalid credentials.");
        return;
      }
      setBusy(true);
      try {
        const res = await signInWithEmail(parsed.data.email, parsed.data.password);
        if (res.error) setError(res.error);
        else navigate(redirectTarget.startsWith("/") ? redirectTarget : "/app", { replace: true });
      } finally {
        setBusy(false);
      }
      return;
    }

    // sign-up
    const parsed = signUpSchema.safeParse({ displayName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your registration inputs.");
      return;
    }
    setBusy(true);
    try {
      const res = await signUpWithEmail(
        parsed.data.email,
        parsed.data.password,
        parsed.data.displayName
      );
      if (res.error) {
        setError(res.error);
      } else if (res.requiresEmailVerification) {
        setInfo(
          res.message ??
            "Account created. Please verify your email address before signing in."
        );
      } else {
        navigate(redirectTarget.startsWith("/") ? redirectTarget : "/app", { replace: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await signInWithGoogle(redirectTarget);
      if (res.error) {
        setError(
          /unsupported provider|not enabled/i.test(res.error)
            ? "Google OAuth is not enabled yet on Supabase project ibrmtsmffpsvleqmyija (Authentication → Providers → Google → Save). Use Email & Password or Magic Link for now."
            : res.error
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const heading =
    mode === "sign-in"
      ? "Sign in to sync across devices"
      : mode === "sign-up"
      ? "Create your SyncWave account"
      : mode === "forgot-password"
      ? "Reset your SyncWave password"
      : "Set a new password";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090A0C] p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[720px] -translate-x-1/2 opacity-35 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle at 35% 40%, rgba(198, 90, 53, 0.22), transparent 55%), radial-gradient(circle at 70% 60%, rgba(184, 243, 74, 0.14), transparent 55%)",
        }}
      />
      <div className="glass-modal relative z-10 w-full max-w-md rounded-3xl p-6 space-y-5">
        <div>
          <Link to="/">
            <SyncWaveLogo size="md" />
          </Link>
          <h1 className="mt-4 font-mono-head text-xl font-semibold text-[#F2F3F5] text-balance">
            {heading}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A4ABB5] text-pretty">
            Each device authenticates independently via Supabase and restores your workspace
            revisions, context snapshots, and collaborator roles.
          </p>
        </div>

        {(mode === "sign-in" || mode === "sign-up") && (
          <>
            <div className="flex items-center gap-3 rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] px-3.5 py-2.5 text-[11px] text-[#A4ABB5]">
              <Laptop className="h-4 w-4 shrink-0 text-[#F2F3F5]" aria-hidden="true" />
              <span className="flex-1">
                Sign in with the <strong className="text-[#F2F3F5]">same email</strong> or{" "}
                <strong className="text-[#F2F3F5]">Magic Link</strong> on any laptop, tablet, or
                phone to sync workspaces live.
              </span>
              <Smartphone className="h-4 w-4 shrink-0 text-[#B8F34A]" aria-hidden="true" />
            </div>

            {import.meta.env.VITE_ENABLE_GOOGLE_AUTH === "true" && (
              <>
                <button
                  type="button"
                  disabled={busy || !isConfigured}
                  onClick={() => void handleGoogleAuth()}
                  className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[rgba(191,198,209,0.2)] bg-[rgba(191,198,209,0.06)] px-4 py-2.5 text-xs font-semibold text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.12)] disabled:opacity-50"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#F2F3F5"
                      d="M21.35 11.1H12v3.2h5.35c-.45 2.3-2.3 3.7-5.35 3.7a6 6 0 1 1 0-12c1.55 0 2.9.55 3.95 1.5l2.35-2.35A9.4 9.4 0 0 0 12 2.5 9.5 9.5 0 1 0 21.5 12c0-.3-.05-.6-.15-.9Z"
                    />
                  </svg>
                  Continue with Google
                </button>

                <div className="flex items-center gap-3 text-[11px] text-[#777F8B]">
                  <span className="h-px flex-1 bg-[rgba(191,198,209,0.14)]" />
                  <span>or</span>
                  <span className="h-px flex-1 bg-[rgba(191,198,209,0.14)]" />
                </div>
              </>
            )}

            <ChordTabs<"password" | "magic">
              ariaLabel="Authentication method"
              value={authMethod}
              onValueChange={(m) => {
                setAuthMethod(m);
                setError(null);
                setInfo(null);
              }}
              items={[
                { value: "password", label: "Email & Password" },
                { value: "magic", label: "Magic Link" },
              ]}
            />
          </>
        )}

        {!isConfigured && configError && (
          <div className="rounded-lg border border-[#EAB45B]/35 bg-[#EAB45B]/10 p-3 text-xs text-[#EAB45B]">
            {configError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "sign-up" && authMethod === "password" && (
            <label className="block text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Full name</span>
              <input
                type="text"
                autoComplete="name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-base sm:text-sm text-[#F2F3F5] placeholder:text-[#777F8B] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
          )}

          {mode !== "reset-password" && (
            <label className="block text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Work or personal email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-base sm:text-sm text-[#F2F3F5] placeholder:text-[#777F8B] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
          )}

          {(mode === "reset-password" ||
            ((mode === "sign-in" || mode === "sign-up") && authMethod === "password")) && (
            <label className="block text-xs">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[#A4ABB5]">
                  {mode === "reset-password" ? "New password" : "Password"}
                </span>
                {mode === "sign-in" && (
                  <Link
                    to="/forgot-password"
                    className="text-[11px] text-[#C65A35] hover:underline"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-base sm:text-sm text-[#F2F3F5] placeholder:text-[#777F8B] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
          )}

          {mode === "reset-password" && (
            <label className="block text-xs">
              <span className="mb-1 block text-[#A4ABB5]">Confirm new password</span>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-base sm:text-sm text-[#F2F3F5] placeholder:text-[#777F8B] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
          )}

          {error && (
            <div className="rounded bg-[#F07178]/15 px-3 py-2 text-xs text-[#F07178] space-y-1">
              <p>{error}</p>
            </div>
          )}

          {info && (
            <p className="rounded bg-[#B8F34A]/15 px-3 py-2 text-xs text-[#B8F34A]">{info}</p>
          )}

          <TactileButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={busy || !isConfigured}
            className="w-full"
          >
            {authMethod === "magic" && <Mail className="h-4 w-4" aria-hidden="true" />}
            {(mode === "forgot-password" || mode === "reset-password") && (
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            )}
            {busy
              ? "Working…"
              : mode === "forgot-password"
              ? "Send Password Reset Email"
              : mode === "reset-password"
              ? "Save New Password"
              : authMethod === "magic"
              ? "Send Magic Sign-In Link"
              : mode === "sign-in"
              ? "Sign in & Sync Cloud"
              : "Create Account & Connect"}
          </TactileButton>
        </form>

        <div className="flex items-center justify-between border-t border-[rgba(191,198,209,0.16)] pt-3 text-xs text-[#A4ABB5]">
          {mode === "sign-in" ? (
            <Link to="/signup" className="hover:text-[#F2F3F5] underline">
              Need an account? Sign up
            </Link>
          ) : (
            <Link to="/login" className="hover:text-[#F2F3F5] underline">
              Back to Sign in
            </Link>
          )}
          <div className="flex items-center gap-3">
            <Link to="/" className="hover:text-[#F2F3F5]">
              Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
