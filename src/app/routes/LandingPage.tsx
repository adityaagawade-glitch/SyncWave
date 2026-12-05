import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CloudOff,
  GitMerge,
  Laptop,
  ShieldCheck,
  Tablet,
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
    tone: string;
    headline: string;
    stateRows: { label: string; value: string }[];
  }
> = {
  capture: {
    device: "Laptop A · Active Session",
    status: "Captured locally <4ms",
    tone: "text-[#F4F3EF] border-[#393C48] bg-[#20222A]",
    headline: "Capturing 8 live operational dimensions without revision spam",
    stateRows: [
      { label: "Workflow Stage", value: "Publish · Step 3 of 4" },
      { label: "Selection & Tab", value: "Q4 Gross Revenue KPI · Style tab" },
      { label: "Uncommitted Draft", value: "Title & Accent buffered in Context" },
      { label: "AST Scratchpad", value: "(revenue - target) / target * 100 = +8.5%" },
    ],
  },
  offline: {
    device: "Laptop A · Connection Lost",
    status: "Auto-sensed offline · Outbox queued",
    tone: "text-[#F5C065] border-[#E59A2B]/40 bg-[#E59A2B]/15",
    headline: "Active reachability sensor switches cleanly to IndexedDB buffering",
    stateRows: [
      { label: "Network Probe", value: "Auto-detected timeout in background" },
      { label: "Transactional Outbox", value: "Coalesced commit + immutable operationId" },
      { label: "Crash Protection", value: "Flushes automatically on tab hide" },
      { label: "Reconnect Drain", value: "Resumes FIFO sync via leader tab lock" },
    ],
  },
  conflict: {
    device: "PostgreSQL RPC · Revision Guard",
    status: "3-Way Auto-Merge Ready",
    tone: "text-[#F58A8E] border-[#E5484D]/40 bg-[#E5484D]/15",
    headline: "Stale expected_revision caught server-side—zero silent overwrites",
    stateRows: [
      { label: "Locking Strategy", value: "Row FOR UPDATE serialization" },
      { label: "Conflict Detection", value: "Base #2 vs Local vs Cloud #3" },
      { label: "Field Resolution", value: "Disjoint widgets merged cleanly" },
      { label: "Idempotency Ledger", value: "Retry deduplicated by operationId" },
    ],
  },
  resume: {
    device: "Tablet B · Cross-Device Handoff",
    status: "Reconstructed & Adapted",
    tone: "text-[#6CD4A0] border-[#30A46C]/40 bg-[#30A46C]/15",
    headline: "“You were editing Q4 Revenue Overview on Laptop A, at Publish Step 3.”",
    stateRows: [
      { label: "Responsive Adaptation", value: "Desktop inspector adapted to bottom sheet" },
      { label: "Filter Restoration", value: "Region: Europe · Segment: Enterprise" },
      { label: "Permission Check", value: "Server role verified (Owner / Viewer)" },
      { label: "Reconstruction Audit", value: "Every restored & dropped field explained" },
    ],
  },
};

export function LandingPage() {
  const [phase, setPhase] = useState<SpecimenPhase>("capture");
  const specimen = SPECIMEN_COPY[phase];

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F3EF]">
      <header className="sticky top-0 z-30 border-b border-[#272932] bg-[#0B0B0D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <SyncWaveLogo size="md" />
          </Link>
          <nav className="flex items-center gap-5">
            <a
              href="#what-we-do"
              className="hidden sm:inline text-xs font-medium text-[#9B9DA6] hover:text-[#F4F3EF] transition-colors"
            >
              What We Do
            </a>
            <a
              href="#architecture"
              className="hidden md:inline text-xs font-medium text-[#9B9DA6] hover:text-[#F4F3EF] transition-colors"
            >
              Architecture
            </a>
            <Link
              to="/login"
              className="text-xs font-medium text-[#9B9DA6] hover:text-[#F4F3EF] transition-colors"
            >
              Sign in
            </Link>
            <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
              <TactileButton variant="primary" size="sm">
                Launch Studio
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </TactileButton>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14 lg:py-22 space-y-24">
        {/* Hero */}
        <section className="grid grid-cols-1 gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:items-center">
          <div className="space-y-6">
            <h1 className="font-mono-head text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F3EF] sm:text-[52px] text-balance">
              Websites save forms. SyncWave resumes the working mind.
            </h1>
            <p className="max-w-[56ch] text-base leading-[1.65] text-[#9B9DA6] text-pretty">
              Modern web tools lose your working momentum the moment you switch laptops, lose internet mid-edit, refresh a crashed tab, or get handed a different viewport. SyncWave continuously captures your operational workspace state—stage, selection, unsaved edits, scratchpad math, filters, and wizard progress—and reconstructs it intact across devices.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
                <TactileButton variant="primary" size="lg">
                  Open Analytics Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
              <Link to="/login">
                <TactileButton variant="secondary" size="lg">
                  Sign in &amp; Connect Devices
                </TactileButton>
              </Link>
              <Link
                to="/app"
                className="px-2 text-xs font-medium text-[#9B9DA6] hover:text-[#F4F3EF] transition-colors"
              >
                All Workspaces →
              </Link>
            </div>
          </div>

          {/* Interactive Continuity Simulator */}
          <div className="rounded-2xl border border-[#272932] bg-[#121317] p-5 shadow-[0_24px_64px_-20px_rgba(0,0,0,0.85)]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="font-mono-head text-xs font-semibold text-[#F4F3EF]">
                State Lifecycle Inspector
              </span>
              <span className="text-[11px] text-[#676973]">
                Switch stage below
              </span>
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
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="mt-4 space-y-3 rounded-xl border border-[#272932] bg-[#18191F] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F3EF]">
                  {phase === "capture" ? (
                    <Laptop className="h-3.5 w-3.5 text-[#F4F3EF]" aria-hidden="true" />
                  ) : phase === "offline" ? (
                    <CloudOff className="h-3.5 w-3.5 text-[#F5C065]" aria-hidden="true" />
                  ) : phase === "conflict" ? (
                    <GitMerge className="h-3.5 w-3.5 text-[#F58A8E]" aria-hidden="true" />
                  ) : (
                    <Tablet className="h-3.5 w-3.5 text-[#6CD4A0]" aria-hidden="true" />
                  )}
                  {specimen.device}
                </span>
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums ${specimen.tone}`}>
                  {specimen.status}
                </span>
              </div>

              <p className="font-mono-head text-xs font-semibold text-[#F4F3EF]">
                {specimen.headline}
              </p>

              <dl className="divide-y divide-[#272932] text-xs">
                {specimen.stateRows.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-[#9B9DA6] shrink-0">{row.label}</dt>
                    <dd className="text-right font-code text-[11px] text-[#F4F3EF] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>
        </section>

        {/* What SyncWave Does */}
        <section id="what-we-do" className="border-t border-[#272932] pt-16 space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-mono-head text-2xl font-bold tracking-tight text-[#F4F3EF]">
              What SyncWave solves across every interruption
            </h2>
            <p className="text-sm leading-relaxed text-[#9B9DA6]">
              Instead of treating persistence as just committed database columns, SyncWave captures the complete operational posture of the user so every interruption—network drop, device handoff, tab crash, or permission shift—resumes effortlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2 border-t border-[#272932] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]">
                <Activity className="h-4 w-4 text-[#E85D3F]" aria-hidden="true" />
                Operational State Capture
              </div>
              <p className="text-xs leading-relaxed text-[#9B9DA6]">
                Captures canvas zoom &amp; pan, selected widgets, inspector tab, uncommitted field drafts, active filters, search query, safe formula math, and multi-step workflow stage.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#272932] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]">
                <CloudOff className="h-4 w-4 text-[#F5C065]" aria-hidden="true" />
                Automatic Network Sensing &amp; Outbox
              </div>
              <p className="text-xs leading-relaxed text-[#9B9DA6]">
                Actively probes backend reachability even when browser Wi-Fi flags mislead, queues document mutations in IndexedDB with idempotent keys, and drains automatically on reconnect.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#272932] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]">
                <GitMerge className="h-4 w-4 text-[#F58A8E]" aria-hidden="true" />
                3-Way Conflict Resolution
              </div>
              <p className="text-xs leading-relaxed text-[#9B9DA6]">
                Serializes concurrent device edits in PostgreSQL via row locks and expected revision checks, then walks users through clean auto-merge or path-by-path comparison.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#272932] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]">
                <Tablet className="h-4 w-4 text-[#30A46C]" aria-hidden="true" />
                Cross-Device Recovery &amp; QR Handoff
              </div>
              <p className="text-xs leading-relaxed text-[#9B9DA6]">
                Selects the freshest authoritative context using monotonic sequence numbers and server timestamps, adapting desktop layouts into touch bottom sheets automatically.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#272932] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]">
                <CheckCircle2 className="h-4 w-4 text-[#F4F3EF]" aria-hidden="true" />
                Unfinished Workflow Restoration
              </div>
              <p className="text-xs leading-relaxed text-[#9B9DA6]">
                Multi-step publishing wizards, what-if AST formula evaluations, and bounded undo checkpoints resume at the exact step with a transparent Reconstruction Report.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#272932] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F3EF]">
                <ShieldCheck className="h-4 w-4 text-[#30A46C]" aria-hidden="true" />
                Permission-Safe Collaboration
              </div>
              <p className="text-xs leading-relaxed text-[#9B9DA6]">
                Invite team members with Owner/Editor/Viewer roles enforced via PostgreSQL RLS; Viewer downgrades lock writes gracefully while preserving local drafts safely.
              </p>
            </div>
          </div>
        </section>

        {/* Architectural Ledger */}
        <section id="architecture" className="grid grid-cols-1 gap-8 border-t border-[#272932] pt-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="font-mono-head text-lg font-semibold text-[#F4F3EF]">
              Three isolated state layers, zero revision collisions
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#9B9DA6]">
              Cursor selection, inspector typing, and filter changes never create spurious server versions. Only committed workspace updates enter the transactional outbox, backed by Supabase Auth, RLS, and Realtime channels.
            </p>
            <div className="mt-6 divide-y divide-[#272932] border-y border-[#272932] text-xs">
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-[#F4F3EF]">Document Layer</span>
                <span className="text-[#9B9DA6]">
                  Committed dashboard widgets, layout positions, and published snapshots persisted locally in IndexedDB and versioned atomically via <code className="font-code text-[#F4F3EF]">commit_workspace_revision</code>.
                </span>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-[#F4F3EF]">Context Layer</span>
                <span className="text-[#9B9DA6]">
                  Per-device workflow stage, widget focus, draft overrides, filters, AST formulas, and wizard progress tracked via monotonic sequence numbers.
                </span>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-[#E85D3F]">Outbox &amp; Resume</span>
                <span className="text-[#9B9DA6]">
                  Idempotent queue with <code className="font-code text-[#F4F3EF]">operationId</code> deduplication, multi-tab leader lock coordination, and deterministic context validation.
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#272932] bg-[#121317] p-6 space-y-4">
            <h2 className="font-mono-head text-sm font-semibold text-[#F4F3EF]">
              Ready for Production &amp; Cross-Device Verification
            </h2>
            <ul className="space-y-3 text-xs text-[#9B9DA6]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>Sign in with password or magic link across any laptop, tablet, or smartphone.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>Open QR handoff links or redeem an 8-character invite code to collaborate live.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>Publish immutable analytics snapshots directly to shareable <code className="font-code text-[#F4F3EF]">/view/:id</code> links.</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
                <TactileButton size="md" variant="primary" className="w-full">
                  Enter SyncWave Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
