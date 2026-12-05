import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";

const NAV_ITEMS = [
  { label: "Product", to: "/product" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Features", to: "/features" },
  { label: "Security", to: "/security" },
  { label: "FAQ", to: "/faq" },
];

interface PublicLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function HeroBackdrop({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      <img
        src="/images/syncwave-bg.jpg"
        alt=""
        className={`h-full w-full object-cover object-right ${subtle ? "opacity-40" : "opacity-65"}`}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, #090A0C 0%, rgba(9,10,12,0.88) 42%, rgba(9,10,12,0.38) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(9,10,12,0.35) 0%, transparent 25%, transparent 75%, #090A0C 100%)",
        }}
      />
    </div>
  );
}

export function PublicLayout({ title, description, children }: PublicLayoutProps) {
  const { pathname, hash } = useLocation();
  const user = useSyncWaveStore((s) => s.user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
  }, [title, description]);

  useEffect(() => {
    setMobileMenuOpen(false);
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (mobileMenuOpen && headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F2F3F5]">
      <header
        ref={headerRef}
        className="sticky top-0 z-40 h-[72px] border-b border-[rgba(191,198,209,0.16)] bg-[#090A0C]/95 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center focus-visible:outline-none">
            <SyncWaveLogo size="md" showWordmark />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative py-1 text-sm font-medium transition-colors ${
                    isActive ? "text-[#F2F3F5]" : "text-[#A4ABB5] hover:text-[#F2F3F5]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId={shouldReduceMotion ? undefined : "public-nav-underline"}
                      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#C65A35]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            {user ? (
              <Link
                to="/app/settings"
                className="text-sm font-medium text-[#A4ABB5] transition-colors hover:text-[#F2F3F5] max-w-[180px] truncate"
              >
                {user.email ?? "Account"}
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm font-medium text-[#A4ABB5] transition-colors hover:text-[#F2F3F5]"
              >
                Sign In
              </Link>
            )}
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C65A35] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Launch App
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(191,198,209,0.16)] bg-[rgba(191,198,209,0.055)] text-[#F2F3F5] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="glass-popover border-t border-[rgba(191,198,209,0.16)] px-4 py-4 lg:hidden"
            >
              <nav className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      pathname === item.to
                        ? "bg-[rgba(191,198,209,0.08)] text-[#F2F3F5]"
                        : "text-[#A4ABB5] hover:bg-[rgba(191,198,209,0.06)] hover:text-[#F2F3F5]"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="mt-2 flex flex-col gap-2.5 border-t border-[rgba(191,198,209,0.16)] pt-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 text-center text-sm font-medium text-[#A4ABB5] hover:text-[#F2F3F5]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/app"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C65A35] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Launch App
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>{children}</main>

      <footer className="border-t border-[rgba(191,198,209,0.16)] bg-[#090A0C] px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <SyncWaveLogo size="lg" showWordmark />
              <p className="mt-3 text-sm font-medium text-[#F2F3F5]">
                Your work. Always in sync.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#A4ABB5]">
                The cross-device workflow continuity engine. Preserve your progress, recover your
                context and continue working across devices without starting over.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2F3F5]">
                Product
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#A4ABB5]">
                <li>
                  <Link
                    to="/product"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Overview
                  </Link>
                </li>
                <li>
                  <Link
                    to="/features"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    to="/how-it-works"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link
                    to="/#demo"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Recovery Demo
                  </Link>
                </li>
                <li>
                  <Link
                    to="/app"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Launch App
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2F3F5]">
                Resources
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#A4ABB5]">
                <li>
                  <Link
                    to="/how-it-works"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Getting Started
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com/adityaagawade-glitch/SyncWave"
                    target="_blank"
                    rel="noreferrer"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <Link
                    to={`/app/w/${DEMO_WORKSPACE_ID}/recovery`}
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Recovery Centre
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2F3F5]">
                Company &amp; Legal
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#A4ABB5]">
                <li>
                  <Link
                    to="/about"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    About SyncWave
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about#vision"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Our Vision
                  </Link>
                </li>
                <li>
                  <Link
                    to="/security"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    Security
                  </Link>
                </li>
                <li>
                  <Link
                    to="/faq"
                    className="underline-offset-4 transition-colors hover:text-[#C65A35] hover:underline"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[rgba(191,198,209,0.14)] pt-6 text-xs text-[#777F8B] sm:flex-row sm:items-center">
            <p>© 2026 SyncWave. All rights reserved.</p>
            <p>Capture the context. Preserve the progress. Resume anywhere.</p>
            <p className="font-medium text-[#A4ABB5]">Your work. Always in sync.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
