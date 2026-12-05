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
    status: "Synced rev #3",
    tone: "text-[#F4F3EF] border-[#393C48] bg-[#20222A]",
    headline: "Editing Q4 Revenue Overview at Publish Step 3 of 4",
    stateRows: [
      { label: "Active Stage", value: "Publish · Pre-flight Checks" },
      { label: "Selected Widget", value: "Regional Revenue KPI (draft)" },
      { label: "Scratchpad", value: "(revenue - target) / target * 100 = +8.5%" },
      { label: "Filter Scope", value: "Europe · Zoom 110%" },
    ],
  },
  offline: {
    device: "Laptop A · Offline",
    status: "1 queued · Saved locally",
    tone: "text-[#F5C065] border-[#E59A2B]/40 bg-[#E59A2B]/15",
    headline: "Edits captured locally in IndexedDB; zero lost context",
    stateRows: [
      { label: "Document Layer", value: "Queued with stable operationId" },
      { label: "Context Layer", value: "seq #15 buffered locally" },
      { label: "Undo Buffer", value: "Preserved across browser restart" },
      { label: "Conflict Guard", value: "Expected rev #3 checked atomically" },
    ],
  },
  tablet: {
    device: "Tablet B · Safari",
    status: "Resumed from Laptop A",
    tone: "text-[#6CD4A0] border-[#30A46C]/40 bg-[#30A46C]/15",
    headline: "“You were editing Q4 Revenue Overview on Laptop A, at Publish Step 3.”",
    stateRows: [
      { label: "Viewport Adapted", value: "Desktop inspector adapted to bottom sheet" },
      { label: "Draft Rehydrated", value: "Uncommitted edits restored cleanly" },
      { label: "Permission Check", value: "Authoritative role verified" },
      { label: "Formula Safe", value: "Evaluated via AST without eval/Function" },
    ],
  },
};

export function LandingPage() {
  const [phase, setPhase] = useState<SpecimenPhase>("laptop");
  const specimen = SPECIMEN_COPY[phase];

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F3EF]">
      <header className="border-b border-[#272932] bg-[#0B0B0D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="font-mono-head text-base font-bold tracking-tight text-[#F4F3EF]">
            SyncWave
          </span>
          <div className="flex items-center gap-4">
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
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14 lg:py-22">
        {/* Asymmetric Hero with Interactive State Continuity Specimen */}
        <section className="grid grid-cols-1 gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div className="space-y-6">
            <h1 className="font-mono-head text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F3EF] sm:text-5xl text-balance">
              Websites save forms. SyncWave resumes the work itself.
            </h1>
            <p className="max-w-[56ch] text-base leading-[1.65] text-[#9B9DA6] text-pretty">
              Switch devices, drop offline mid-edit, reload, or change permissions without losing your place. SyncWave reconstructs your active workflow stage, selected widgets, uncommitted drafts, formula scratchpad, and wizard progress across Laptop and Tablet sessions.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={`/app/w/${DEMO_WORKSPACE_ID}`}>
                <TactileButton variant="primary" size="lg">
                  Open Live Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
              <Link to="/login">
                <TactileButton variant="secondary" size="lg">
                  Sign in for Cloud Sync
                </TactileButton>
              </Link>
              <Link
                to="/app"
                className="px-2 text-xs font-medium text-[#9B9DA6] hover:text-[#F4F3EF] transition-colors"
              >
                Workspace Home →
              </Link>
            </div>
          </div>

          {/* Interactive Continuity Specimen */}
          <div className="rounded-2xl border border-[#272932] bg-[#121317] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-2">
              <span className="font-mono-head text-xs font-semibold text-[#F4F3EF]">
                Operational Handoff Specimen
              </span>
              <span className="text-[11px] text-[#676973]">
                Inspect state transitions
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
                className="mt-4 space-y-3 rounded-xl border border-[#272932] bg-[#18191F] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F3EF]">
                    {phase === "laptop" ? (
                      <Laptop className="h-3.5 w-3.5 text-[#9B9DA6]" aria-hidden="true" />
                    ) : phase === "offline" ? (
                      <CloudOff className="h-3.5 w-3.5 text-[#F5C065]" aria-hidden="true" />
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
            </AnimatePresence>
          </div>
        </section>

        {/* Architectural Ledger */}
        <section className="mt-20 grid grid-cols-1 gap-8 border-t border-[#272932] pt-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="font-mono-head text-lg font-semibold text-[#F4F3EF]">
              Three isolated state layers, zero revision collisions
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[#9B9DA6]">
              Cursor selection, inspector typing, and filter changes stay separated from committed document revisions. Only explicit commits enter the transactional outbox, protected by PostgreSQL row locks and optimistic revision checks.
            </p>
            <div className="mt-6 divide-y divide-[#272932] border-y border-[#272932] text-xs">
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-[#F4F3EF]">Document Layer</span>
                <span className="text-[#9B9DA6]">
                  Committed dashboard widgets, coordinates, and bindings stored in IndexedDB and incremented atomically via <code className="font-code text-[#F4F3EF]">commit_workspace_revision</code>.
                </span>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-[#F4F3EF]">Context Layer</span>
                <span className="text-[#9B9DA6]">
                  Per-device workflow stage, widget selection, unsaved drafts, filters, AST formula scratchpad, and Publish wizard state tracked via monotonic sequence numbers.
                </span>
              </div>
              <div className="grid grid-cols-[140px_1fr] gap-4 py-3.5">
                <span className="font-mono-head font-semibold text-[#E85D3F]">Outbox &amp; Resume</span>
                <span className="text-[#9B9DA6]">
                  Idempotent mutation queue with <code className="font-code text-[#F4F3EF]">operationId</code> deduplication, field-level three-way merge on stale bases, and transparent Reconstruction Reports.
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#272932] bg-[#121317] p-6">
            <h2 className="font-mono-head text-sm font-semibold text-[#F4F3EF]">
              Verified Recovery Guarantees
            </h2>
            <ul className="mt-4 space-y-3 text-xs text-[#9B9DA6]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>Reconstructs missing widgets gracefully without crashing when returning after schema edits.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>Adapts desktop floating inspectors to mobile bottom sheets automatically on cross-device handoff.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>Locks document mutations on server Viewer downgrades while preserving uncommitted drafts locally.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#30A46C]" aria-hidden="true" />
                <span>QR handoff links let a nearby tablet or phone jump straight into your active workspace session.</span>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
