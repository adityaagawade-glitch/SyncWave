import { Laptop, Smartphone } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TactileButton } from "@/components/ui/TactileButton";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";

interface AuthPageProps {
  mode: "sign-in" | "sign-up";
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const { signIn, signUp } = useSyncWaveStore();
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
      const res =
        mode === "sign-in"
          ? await signIn(email, password)
          : await signUp(email, password);
      if (res.error) {
        setError(res.error);
      } else if (mode === "sign-up") {
        // Attempt immediate sign-in in case confirmation is disabled on the Supabase project
        const directSignIn = await signIn(email, password);
        if (!directSignIn.error) {
          navigate("/app");
        } else {
          setInfo("Account created. Verify your inbox if confirmation is enabled, then sign in.");
        }
      } else {
        navigate("/app");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1120] p-4">
      <div className="w-full max-w-md rounded-xl border border-[#2A3752] bg-[#161F33] p-6 shadow-xl">
        <Link to="/" className="font-mono-head text-sm font-bold text-blue-400">
          SyncWave
        </Link>
        <h1 className="mt-2 font-mono-head text-xl font-semibold text-white text-balance">
          {mode === "sign-in" ? "Sign in across your devices" : "Create your SyncWave account"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8] text-pretty">
          Use the same account on Laptop A and Phone or Tablet B so SyncWave syncs committed document revisions and per-device operational context through Supabase.
        </p>

        <div className="mt-4 flex items-center gap-3 rounded-lg border border-[#2A3752] bg-[#0F172A] px-3 py-2 text-[11px] text-[#CBD5E1]">
          <Laptop className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
          <span className="flex-1">Each signed-in browser registers its own Context stream and converges on your shared cloud workspace.</span>
          <Smartphone className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
        </div>

        {!isSupabaseConfigured && (
          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <code>VITE_SUPABASE_URL</code> is not set in <code>.env</code>. You can still run full local-first IndexedDB persistence and recovery in{" "}
            <Link to="/app" className="underline font-medium">
              Workspace Home
            </Link>
            .
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="block text-xs">
            <span className="mb-1 block text-[#94A3B8]">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 text-base sm:text-sm text-white placeholder:text-[#64748B] focus:border-blue-400 focus:outline-none"
            />
          </label>
          <label className="block text-xs">
            <span className="mb-1 block text-[#94A3B8]">Password</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-lg border border-[#334155] bg-[#0F172A] px-3 py-2 text-base sm:text-sm text-white placeholder:text-[#64748B] focus:border-blue-400 focus:outline-none"
            />
          </label>

          {error && (
            <p className="rounded bg-red-500/15 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}
          {info && (
            <p className="rounded bg-emerald-500/15 px-3 py-2 text-xs text-emerald-300">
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
            {busy ? "Connecting…" : mode === "sign-in" ? "Sign in & Connect Cloud" : "Create Account & Connect"}
          </TactileButton>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-[#94A3B8]">
          {mode === "sign-in" ? (
            <Link to="/auth/sign-up" className="hover:text-white underline">
              Need an account? Sign up
            </Link>
          ) : (
            <Link to="/auth/sign-in" className="hover:text-white underline">
              Already have an account? Sign in
            </Link>
          )}
          <Link to="/app" className="hover:text-white">
            Continue local demo →
          </Link>
        </div>
      </div>
    </div>
  );
}
