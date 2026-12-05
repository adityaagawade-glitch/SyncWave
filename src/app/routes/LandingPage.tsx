import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Database,
  GitMerge,
  History,
  Laptop,
  Layers,
  Lock,
  Menu,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Tablet,
  WifiOff,
  X,
} from "lucide-react";
import { SyncWaveLogo } from "../../components/ui/SyncWaveLogo";
import { DEMO_WORKSPACE_ID } from "../../engine/workspace-adapter/seed-data";

const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "Security", href: "#security" },
  { label: "FAQ", href: "#faq" },
];

const CAPABILITY_STRIP = [
  { icon: Database, label: "LOCAL-FIRST PERSISTENCE" },
  { icon: Laptop, label: "CROSS-DEVICE RECOVERY" },
  { icon: Layers, label: "WORKFLOW CONTEXT" },
  { icon: RefreshCw, label: "CONTROLLED SYNCHRONIZATION" },
];

const PROBLEM_CARDS = [
  {
    num: "01",
    title: "INTERRUPTED SESSIONS",
    body: "A browser crash, unexpected shutdown or lost connection shouldn't force you to reconstruct your progress manually.",
  },
  {
    num: "02",
    title: "SWITCHING DEVICES",
    body: "Moving from a laptop to a tablet shouldn't mean reopening everything and rebuilding your workspace.",
  },
  {
    num: "03",
    title: "LOST WORKING CONTEXT",
    body: "Saved files rarely preserve selected components, temporary calculations, unfinished drafts and workflow progress.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    label: "CAPTURE",
    title: "Context captured as you work",
    body: "Preserve workspace, route, selected component, drafts, calculations and workflow stage locally in IndexedDB.",
  },
  {
    num: "02",
    label: "SYNCHRONIZE",
    title: "Local-first, cloud-aligned",
    body: "Changes are saved locally first and synchronized with the cloud when connectivity is available. Pending operations remain preserved until synchronization succeeds.",
  },
  {
    num: "03",
    label: "RESTORE",
    title: "Resume on any device",
    body: "Return on another device and reconstruct your previous working session, workflow stage and relevant interface context.",
  },
];

const FEATURES = [
  {
    num: "01",
    icon: Layers,
    title: "CONTEXT AWARENESS",
    body: "Preserve the state behind your workspace, not just its saved content.",
  },
  {
    num: "02",
    icon: Laptop,
    title: "CROSS-DEVICE RECOVERY",
    body: "Continue unfinished workflows across independently authenticated devices.",
  },
  {
    num: "03",
    icon: WifiOff,
    title: "OFFLINE CONTINUITY",
    body: "Preserve local changes when connectivity disappears and synchronize when it returns.",
  },
  {
    num: "04",
    icon: Activity,
    title: "INTELLIGENT RESTORATION",
    body: "Reconstruct the active stage, selected components, drafts and relevant interface state.",
  },
  {
    num: "05",
    icon: History,
    title: "REVISION HISTORY",
    body: "Keep track of committed workspace changes and provide recovery points.",
  },
  {
    num: "06",
    icon: GitMerge,
    title: "CONFLICT RESOLUTION",
    body: "Identify competing changes and preserve alternatives instead of silently overwriting work.",
  },
];

const TIMELINE_STEPS = [
  { step: "1", title: "Start editing on Laptop", kind: "local" as const },
  { step: "2", title: "Lose internet connectivity", kind: "local" as const },
  { step: "3", title: "Continue making changes locally", kind: "local" as const },
  { step: "4", title: "Restart browser or experience interruption", kind: "local" as const },
  { step: "5", title: "Recover local work from IndexedDB", kind: "local" as const },
  { step: "6", title: "Reconnect and synchronize outbox", kind: "cloud" as const },
  { step: "7", title: "Open another authenticated device", kind: "cloud" as const },
  { step: "8", title: "Reconstruct latest synchronized workflow", kind: "cloud" as const },
];

const SECURITY_CARDS = [
  {
    icon: Lock,
    title: "ACCOUNT-BASED ACCESS",
    body: "Working sessions are associated with authenticated identities.",
  },
  {
    icon: ShieldCheck,
    title: "WORKSPACE PERMISSIONS",
    body: "Differentiate owners, editors and viewers.",
  },
  {
    icon: SlidersHorizontal,
    title: "CONTROLLED SYNCHRONIZATION",
    body: "Preserve local changes and synchronize through authorized operations.",
  },
];

const FAQS = [
  {
    q: "What is SyncWave?",
    a: "SyncWave is a cross-device workflow continuity platform designed to preserve working context and help reconstruct unfinished sessions.",
  },
  {
    q: "How is SyncWave different from autosave?",
    a: "Autosave preserves document changes. SyncWave also aims to preserve the working context behind the document, including workflow stage, selections and unfinished tasks.",
  },
  {
    q: "Does SyncWave work offline?",
    a: "SyncWave preserves supported changes locally while offline and queues them for synchronization when connectivity returns.",
  },
  {
    q: "Can I switch between laptop and tablet?",
    a: "Yes. Independently authenticated devices can retrieve the latest synchronized workspace and restore its supported working context.",
  },
  {
    q: "What happens when two devices edit the same workspace?",
    a: "SyncWave detects conflicting revisions and preserves competing changes for resolution instead of silently overwriting them.",
  },
  {
    q: "Does SyncWave transfer my login session between devices?",
    a: "No. Each device independently authenticates with the user's account.",
  },
];

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>("#product");
  const [bannerRestored, setBannerRestored] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const headerRef = useRef<HTMLElement>(null);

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
      {/* Public Website Sticky Navbar — 72px */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 h-[72px] border-b border-[rgba(191,198,209,0.16)] bg-[#090A0C]/90 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-4 sm:px-6">
          <a href="#" className="flex items-center focus-visible:outline-none">
            <SyncWaveLogo size="md" showWordmark />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setActiveNav(item.href)}
                  className={`relative py-1 text-sm font-medium transition-colors ${
                    isActive ? "text-[#F2F3F5]" : "text-[#A4ABB5] hover:text-[#F2F3F5]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#C65A35]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <Link
              to="/login"
              className="text-sm font-medium text-[#A4ABB5] transition-colors hover:text-[#F2F3F5]"
            >
              Sign In
            </Link>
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

        {/* Responsive Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="glass-popover border-t border-[rgba(191,198,209,0.16)] px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setActiveNav(item.href);
                    setMobileMenuOpen(false);
                  }}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#A4ABB5] hover:bg-[rgba(191,198,209,0.06)] hover:text-[#F2F3F5]"
                >
                  {item.label}
                </a>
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
          </div>
        )}
      </header>

      <main>
        {/* Two-Column Hero Section (45% / 55%) */}
        <section className="px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:pb-24 lg:pt-20">
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[0.88fr_1.12fr]">
            {/* LEFT: 45% Content */}
            <div>
              <p className="silver-glass-pill mb-5 inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
                CROSS-DEVICE WORKFLOW CONTINUITY
              </p>

              <h1 className="max-w-xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl sm:leading-[1.08]">
                Your work shouldn&apos;t restart when your device does.
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#A4ABB5]">
                SyncWave remembers where you were, what you were doing and what was unfinished — so
                you can continue your workflow across devices without starting over.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/app"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47] sm:w-auto"
                >
                  Launch SyncWave
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#how-it-works"
                  className="silver-glass inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)] sm:w-auto"
                >
                  Explore how it works
                  <ArrowDown className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-5 text-xs font-medium text-[#777F8B]">
                Capture your progress. Preserve your context. Resume anywhere.
              </p>
            </div>

            {/* RIGHT: 55% Connected Laptop & Tablet Preview */}
            <div className="silver-glass-elevated rounded-2xl p-5 sm:p-6">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Laptop Card */}
                <div className="silver-glass rounded-xl p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-[rgba(191,198,209,0.14)] pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F3F5]">
                      <Laptop className="h-3.5 w-3.5 text-[#A4ABB5]" aria-hidden="true" />
                      Laptop Editor
                    </span>
                    <span className="rounded bg-[#C65A35]/20 px-2 py-0.5 text-[10px] font-semibold text-[#C65A35]">
                      Data stage
                    </span>
                  </div>
                  <p className="text-[11px] text-[#777F8B]">Workspace</p>
                  <p className="text-sm font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>

                  <div className="mt-3 rounded-lg border border-[#C65A35]/45 bg-[#090A0C] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#A4ABB5]">Selected widget</span>
                      <span className="font-medium text-[#C65A35]">Revenue by Region</span>
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-[#F2F3F5]">
                      =SUM(EMEA_Q4, APAC_Q4) * 1.12
                    </p>
                    <p className="mt-1 text-[10px] text-[#777F8B]">
                      Unsaved formula · Workspace editor
                    </p>
                  </div>
                </div>

                {/* Tablet Card */}
                <div className="silver-glass rounded-xl p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-[rgba(191,198,209,0.14)] pb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F3F5]">
                      <Tablet className="h-3.5 w-3.5 text-[#A4ABB5]" aria-hidden="true" />
                      Tablet Session
                    </span>
                    <span className="rounded bg-[#B8F34A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#B8F34A]">
                      Data stage
                    </span>
                  </div>
                  <p className="text-[11px] text-[#777F8B]">Same Dashboard</p>
                  <p className="text-sm font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>

                  <div className="mt-3 rounded-lg border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#A4ABB5]">Restored component</span>
                      <span className="font-medium text-[#F2F3F5]">Revenue by Region</span>
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-[#F2F3F5]">
                      =SUM(EMEA_Q4, APAC_Q4) * 1.12
                    </p>
                    <p className="mt-1 text-[10px] text-[#B8F34A]">
                      Recovered formula · Restored progress
                    </p>
                  </div>
                </div>
              </div>

              {/* Burnt Orange & Silver connection bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-1.5 w-10 rounded-full bg-gradient-to-r from-[#BFC6D1] to-[#C65A35]" />
                  <span className="text-xs text-[#A4ABB5]">Context &amp; draft synchronized</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8F34A]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Workspace successfully restored
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Trust / Capability Strip */}
        <section className="border-y border-[rgba(191,198,209,0.14)] bg-[#090A0C] px-4 py-5 sm:px-6">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-4 md:grid-cols-4 md:divide-x md:divide-[rgba(191,198,209,0.16)]">
            {CAPABILITY_STRIP.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-center gap-2.5 px-3 py-1 text-center"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#A4ABB5]" aria-hidden="true" />
                  <span className="text-[11px] font-semibold tracking-[0.12em] text-[#A4ABB5]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                THE PROBLEM
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                Your work is more than the files you save.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
                Modern applications remember documents, but often forget the context behind them.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {PROBLEM_CARDS.map((card) => (
                <div key={card.num} className="silver-glass rounded-2xl p-6">
                  <span className="font-mono text-xs font-semibold text-[#C65A35]">
                    {card.num}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold tracking-wider text-[#F2F3F5]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{card.body}</p>
                </div>
              ))}
            </div>

            <p className="mt-8 text-sm font-medium text-[#A4ABB5]">
              Your progress deserves better than starting over.
            </p>
          </div>
        </section>

        {/* Product Showcase */}
        <section
          id="product"
          className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
        >
          <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                MEET SYNCWAVE
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                Not just saved work. Reconstructed work.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
                SyncWave captures the operational context behind your workspace and helps
                reconstruct your unfinished workflow when you return.
              </p>
              <div className="mt-7">
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
                >
                  Explore the Workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="silver-glass-elevated rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(191,198,209,0.16)] pb-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A4ABB5]">
                    Recovery Notification
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F2F3F5]">
                    You were editing &ldquo;Q4 Revenue Overview&rdquo; on Laptop Browser
                  </p>
                </div>
                <span className="rounded-full bg-[#EAB45B]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#EAB45B]">
                  {bannerRestored ? "Session restored" : "1 pending sync"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#777F8B]">Device</p>
                  <p className="mt-1 text-xs font-semibold text-[#F2F3F5]">Laptop Browser</p>
                </div>
                <div className="rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#777F8B]">
                    Workflow Stage
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#F2F3F5]">Data</p>
                </div>
                <div className="col-span-2 rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 sm:col-span-1">
                  <p className="text-[10px] uppercase tracking-wider text-[#777F8B]">
                    Selected Widget
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#F2F3F5]">New Bar Breakdown</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#777F8B]">
                    Formula Scratchpad
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#F2F3F5]">
                    =SUM(EMEA_Q4, APAC_Q4) * 1.12
                  </p>
                </div>
                <div className="rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#777F8B]">
                    Canvas Position
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#A4ABB5]">
                    scrollY: 240px · zoom: 100%
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setBannerRestored(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#C65A35] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D46B47]"
                >
                  {bannerRestored ? "Restored to Data Stage" : "Continue where I left off"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <Link
                  to={`/app/w/${DEMO_WORKSPACE_ID}/recovery`}
                  className="text-xs font-medium text-[#A4ABB5] hover:text-[#F2F3F5]"
                >
                  Open Recovery Centre →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                SIMPLE BY DESIGN
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                Three steps. One continuous workflow.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div key={item.num} className="silver-glass rounded-2xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#C65A35]">
                      {item.num} — {item.label}
                    </span>
                    <span className="h-px w-10 bg-[rgba(191,198,209,0.24)]" />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#F2F3F5]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section (6 Cards) */}
        <section
          id="features"
          className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                BUILT AROUND YOUR WORKFLOW
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                Everything you need to pick up where you left off.
              </h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.num} className="silver-glass rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#C65A35]">
                        {feat.num}
                      </span>
                      <Icon className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold tracking-wider text-[#F2F3F5]">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A4ABB5]">{feat.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Real Product Demonstration (8-Step Timeline) */}
        <section
          id="demo"
          className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                SEE IT IN ACTION
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                One workspace. Different devices. No lost momentum.
              </h2>
            </div>

            <div className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {TIMELINE_STEPS.map((item) => (
                <div key={item.step} className="silver-glass rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#C65A35]">
                      Step {item.step}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        item.kind === "local"
                          ? "bg-[#EAB45B]/15 text-[#EAB45B]"
                          : "bg-[#B8F34A]/15 text-[#B8F34A]"
                      }`}
                    >
                      {item.kind === "local" ? "Local recovery" : "Cloud sync"}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-[#F2F3F5]">{item.title}</p>
                </div>
              ))}
            </div>

            <div className="silver-glass-elevated mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#B8F34A]"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-[#F2F3F5]">
                  Back to your Data stage. Your selected widget and unfinished formula are ready.
                </p>
              </div>
              <Link
                to="/app"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#C65A35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
              >
                Experience SyncWave
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Security Section */}
        <section
          id="security"
          className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-[1240px]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C65A35]">
                YOUR WORK, YOUR CONTROL
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                Your workspace belongs to you.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
                SyncWave is designed around authenticated workspaces, controlled access and
                independent device sessions.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {SECURITY_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="silver-glass rounded-2xl p-6">
                    <Icon className="h-5 w-5 text-[#A4ABB5]" aria-hidden="true" />
                    <h3 className="mt-4 text-sm font-semibold tracking-wider text-[#F2F3F5]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A4ABB5]">{card.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section
          id="faq"
          className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Frequently asked questions.
            </h2>

            <div className="mt-10 space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="silver-glass rounded-2xl">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-sm font-semibold text-[#F2F3F5]">{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#A4ABB5] transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#C65A35]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[rgba(191,198,209,0.12)] px-5 py-4 text-sm leading-relaxed text-[#A4ABB5]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <div className="silver-glass-elevated relative overflow-hidden rounded-2xl p-8 text-center sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C65A35] to-transparent"
              />
              <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
                Your next session starts where your last one ended.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A4ABB5] sm:text-base">
                Stop rebuilding interrupted workflows. Start working continuously with SyncWave.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
                >
                  Launch SyncWave
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#product"
                  className="silver-glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
                >
                  Explore the Product
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 4-Column Professional SaaS Footer */}
      <footer
        id="about"
        className="border-t border-[rgba(191,198,209,0.16)] bg-[#090A0C] px-4 py-14 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <SyncWaveLogo size="lg" showWordmark />
              <p className="mt-3 text-sm font-medium text-[#F2F3F5]">
                Your work. Always in sync.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#A4ABB5]">
                The cross-device workflow continuity engine designed to preserve your progress and
                reconstruct your working context.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2F3F5]">
                Product
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#A4ABB5]">
                <li>
                  <a href="#product" className="transition-colors hover:text-[#C65A35]">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#features" className="transition-colors hover:text-[#C65A35]">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="transition-colors hover:text-[#C65A35]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#demo" className="transition-colors hover:text-[#C65A35]">
                    Recovery Demo
                  </a>
                </li>
                <li>
                  <Link to="/app" className="transition-colors hover:text-[#C65A35]">
                    Launch Application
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
                  <a href="#how-it-works" className="transition-colors hover:text-[#C65A35]">
                    Getting Started
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/adityaagawade-glitch/SyncWave"
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-[#C65A35]"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <Link
                    to={`/app/w/${DEMO_WORKSPACE_ID}/recovery`}
                    className="transition-colors hover:text-[#C65A35]"
                  >
                    Recovery Centre
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F2F3F5]">
                Information
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#A4ABB5]">
                <li>
                  <a href="#about" className="transition-colors hover:text-[#C65A35]">
                    About SyncWave
                  </a>
                </li>
                <li>
                  <a href="#security" className="transition-colors hover:text-[#C65A35]">
                    Security
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-[#C65A35]">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[rgba(191,198,209,0.14)] pt-6 text-xs text-[#777F8B] sm:flex-row sm:items-center">
            <p>© 2026 SyncWave. Built for uninterrupted workflows. Your work. Always in sync.</p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/adityaagawade-glitch/SyncWave"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#C65A35]"
              >
                GitHub
              </a>
              <Link to="/app" className="transition-colors hover:text-[#C65A35]">
                Workspace App
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
