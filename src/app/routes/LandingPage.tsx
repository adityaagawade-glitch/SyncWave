import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Database,
  GitMerge,
  History,
  Laptop,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Tablet,
  Wifi,
  WifiOff,
} from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";

const CAPABILITY_STRIP = [
  { icon: Database, label: "Local-First Persistence" },
  { icon: Laptop, label: "Cross-Device Continuity" },
  { icon: Layers, label: "Workflow Context" },
  { icon: RefreshCw, label: "Controlled Synchronization" },
];

const PROBLEM_CARDS = [
  {
    title: "Interrupted Sessions",
    body: "Unexpected shutdowns, browser crashes and connectivity problems can interrupt hours of focused work.",
  },
  {
    title: "Switching Devices",
    body: "Moving between a laptop, desktop or tablet can mean reopening everything and rebuilding your working environment.",
  },
  {
    title: "Forgotten Context",
    body: "Your document might survive, but your selected components, temporary calculations, unfinished drafts and workflow stage may not.",
  },
];

const SOLUTION_PILLARS = [
  {
    title: "Remember",
    body: "Preserve supported workspace context, selections, drafts and progress.",
  },
  {
    title: "Connect",
    body: "Keep local changes safe and synchronize through authenticated cloud operations.",
  },
  {
    title: "Resume",
    body: "Reconstruct your previous working session on another device.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Capture",
    body: "Capture the meaningful details of your working session, including workspace information, selected components and unfinished changes.",
  },
  {
    step: "2",
    title: "Synchronize",
    body: "Save locally first. Synchronize with the cloud when connectivity is available, while preserving pending changes.",
  },
  {
    step: "3",
    title: "Restore",
    body: "Return to your workspace on another device and reconstruct the supported working context.",
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Context Awareness",
    body: "Remember the state behind your workspace, not just its saved content.",
    to: `/app/w/${DEMO_WORKSPACE_ID}`,
  },
  {
    icon: Laptop,
    title: "Cross-Device Recovery",
    body: "Continue your unfinished workflows across independently authenticated devices.",
    to: "/app/devices",
  },
  {
    icon: WifiOff,
    title: "Offline Continuity",
    body: "Preserve supported changes locally and synchronize when connectivity returns.",
    to: "/app",
  },
  {
    icon: Activity,
    title: "Intelligent Restoration",
    body: "Reconstruct workflow stages, selected components and relevant interface state.",
    to: `/app/w/${DEMO_WORKSPACE_ID}/recovery`,
  },
  {
    icon: History,
    title: "Revision History",
    body: "Keep track of committed workspace changes and recovery points.",
    to: `/app/w/${DEMO_WORKSPACE_ID}/recovery`,
  },
  {
    icon: GitMerge,
    title: "Conflict Resolution",
    body: "Identify competing changes and preserve alternatives instead of silently overwriting work.",
    to: `/app/w/${DEMO_WORKSPACE_ID}/conflicts`,
  },
];

const DEMO_STEPS = [
  {
    step: "1",
    label: "Begin editing a dashboard",
    kind: "local" as const,
    detail: "Active stage (Data), widget selection (Revenue by Region), and canvas zoom (100%) are captured as you edit.",
  },
  {
    step: "2",
    label: "Save working changes locally",
    kind: "local" as const,
    detail: "Every draft formula and widget change writes immediately to browser IndexedDB before network calls.",
  },
  {
    step: "3",
    label: "Experience a connection interruption",
    kind: "local" as const,
    detail: "Offline detection pauses cloud push and queues pending operations safely in the local outbox.",
  },
  {
    step: "4",
    label: "Reopen the workspace",
    kind: "local" as const,
    detail: "Even after a browser restart offline, the Recovery Banner reconstructs your unfinished draft and selection.",
  },
  {
    step: "5",
    label: "Synchronize pending changes when online",
    kind: "cloud" as const,
    detail: "Reconnect triggers automatic outbox draining to Supabase with revision conflict checks.",
  },
  {
    step: "6",
    label: "Resume from another authenticated device",
    kind: "cloud" as const,
    detail: "Open SyncWave on tablet or desktop to pull the synchronized checkpoint and pick up mid-workflow.",
  },
];

const FAQ_PREVIEW = [
  {
    q: "What is workflow continuity?",
    a: "Workflow continuity preserves not only saved document content, but also the active workflow stage, selected components, drafts, and interface state so you can pick up where you left off.",
  },
  {
    q: "How is SyncWave different from autosave?",
    a: "Autosave generally focuses on document content. SyncWave preserves the broader working context behind the document, including workflow stage, selections and unfinished drafts.",
  },
  {
    q: "Can I switch between devices?",
    a: "Yes. Independently authenticated devices can retrieve the latest synchronized workspace and restore its supported working context.",
  },
  {
    q: "What happens when I lose internet connectivity?",
    a: "Supported local changes are saved in IndexedDB and queued in a local outbox until connectivity returns.",
  },
];

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewDevice, setPreviewDevice] = useState<"laptop" | "tablet">("tablet");
  const [simStage, setSimStage] = useState<"Data" | "Layout" | "Publish">("Data");
  const [simFormula, setSimFormula] = useState("=SUM(EMEA_Q4, APAC_Q4) * 1.12");
  const [simOffline, setSimOffline] = useState(false);
  const [activeDemoStep, setActiveDemoStep] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const currentDemo = DEMO_STEPS[activeDemoStep] ?? DEMO_STEPS[0];

  return (
    <PublicLayout
      title="SyncWave — Your Work, Always in Sync"
      description="Preserve your working context, recover unfinished workflows and continue across devices with SyncWave, the cross-device workflow continuity engine."
    >
      {/* HERO with Product Continuity Topology Background */}
      <section className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:pb-24 lg:pt-20">
        {/* Product Background: Workspace Canvas Grid + Cross-Device Sync Arcs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none overflow-hidden"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(191,198,209,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(191,198,209,0.045) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage:
                "radial-gradient(ellipse 75% 70% at 62% 45%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 70% at 62% 45%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) 78%)",
            }}
          />
          <svg
            viewBox="0 0 1240 520"
            fill="none"
            className="absolute left-1/2 top-1/2 h-full w-[1240px] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-55"
          >
            <path
              d="M40 310 C 310 230, 520 390, 820 230 C 980 145, 1100 180, 1210 155"
              stroke="rgba(191,198,209,0.12)"
              strokeWidth="1.25"
              strokeDasharray="6 6"
            />
            <path
              d="M90 365 C 340 285, 560 415, 860 275 C 1010 205, 1110 235, 1210 215"
              stroke="rgba(198,90,53,0.18)"
              strokeWidth="1.25"
            />
            <circle cx="520" cy="312" r="3" fill="rgba(198,90,53,0.45)" />
            <circle cx="860" cy="275" r="3.5" fill="rgba(184,243,74,0.45)" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto grid max-w-[1240px] items-center gap-12 lg:grid-cols-[0.88fr_1.12fr]">
          <div>
            <h1 className="max-w-xl text-4xl font-bold tracking-[-0.03em] text-[#F2F3F5] sm:text-5xl sm:leading-[1.06]">
              Your work shouldn&apos;t restart when your device does.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#A4ABB5]">
              Every unfinished workflow represents time, effort and context. SyncWave remembers
              where you were, what you were doing and what remained unfinished so you can resume
              on any device without starting over.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/app"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47] sm:w-auto"
              >
                Launch SyncWave
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/how-it-works"
                className="silver-glass inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)] sm:w-auto"
              >
                Discover How It Works
              </Link>
            </div>

            <p className="mt-5 text-xs font-medium text-[#777F8B]">
              Capture your progress. Preserve your context. Resume anywhere.
            </p>
          </div>

          {/* Interactive Connected Device Bench (flat glass surface, no nested card-in-card borders) */}
          <div className="silver-glass-elevated rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(191,198,209,0.14)] pb-4">
              <div>
                <p className="text-xs text-[#777F8B]">Active Workspace Handoff</p>
                <p className="text-base font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-1">
                {(
                  [
                    { id: "laptop", label: "Laptop Origin", Icon: Laptop },
                    { id: "tablet", label: "Tablet Restored", Icon: Tablet },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = previewDevice === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPreviewDevice(id)}
                      className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        active ? "text-white" : "text-[#A4ABB5] hover:text-[#F2F3F5]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={shouldReduceMotion ? undefined : "hero-device-pill"}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-[#C65A35]"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Sync Stages + Network Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5" role="group" aria-label="Simulator workflow stage">
                {(["Data", "Layout", "Publish"] as const).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setSimStage(stage)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      simStage === stage
                        ? "border-[#C65A35]/60 bg-[#C65A35]/15 text-[#F2F3F5]"
                        : "border-[rgba(191,198,209,0.14)] bg-[#090A0C] text-[#A4ABB5] hover:text-[#F2F3F5]"
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setSimOffline((v) => !v)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  simOffline
                    ? "border-[#EAB45B]/50 bg-[#EAB45B]/15 text-[#EAB45B]"
                    : "border-[#B8F34A]/40 bg-[#B8F34A]/12 text-[#B8F34A]"
                }`}
              >
                {simOffline ? (
                  <>
                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Offline (Click to Reconnect)
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                    Online (Simulate Drop)
                  </>
                )}
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${previewDevice}-${simOffline}`}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#090A0C] p-3.5">
                    <p className="text-xs text-[#777F8B]">Workflow Stage</p>
                    <p className="mt-1 text-sm font-semibold text-[#F2F3F5]">
                      {simStage} {previewDevice === "laptop" ? "Editing" : "Restored"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#090A0C] p-3.5">
                    <p className="text-xs text-[#777F8B]">Selected Component</p>
                    <p className="mt-1 text-sm font-semibold text-[#F2F3F5]">Revenue by Region</p>
                  </div>
                  <div className="rounded-xl bg-[#090A0C] p-3.5">
                    <p className="text-xs text-[#777F8B]">Sync Queue</p>
                    <p
                      className={`mt-1 text-sm font-semibold ${
                        simOffline ? "text-[#EAB45B]" : "text-[#B8F34A]"
                      }`}
                    >
                      {simOffline ? "1 Queued Locally" : "Cloud Synced"}
                    </p>
                  </div>
                </div>

                <label className="block rounded-xl bg-[#090A0C] p-4">
                  <div className="flex items-center justify-between text-xs text-[#A4ABB5]">
                    <span>Editable Formula Draft (Preserved Across Devices)</span>
                    <span className="font-mono text-[#777F8B]">zoom: 100%</span>
                  </div>
                  <input
                    type="text"
                    aria-label="Live formula draft"
                    value={simFormula}
                    onChange={(e) => setSimFormula(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-[rgba(191,198,209,0.16)] bg-[rgba(191,198,209,0.04)] px-3 py-1.5 font-mono text-sm text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
                  />
                </label>
              </motion.div>
            </AnimatePresence>

            {/* Composite-only sync travel indicator */}
            <div className="relative h-1 w-full overflow-hidden rounded-full bg-[rgba(191,198,209,0.12)]">
              {!simOffline && (
                <div
                  aria-hidden="true"
                  className="animate-sync-travel h-full w-1/3 rounded-full bg-gradient-to-r from-[#C65A35] via-[#B8F34A] to-transparent"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span
                className={`inline-flex items-center gap-2 text-xs font-medium ${
                  simOffline ? "text-[#EAB45B]" : "text-[#B8F34A]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {simOffline
                  ? "Draft preserved in IndexedDB outbox"
                  : previewDevice === "laptop"
                  ? "Draft & active selection captured"
                  : "Workspace context restored"}
              </span>
              <Link
                to={`/app/w/${DEMO_WORKSPACE_ID}`}
                className="text-xs font-semibold text-[#C65A35] transition-colors hover:text-[#D46B47]"
              >
                Open this workspace in Studio →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST / CAPABILITY STRIP */}
      <section className="border-y border-[rgba(191,198,209,0.14)] bg-[#090A0C] px-4 py-5 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-4 md:grid-cols-4 md:divide-x md:divide-[rgba(191,198,209,0.16)]">
          {CAPABILITY_STRIP.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center justify-center gap-2.5 px-3 py-1">
                <Icon className="h-4 w-4 shrink-0 text-[#A4ABB5]" aria-hidden="true" />
                <span className="text-xs font-medium text-[#A4ABB5]">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* PROBLEM */}
      <section id="problem" className="px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Your work is more than the files you save.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              A saved document doesn&apos;t necessarily remember the experience of working on it.
              When sessions get interrupted, valuable context can disappear along with them.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PROBLEM_CARDS.map((card) => (
              <div key={card.title} className="silver-glass rounded-2xl p-6">
                <h3 className="text-base font-semibold text-[#F2F3F5]">{card.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{card.body}</p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-sm font-medium text-[#A4ABB5]">
            You shouldn&apos;t have to remember everything just to continue working.
          </p>
        </div>
      </section>

      {/* SOLUTION */}
      <section
        id="product"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Not just saved work. Reconstructed work.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              SyncWave preserves the operational context behind your digital workspace — combining
              document state, working context and pending changes to help resume interrupted work.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {SOLUTION_PILLARS.map((item) => (
              <div key={item.title} className="silver-glass rounded-2xl p-6">
                <h3 className="text-base font-semibold text-[#F2F3F5]">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/product"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Explore the Product
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
            Three steps. One continuous workflow.
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="silver-glass rounded-2xl p-6">
                <span className="font-mono text-xs font-semibold text-[#C65A35]">
                  Step {item.step}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-[#F2F3F5]">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A4ABB5]">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/how-it-works"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              Explore How It Works
              <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURE HIGHLIGHTS — DIRECTLY LINKED TO LIVE MODULES */}
      <section
        id="features"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
            Everything you need to pick up where you left off.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_HIGHLIGHTS.map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.title}
                  to={feat.to}
                  className="silver-glass group rounded-2xl p-6 transition-colors hover:border-[rgba(191,198,209,0.3)]"
                >
                  <div className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5">
                    <Icon className="h-5 w-5 text-[#A4ABB5] transition-colors group-hover:text-[#C65A35]" aria-hidden="true" />
                    <h3 className="mt-4 text-base font-semibold text-[#F2F3F5]">{feat.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A4ABB5]">{feat.body}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-8">
            <Link
              to="/features"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              Explore All Features
              <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* PRODUCT DEMONSTRATION */}
      <section
        id="demo"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              One workspace. Different devices. No lost momentum.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              Start editing on your laptop. Experience an interruption. Return on another device.
              SyncWave helps reconstruct your latest working context.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DEMO_STEPS.map((item, idx) => {
              const selected = idx === activeDemoStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveDemoStep(idx)}
                  className={`cursor-pointer rounded-xl p-5 text-left transition-colors ${
                    selected
                      ? "silver-glass-elevated border-[#C65A35]"
                      : "silver-glass hover:border-[rgba(191,198,209,0.3)]"
                  }`}
                >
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
                  <p className="mt-2.5 text-sm font-medium text-[#F2F3F5]">{item.label}</p>
                </button>
              );
            })}
          </div>

          <div className="silver-glass-elevated mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  currentDemo.kind === "local" ? "text-[#EAB45B]" : "text-[#B8F34A]"
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-[#F2F3F5]">
                  Step {currentDemo.step}: {currentDemo.label}
                </p>
                <p className="mt-1 text-xs text-[#A4ABB5]">{currentDemo.detail}</p>
              </div>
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

      {/* SECURITY PREVIEW */}
      <section
        id="security"
        className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6"
      >
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
              Your workspace belongs to you.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              Workflow continuity never bypasses access control. SyncWave is built around
              authenticated identities, controlled workspace access and independent device
              sessions.
            </p>
            <div className="mt-7">
              <Link
                to="/security"
                className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
              >
                Explore Security
                <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { icon: Lock, label: "Account-based access" },
              { icon: ShieldCheck, label: "Workspace roles" },
              { icon: RefreshCw, label: "Authorized synchronization" },
              { icon: Laptop, label: "Independent device authentication" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="silver-glass rounded-xl p-4">
                  <Icon className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-medium text-[#F2F3F5]">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ PREVIEW */}
      <section id="faq" className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-bold tracking-tight text-[#F2F3F5] sm:text-4xl">
            Questions about SyncWave?
          </h2>

          <div className="mt-10 space-y-3">
            {FAQ_PREVIEW.map((item, idx) => {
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
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                        className="border-t border-[rgba(191,198,209,0.12)] px-5 py-4 text-sm leading-relaxed text-[#A4ABB5]"
                      >
                        {item.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/faq"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              View All FAQs
              <ArrowRight className="h-4 w-4 text-[#A4ABB5]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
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
              Stop rebuilding interrupted workflows. Start preserving the context behind your work.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
              >
                Launch SyncWave
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/product"
                className="silver-glass inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
              >
                Explore the Product
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
