import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CloudOff,
  GitMerge,
  Laptop,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tablet,
  Wifi,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";

type SpecimenPhase = "capture" | "offline" | "conflict" | "resume";

const SPECIMEN_COPY: Record<
  SpecimenPhase,
  {
    device: string;
    status: string;
    dotColor: string;
    badgeTone: string;
    headline: string;
    stateRows: { label: string; value: string }[];
  }
> = {
  capture: {
    device: "Laptop A · Chrome",
    status: "Captured locally <4ms",
    dotColor: "#2DD4BF",
    badgeTone: "border-[#2DD4BF]/35 bg-[#2DD4BF]/12 text-[#7CEEE0]",
    headline: "Capturing 8 live operational dimensions without revision spam",
    stateRows: [
      { label: "Workflow Stage", value: "Publish · Step 3 of 4" },
      { label: "Active Selection", value: "Q4 Gross Revenue KPI · Style tab" },
      { label: "Uncommitted Draft", value: "Title & Accent buffered in Context" },
      { label: "AST Scratchpad", value: "(revenue - target) / target * 100 = +8.5%" },
    ],
  },
  offline: {
    device: "Laptop A · Connection Dropped",
    status: "Auto-sensed offline · Outbox queued",
    dotColor: "#F5A623",
    badgeTone: "border-[#F5A623]/40 bg-[#F5A623]/12 text-[#F8CA74]",
    headline: "Active reachability sensor shifts seamlessly to IndexedDB buffering",
    stateRows: [
      { label: "Reachability Probe", value: "Auto-detected timeout in background" },
      { label: "Document Outbox", value: "Coalesced commit + immutable operationId" },
      { label: "Crash Protection", value: "Flushes automatically on tab hide" },
      { label: "Reconnect Sync", value: "Drains FIFO via cross-tab leader lock" },
    ],
  },
  conflict: {
    device: "PostgreSQL RPC · Revision Guard",
    status: "3-Way Auto-Merge Ready",
    dotColor: "#FF6B4A",
    badgeTone: "border-[#FF6B4A]/40 bg-[#FF6B4A]/15 text-[#FFA08B]",
    headline: "Stale expected_revision caught server-side—zero silent overwrites",
    stateRows: [
      { label: "Row Serialization", value: "PostgreSQL FOR UPDATE lock" },
      { label: "Base vs Cloud", value: "Expected rev #2 vs Server rev #3" },
      { label: "Field Diff Merge", value: "Disjoint widgets merged cleanly" },
      { label: "Idempotency", value: "Retries deduplicated by operationId" },
    ],
  },
  resume: {
    device: "Tablet B · Cross-Device Handoff",
    status: "Reconstructed & Adapted",
    dotColor: "#A594F9",
    badgeTone: "border-[#A594F9]/40 bg-[#A594F9]/15 text-[#CEC4FC]",
    headline: "“You were editing Q4 Revenue Overview on Laptop A, at Publish Step 3.”",
    stateRows: [
      { label: "Viewport Adaptation", value: "Side inspector adapted to bottom sheet" },
      { label: "Filters Restored", value: "Region: Europe · Segment: Enterprise" },
      { label: "Role Guard", value: "Server role verified before mutations" },
      { label: "Audit Trail", value: "Full Reconstruction Report generated" },
    ],
  },
};

const CAPABILITIES = [
  {
    icon: Activity,
    accent: "#FF6B4A",
    title: "Complete Operational State Capture",
    body: "Preserves UI zoom and pan, selected widgets, inspector tab, uncommitted field drafts, filter chips, safe formula scratchpads, permissions, and unfinished workflows.",
  },
  {
    icon: Wifi,
    accent: "#2DD4BF",
    title: "Automatic Network Sensing & Transition",
    body: "Continuously probes real endpoint reachability in the background—automatically queueing work locally when connectivity drops and draining smoothly on recovery.",
  },
  {
    icon: GitMerge,
    accent: "#F5A623",
    title: "Conflict-Safe Revision Sync",
    body: "Atomic PostgreSQL row locks detect stale bases before committing, letting teams auto-merge non-overlapping edits or compare divergent paths field by field.",
  },
  {
    icon: Tablet,
    accent: "#A594F9",
    title: "Instant Cross-Device Handoff & QR",
    body: "Open a workspace on another device via synced account or QR link. SyncWave adapts desktop panels into touch bottom sheets and reconstructs your exact step.",
  },
  {
    icon: RefreshCw,
    accent: "#2DD4BF",
    title: "Unfinished Workflow Restoration",
    body: "Pick up multi-step wizards, what-if math calculations, and bounded undo stacks right where you paused—paired with an explicit Reconstruction Report.",
  },
  {
    icon: ShieldCheck,
    accent: "#FF6B4A",
    title: "Collaborative RBAC & Published Views",
    body: "Share workspaces via 8-character invite codes with Owner, Editor, or Viewer enforcement, and publish immutable analytics snapshots to live read-only links.",
  },
];

const CAPTURED_STATES = [
  { name: "UI Position", detail: "Zoom scale, drafting pan coordinates, and semantic widget anchor" },
  { name: "Unsaved Work", detail: "Live inspector draft overrides kept safely outside committed versions" },
  { name: "Workflow Stage", detail: "Active Data, Layout, Style, Review, or Publish stage indicator" },
  { name: "Selected Components", detail: "Focused widget IDs and active inspector tab across reloads" },
  { name: "Temp Calculations", detail: "AST-evaluated formula scratchpad & inputs (zero eval/Function)" },
  { name: "Navigation State", detail: "Region, date range, segment, dataset, and search query filters" },
  { name: "Permissions", detail: "Authoritative Supabase role gating while protecting offline drafts" },
  { name: "Partial Actions", detail: "4-step Release Publisher wizard answers, step index, and undo buffer" },
];

export function LandingPage() {
  const [phase, setPhase] = useState<SpecimenPhase>("capture");
  const specimen = SPECIMEN_COPY[phase];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B0C10] text-[#F4F3EF]">
      {/* Subtle atmospheric mineral luminosity behind Liquid Glass */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[540px] w-[960px] -translate-x-1/2 opacity-40 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at 28% 40%, rgba(255, 107, 74, 0.24), transparent 55%), radial-gradient(circle at 72% 55%, rgba(45, 212, 191, 0.2), transparent 55%), radial-gradient(circle at 52% 20%, rgba(165, 148, 249, 0.16), transparent 50%)",
        }}
      />

      {/* Sticky Liquid-Glass Floating Nav */}
      <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
        <div className="liquid-glass mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 sm:px-5">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <SyncWaveLogo size="md" />
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-xs font-medium text-[#A1A4B0]">
            <a href="#workflow-story" className="hover:text-[#F4F3EF] transition-colors">
              How It Works
            </a>
            <a href="#capabilities" className="hover:text-[#F4F3EF] transition-colors">
              Capabilities
            </a>
            <a href="#architecture" className="hover:text-[#F4F3EF] transition-colors">
              Architecture
            </a>
            <Link to="/app" className="hover:text-[#F4F3EF] transition-colors">
              Workspaces
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-medium text-[#A1A4B0] hover:text-[#F4F3EF] transition-colors"
            >
              Sign in
            </Link>
            <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
              <TactileButton variant="primary" size="sm">
                Launch Studio
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </TactileButton>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-6 pt-14 pb-20 space-y-24 lg:pt-20">
        {/* Hero Section */}
        <section className="grid grid-cols-1 gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-6"
          >
            <div className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-[#E4E3DE]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF6B4A]" aria-hidden="true" />
              <span>Continuous Operational Memory Across Every Device</span>
            </div>

            <h1 className="font-mono-head text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-[#F4F3EF] sm:text-[54px] text-balance">
              Websites save forms. SyncWave resumes the work itself.
            </h1>

            <p className="max-w-[56ch] text-base leading-[1.68] text-[#A1A4B0] text-pretty">
              Modern web tools shatter your concentration whenever laptops switch, Wi-Fi drops mid-edit, or tabs crash. SyncWave separates raw document data from live working context—capturing drafts, stages, math, filters, and layouts so every session picks up verbatim where you paused.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
                <TactileButton variant="primary" size="lg">
                  Open Analytics Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
              <Link to="/signup">
                <TactileButton variant="secondary" size="lg">
                  Create Free Account
                </TactileButton>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-[#A1A4B0]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
                Supabase Auth &amp; RLS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FF6B4A]" aria-hidden="true" />
                Auto Offline Queuing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#A594F9]" aria-hidden="true" />
                IndexedDB Local-First
              </span>
            </div>
          </motion.div>

          {/* Liquid Glass Interactive Operational Simulator */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
            className="liquid-glass rounded-3xl p-5 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full transition-colors duration-200"
                  style={{ backgroundColor: specimen.dotColor }}
                />
                <span className="font-mono-head text-xs font-semibold text-[#F4F3EF]">
                  Operational Continuity Feed
                </span>
              </div>
              <span className="text-[11px] text-[#A1A4B0]">Interactive Preview</span>
            </div>

            <ChordTabs<SpecimenPhase>
              ariaLabel="State continuity lifecycle stages"
              value={phase}
              onValueChange={setPhase}
              items={[
                { value: "capture", label: "Capture" },
                { value: "offline", label: "Offline" },
                { value: "conflict", label: "Conflict" },
                { value: "resume", label: "Resume" },
              ]}
            />

            <motion.div
              key={phase}
              initial={{ opacity: 0.25, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="liquid-glass-surface mt-4 space-y-3 rounded-2xl p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F3EF]">
                  {phase === "capture" ? (
                    <Laptop className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  ) : phase === "offline" ? (
                    <CloudOff className="h-3.5 w-3.5 text-[#F5A623]" aria-hidden="true" />
                  ) : phase === "conflict" ? (
                    <GitMerge className="h-3.5 w-3.5 text-[#FF6B4A]" aria-hidden="true" />
                  ) : (
                    <Tablet className="h-3.5 w-3.5 text-[#A594F9]" aria-hidden="true" />
                  )}
                  {specimen.device}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums ${specimen.badgeTone}`}>
                  {specimen.status}
                </span>
              </div>

              <p className="font-mono-head text-xs font-semibold leading-snug text-[#F4F3EF]">
                {specimen.headline}
              </p>

              <dl className="divide-y divide-white/[0.07] text-xs">
                {specimen.stateRows.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-[#A1A4B0] shrink-0">{row.label}</dt>
                    <dd className="text-right font-code text-[11px] text-[#F4F3EF] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </motion.div>
        </section>

        {/* Real-World Interruption Walkthrough */}
        <section id="workflow-story" className="space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <h2 className="font-mono-head text-2xl font-bold tracking-tight text-[#F4F3EF] sm:text-3xl text-balance">
              One continuous session across laptop, tunnel outage, and tablet
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A4B0]">
              SyncWave tracks intent—not just finished database records—so leaving a task half-done never forces you to rebuild your mental context from scratch.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="liquid-glass-surface rounded-2xl p-6 space-y-3 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-code text-[#2DD4BF]">Step 1 · Desk Laptop</span>
                <Laptop className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
              </div>
              <h3 className="font-mono-head text-base font-semibold text-[#F4F3EF]">
                Design mid-flow in Studio
              </h3>
              <p className="text-xs leading-relaxed text-[#A1A4B0]">
                Filter Q4 metrics by Europe, draft a new widget title in the inspector, evaluate revenue variance in Formula Scratchpad, and advance Release Publisher to Step 3.
              </p>
            </div>

            <div className="liquid-glass-surface rounded-2xl p-6 space-y-3 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-code text-[#F5A623]">Step 2 · Network Drops</span>
                <CloudOff className="h-4 w-4 text-[#F5A623]" aria-hidden="true" />
              </div>
              <h3 className="font-mono-head text-base font-semibold text-[#F4F3EF]">
                Auto-sensed offline queue
              </h3>
              <p className="text-xs leading-relaxed text-[#A1A4B0]">
                Active reachability probing catches silent connection drops within seconds, buffers your context updates locally, and locks mutations safely until online recovery.
              </p>
            </div>

            <div className="liquid-glass-surface rounded-2xl p-6 space-y-3 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-code text-[#FF6B4A]">Step 3 · Tablet Handoff</span>
                <Tablet className="h-4 w-4 text-[#FF6B4A]" aria-hidden="true" />
              </div>
              <h3 className="font-mono-head text-base font-semibold text-[#F4F3EF]">
                Resume with zero guesswork
              </h3>
              <p className="text-xs leading-relaxed text-[#A1A4B0]">
                Open your account or scan the QR handoff link on tablet. SyncWave reconstructs your drafts, adapts panels to a bottom sheet, and explains every decision transparently.
              </p>
            </div>
          </div>
        </section>

        {/* Core Capabilities Matrix */}
        <section id="capabilities" className="border-t border-white/[0.08] pt-16 space-y-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl space-y-2">
              <h2 className="font-mono-head text-2xl font-bold tracking-tight text-[#F4F3EF] sm:text-3xl">
                Built for resilient multi-device software
              </h2>
              <p className="text-sm leading-relaxed text-[#A1A4B0]">
                Six production continuity guarantees unified under one local-first and cloud-synchronized engine.
              </p>
            </div>
            <Link to={`/app/w/${DEMO_WORKSPACE_ID}`} className="text-xs font-medium text-[#FF6B4A] hover:underline">
              Explore Studio Controls →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="liquid-glass-surface rounded-2xl p-5 space-y-2.5 transition-colors duration-200 hover:border-white/[0.18]"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.04]"
                      style={{ color: cap.accent }}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <h3 className="font-mono-head text-sm font-semibold text-[#F4F3EF]">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[#A1A4B0]">
                    {cap.body}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Architecture & 8 Operational Dimensions */}
        <section id="architecture" className="grid grid-cols-1 gap-8 border-t border-white/[0.08] pt-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#2DD4BF]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Three Isolated State Layers</span>
            </div>
            <h2 className="font-mono-head text-2xl font-bold tracking-tight text-[#F4F3EF]">
              Why context never pollutes document history
            </h2>
            <p className="text-sm leading-relaxed text-[#A1A4B0]">
              Clicking a chart, typing an unsubmitted draft, or changing viewport pan never inflates your workspace revision log. Only intentional commits enter PostgreSQL through optimistic revision locks.
            </p>

            <div className="liquid-glass-surface divide-y divide-white/[0.07] rounded-2xl px-5 text-xs">
              <div className="grid grid-cols-[130px_1fr] gap-4 py-4">
                <span className="font-mono-head font-semibold text-[#2DD4BF]">Document Layer</span>
                <span className="text-[#A1A4B0]">
                  Committed widgets, layout grid coordinates, and published analytics snapshots versioned atomically in Supabase via <code className="font-code text-[#F4F3EF]">commit_workspace_revision</code>.
                </span>
              </div>
              <div className="grid grid-cols-[130px_1fr] gap-4 py-4">
                <span className="font-mono-head font-semibold text-[#A594F9]">Context Layer</span>
                <span className="text-[#A1A4B0]">
                  Per-device workflow stage, widget focus, draft overrides, filters, AST math, and wizard step synced monotonically by device sequence.
                </span>
              </div>
              <div className="grid grid-cols-[130px_1fr] gap-4 py-4">
                <span className="font-mono-head font-semibold text-[#FF6B4A]">Outbox &amp; Merge</span>
                <span className="text-[#A1A4B0]">
                  Transactional mutation queue with idempotent keys, multi-tab leader locking, and deterministic three-way field resolution.
                </span>
              </div>
            </div>
          </div>

          <div className="liquid-glass rounded-2xl p-6 space-y-4">
            <h3 className="font-mono-head text-sm font-semibold text-[#F4F3EF]">
              8 Operational Dimensions SyncWave Reconstructs
            </h3>
            <ul className="divide-y divide-white/[0.07] text-xs">
              {CAPTURED_STATES.map((item) => (
                <li key={item.name} className="flex items-start justify-between gap-4 py-2.5">
                  <span className="font-medium text-[#F4F3EF] shrink-0">{item.name}</span>
                  <span className="text-right text-[#A1A4B0]">{item.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing Liquid Glass CTA */}
        <section className="liquid-glass relative overflow-hidden rounded-3xl p-8 sm:p-10 text-center space-y-5">
          <h2 className="font-mono-head text-2xl font-bold tracking-tight text-[#F4F3EF] sm:text-3xl text-balance">
            Experience lossless work continuity across devices
          </h2>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#A1A4B0]">
            Launch the SyncWave Analytics Studio locally with instant IndexedDB speed, or sign in with Supabase to synchronize live across laptops, phones, and collaborators.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
              <TactileButton variant="primary" size="lg">
                Open Live Studio
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </TactileButton>
            </Link>
            <Link to="/login">
              <TactileButton variant="secondary" size="lg">
                Sign in with Email / Magic Link
              </TactileButton>
            </Link>
          </div>
        </section>
      </main>

      {/* Proper Full Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#0B0C10]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div className="space-y-3">
              <SyncWaveLogo size="md" />
              <p className="max-w-xs text-xs leading-relaxed text-[#A1A4B0]">
                Operational state synchronization and cross-device workflow continuity platform built with React, IndexedDB, and Supabase PostgreSQL.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <h4 className="font-mono-head font-semibold text-[#F4F3EF]">Workspace</h4>
              <ul className="space-y-2 text-[#A1A4B0]">
                <li>
                  <Link to={`/app/w/${DEMO_WORKSPACE_ID}`} className="hover:text-[#F4F3EF]">
                    Analytics Studio
                  </Link>
                </li>
                <li>
                  <Link to="/app" className="hover:text-[#F4F3EF]">
                    Workspace Directory
                  </Link>
                </li>
                <li>
                  <Link to={`/app/w/${DEMO_WORKSPACE_ID}/recovery`} className="hover:text-[#F4F3EF]">
                    Recovery Centre
                  </Link>
                </li>
                <li>
                  <Link to={`/app/w/${DEMO_WORKSPACE_ID}/conflicts`} className="hover:text-[#F4F3EF]">
                    Conflict Resolver
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <h4 className="font-mono-head font-semibold text-[#F4F3EF]">Connectivity</h4>
              <ul className="space-y-2 text-[#A1A4B0]">
                <li>
                  <Link to="/login" className="hover:text-[#F4F3EF]">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-[#F4F3EF]">
                    Create Account
                  </Link>
                </li>
                <li>
                  <Link to="/app/devices" className="hover:text-[#F4F3EF]">
                    Registered Devices
                  </Link>
                </li>
                <li>
                  <Link to="/app/settings" className="hover:text-[#F4F3EF]">
                    Storage &amp; Roles
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-xs">
              <h4 className="font-mono-head font-semibold text-[#F4F3EF]">Security</h4>
              <ul className="space-y-2 text-[#A1A4B0]">
                <li className="inline-flex items-center gap-1.5">
                  <Lock className="h-3 w-3 text-[#2DD4BF]" aria-hidden="true" />
                  Row-Level Security (RLS)
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-[#2DD4BF]" aria-hidden="true" />
                  AST Formula Sandbox
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3 w-3 text-[#FF6B4A]" aria-hidden="true" />
                  Idempotent RPC Commits
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-[11px] text-[#6E717E]">
            <span>© 2026 SyncWave. Built for SNH-WD-01 StateSync Web.</span>
            <span>Local-First IndexedDB + Supabase Realtime &amp; PostgreSQL</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
