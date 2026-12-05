import { Laptop, Mail, Smartphone } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { TactileButton } from "@/components/ui/TactileButton";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";

interface AuthPageProps {
  mode: "sign-in" | "sign-up";
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const { signIn, signInWithOtp, signUp } = useSyncWaveStore();
  const [authMethod, setAuthMethod] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (authMethod === "magic") {
        const otp = await signInWithOtp(email);
        if (otp.error) {
          setError(otp.error);
        } else {
          setInfo("Magic sign-in link sent. Open the link from your email on this device or tablet to authenticate.");
        }
        return;
      }

      const res =
        mode === "sign-in"
          ? await signIn(email, password)
          : await signUp(email, password);
      if (res.error) {
        setError(res.error);
      } else if (mode === "sign-up") {
        const directSignIn = await signIn(email, password);
        if (!directSignIn.error) {
          navigate("/app");
        } else {
          setInfo("Account registered. Open your confirmation email if required, then sign in.");
        }
      } else {
        navigate("/app");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0B0C10] p-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[720px] -translate-x-1/2 opacity-35 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle at 35% 40%, rgba(255, 107, 74, 0.25), transparent 55%), radial-gradient(circle at 70% 60%, rgba(45, 212, 191, 0.22), transparent 55%)",
        }}
      />
      <div className="liquid-glass relative z-10 w-full max-w-md rounded-3xl p-6 space-y-5">
        <div>
          <Link to="/">
            <SyncWaveLogo size="md" />
          </Link>
          <h1 className="mt-4 font-mono-head text-xl font-semibold text-[#F4F3EF] text-balance">
            {mode === "sign-in" ? "Sign in to sync across devices" : "Create your SyncWave account"}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#9B9DA6] text-pretty">
            Authenticate via Supabase to synchronize revisions, context snapshots, and collaborator invites across laptop, tablet, and mobile sessions.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#272932] bg-[#18191F] px-3.5 py-2.5 text-[11px] text-[#9B9DA6]">
          <Laptop className="h-4 w-4 shrink-0 text-[#F4F3EF]" aria-hidden="true" />
          <span className="flex-1">Each browser session maintains its own Context stream and converges on your shared PostgreSQL workspace.</span>
          <Smartphone className="h-4 w-4 shrink-0 text-[#30A46C]" aria-hidden="true" />
        </div>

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

        {!isSupabaseConfigured && (
          <div className="rounded-lg border border-[#E59A2B]/35 bg-[#E59A2B]/10 p-3 text-xs text-[#F5C065]">
            <code className="font-code">VITE_SUPABASE_URL</code> is not configured in <code className="font-code">.env</code>.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs">
            <span className="mb-1 block text-[#9B9DA6]">Work or personal email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="w-full rounded-lg border border-[#272932] bg-[#18191F] px-3 py-2 text-base sm:text-sm text-[#F4F3EF] placeholder:text-[#676973] focus:border-[#E85D3F] focus:outline-none"
            />
          </label>

          {authMethod === "password" && (
            <label className="block text-xs">
              <span className="mb-1 block text-[#9B9DA6]">Password</span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-[#272932] bg-[#18191F] px-3 py-2 text-base sm:text-sm text-[#F4F3EF] placeholder:text-[#676973] focus:border-[#E85D3F] focus:outline-none"
              />
            </label>
          )}

          {error && (
            <div className="rounded bg-[#E5484D]/15 px-3 py-2 text-xs text-[#F58A8E] space-y-1">
              <p>{error}</p>
              {/rate limit|not confirmed/i.test(error) && (
                <p className="text-[11px] text-[#9B9DA6]">
                  Supabase project setting note: disabling email confirmation under Authentication → Providers → Email removes built-in SMTP rate limits for testing.
                </p>
              )}
            </div>
          )}

          {info && (
            <p className="rounded bg-[#30A46C]/15 px-3 py-2 text-xs text-[#6CD4A0]">
              {info}
            </p>
          )}

          <TactileButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={busy || !isSupabaseConfigured}
            className="w-full"
          >
            {authMethod === "magic" && <Mail className="h-4 w-4" aria-hidden="true" />}
            {busy
              ? "Authenticating…"
              : authMethod === "magic"
              ? "Send Magic Sign-In Link"
              : mode === "sign-in"
              ? "Sign in & Sync Cloud"
              : "Create Account & Connect"}
          </TactileButton>
        </form>

        <div className="flex items-center justify-between border-t border-[#272932] pt-3 text-xs text-[#9B9DA6]">
          {mode === "sign-in" ? (
            <Link to="/signup" className="hover:text-[#F4F3EF] underline">
              Need an account? Sign up
            </Link>
          ) : (
            <Link to="/login" className="hover:text-[#F4F3EF] underline">
              Already have an account? Sign in
            </Link>
          )}
          <Link to="/app" className="hover:text-[#F4F3EF]">
            Workspaces →
          </Link>
        </div>
      </div>
    </div>
  );
}
