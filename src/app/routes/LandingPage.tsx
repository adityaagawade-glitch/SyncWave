import { ArrowRight, CheckCircle2, CloudOff, Laptop, Tablet } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";

type SpecimenPhase = "laptop" | "offline" | "tablet";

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
  laptop: {
    device: "Laptop A · Chrome",
    status: "Context seq #14 · Synced rev #3",
    tone: "text-blue-300 border-blue-500/40 bg-blue-500/15",
    headline: "Editing Q4 Revenue Overview at Publish Step 3 of 4",
    stateRows: [
      { label: "Active Stage", value: "Publish · Pre-flight Checks" },
      { label: "Selected Widget", value: "Regional Revenue KPI (unsaved title draft)" },
      { label: "Scratchpad", value: "(revenue - target) / target * 100 = +8.5%" },
      { label: "Filter Scope", value: "Region: Europe · Zoom 110%" },
    ],
  },
  offline: {
    device: "Laptop A · Connection Dropped",
    status: "Outbox: 1 queued · Local IDB <4ms",
    tone: "text-amber-200 border-amber-500/40 bg-amber-500/15",
    headline: "Edits captured locally in IndexedDB; zero lost context",
    stateRows: [
      { label: "Document Layer", value: "Queued commit with stable operationId" },
      { label: "Context Layer", value: "seq #15 dirty locally (re-queues on focus)" },
      { label: "Undo Buffer", value: "Preserved intact across hard reload" },
      { label: "Conflict Guard", value: "Expected server rev #3 verified atomically" },
    ],
  },
  tablet: {
    device: "Tablet B · Safari",
    status: "Resumed from Laptop A",
    tone: "text-emerald-300 border-emerald-500/40 bg-emerald-500/15",
    headline: "“You were editing Q4 Revenue Overview on Laptop A, at Publish Step 3.”",
    stateRows: [
      { label: "Viewport Adapted", value: "Desktop inspector adapted to bottom sheet" },
      { label: "Draft Rehydrated", value: "Unsaved title & accent restored cleanly" },
      { label: "Permission Check", value: "Server-authoritative role verified" },
      { label: "Formula Safe", value: "Evaluated via AST without eval/Function" },
    ],
  },
};

export function LandingPage() {
  const [phase, setPhase] = useState<SpecimenPhase>("laptop");
  const specimen = SPECIMEN_COPY[phase];

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <header className="border-b border-[#1E293B] bg-[#0F172A]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="font-mono-head text-base font-bold tracking-tight text-white">
            SyncWave
          </span>
          <div className="flex items-center gap-3">
            <Link
              to="/auth/sign-in"
              className="text-xs font-medium text-[#94A3B8] hover:text-white transition-colors"
            >
              Cross-device Sign in
            </Link>
            <Link to={`/app/workspaces/${DEMO_WORKSPACE_ID}`}>
              <TactileButton variant="primary" size="sm">
                Launch Studio
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </TactileButton>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12 lg:py-20">
        {/* Asymmetric Hero with Interactive State Continuity Specimen */}
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div className="space-y-6">
            <h1 className="font-mono-head text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl text-balance">
              Websites save forms. SyncWave resumes the work itself.
            </h1>
            <p className="max-w-[58ch] text-base leading-[1.6] text-[#94A3B8] text-pretty">
              Switch devices, drop offline mid-edit, reload, or change permissions without losing your place. SyncWave reconstructs your active workflow stage, selected widgets, uncommitted inspector drafts, formula scratchpad, and wizard progress across Laptop and Tablet sessions.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={`/app/workspaces/${DEMO_WORKSPACE_ID}`}>
                <TactileButton variant="primary" size="lg">
                  Open Live Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
              <Link to="/auth/sign-in">
                <TactileButton variant="secondary" size="lg">
                  Sign in for Cloud Sync
                </TactileButton>
              </Link>
              <Link
                to="/app"
                className="px-2 text-xs font-medium text-[#94A3B8] hover:text-white transition-colors"
              >
                Workspace Home →
              </Link>
            </div>
          </div>

          {/* Interactive Continuity Specimen */}
          <div className="rounded-2xl border border-[#2A3752] bg-[#0F172A] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="font-mono-head text-xs font-semibold text-white">
                Operational Handoff Specimen
              </span>
              <span className="text-[11px] text-[#64748B] tabular-nums">
                Step through transition
              </span>
            </div>

            <ChordTabs<SpecimenPhase>
              ariaLabel="Continuity transition simulation"
              value={phase}
              onValueChange={setPhase}
              items={[
                { value: "laptop", label: "1. Laptop A" },
                { value: "offline", label: "2. Offline" },
                { value: "tablet", label: "3. Tablet B" },
              ]}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={phase}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="mt-4 space-y-3 rounded-xl border border-[#24314A] bg-[#161F33] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                    {phase === "laptop" ? (
                      <Laptop className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    ) : phase === "offline" ? (
                      <CloudOff className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    ) : (
                      <Tablet className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    )}
                    {specimen.device}
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums ${specimen.tone}`}>
                    {specimen.status}
                  </span>
                </div>

                <p className="font-mono-head text-xs font-semibold text-[#F8FAFC]">
                  {specimen.headline}
                </p>

                <dl className="divide-y divide-[#24314A] text-xs">
                  {specimen.stateRows.map((row) => (
                    <div key={row.label} className="flex items-baseline justify-between gap-3 py-2">
                      <dt className="text-[#94A3B8] shrink-0">{row.label}</dt>
                      <dd className="text-right font-mono-head text-[11px] text-[#E2E8F0] tabular-nums">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* Architectural Ledger (Asymmetric 2-column breakdown, no equal 3-card clutter) */}
        <section className="mt-20 grid grid-cols-1 gap-8 border-t border-[#1E293B] pt-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="font-mono-head text-lg font-semibold text-white">
              Three isolated state layers, zero revision collisions
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#94A3B8]">
              Cursor selection, inspector typing, and filter changes never create spurious document versions. Only explicit commits enter the transactional outbox, protected by PostgreSQL row locks and optimistic revision checks.
            </p>
            <div className="mt-6 divide-y divide-[#1E293B] border-y border-[#1E293B] text-xs">
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-blue-300">Document Layer</span>
                <span className="text-[#CBD5E1]">
                  Committed dashboard widgets, coordinates, and bindings. Stored in IndexedDB and incremented atomically via <code>commit_workspace_revision</code>.
                </span>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-emerald-300">Context Layer</span>
                <span className="text-[#CBD5E1]">
                  Per-device workflow stage, widget selection, unsaved drafts, region filters, AST formula scratchpad, and Publish wizard state tracked via monotonic sequence numbers.
                </span>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-amber-300">Outbox &amp; Resume</span>
                <span className="text-[#CBD5E1]">
                  Idempotent mutation queue with <code>operationId</code> &amp; <code>requestHash</code> deduplication, field-level three-way merge on stale bases, and transparent Reconstruction Reports.
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#2A3752] bg-[#0F172A] p-6">
            <h2 className="font-mono-head text-sm font-semibold text-white">
              Verified Recovery Guarantees
            </h2>
            <ul className="mt-4 space-y-3 text-xs text-[#CBD5E1]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>Reconstructs missing widgets gracefully without crashing when returning after schema edits.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>Adapts desktop floating inspectors to mobile bottom sheets automatically on cross-device handoff.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>Locks document mutations on server Viewer downgrades while preserving uncommitted drafts in local context.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>QR handoff links let a nearby tablet or phone jump straight into your workspace session.</span>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
