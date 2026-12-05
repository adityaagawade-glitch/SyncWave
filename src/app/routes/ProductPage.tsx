import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, CloudOff, Laptop, Layers, Tablet } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";

const CONTEXT_EXAMPLES = [
  { label: "Navigation", body: "Remember the active route and workspace." },
  { label: "Workflow", body: "Preserve which stage or step was active." },
  { label: "Selection", body: "Identify the selected component and inspector panel." },
  { label: "Drafts", body: "Preserve supported unfinished calculations and edits." },
  { label: "Interface", body: "Remember relevant filters, canvas position and zoom." },
];

export function ProductPage() {
  return (
    <PublicLayout
      title="Product — Discover SyncWave Workflow Continuity"
      description="Discover how SyncWave preserves workspace context, manages local changes and helps reconstruct unfinished workflows across devices."
    >
      {/* HERO */}
      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-[1240px]">
          <p className="silver-glass-pill mb-5 inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
            THE SYNCWAVE PLATFORM
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl sm:leading-[1.08]">
            A better way to continue where you left off.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            SyncWave brings together workspace persistence, context awareness, device synchronization
            and recovery into one workflow continuity experience. Your work is not just a document.
            It is an active process with decisions, selections, drafts and progress.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Launch SyncWave
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/how-it-works"
              className="silver-glass inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium text-[#F2F3F5] transition-colors hover:bg-[rgba(191,198,209,0.10)]"
            >
              See How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 1 — THE WORKSPACE */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5]">
              One place for your active work.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A4ABB5]">
              Manage your active workspaces, identify their current stage and quickly return to
              unfinished sessions.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-[#A4ABB5]">
              {[
                "Workspace list with active revision status",
                "Last active device identification",
                "Current workflow stage (Data / Layout / Publish)",
                "Pending local changes count",
                "Recovery status & Continue Working action",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8F34A]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="silver-glass-elevated rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(191,198,209,0.16)] pb-3">
              <div>
                <p className="text-sm font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>
                <p className="text-xs text-[#A4ABB5]">Last active device: Laptop Browser</p>
              </div>
              <span className="rounded-full bg-[#EAB45B]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#EAB45B]">
                1 pending local change
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#A4ABB5]">
                <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C] px-2.5 py-1 text-[#F2F3F5]">
                  Stage: Data
                </span>
                <span>5 widgets</span>
              </div>
              <Link
                to={`/app/w/${DEMO_WORKSPACE_ID}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C65A35] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D46B47]"
              >
                Continue Working
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — CONTEXT ENGINE */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5]">
            Preserve the details that make work yours.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            SyncWave captures meaningful working context so that returning to a session feels like
            continuing, not restarting.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CONTEXT_EXAMPLES.map((item) => (
              <div key={item.label} className="silver-glass rounded-xl p-5">
                <Layers className="h-4 w-4 text-[#C65A35]" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-semibold text-[#F2F3F5]">{item.label}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A4ABB5]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 — LOCAL-FIRST ENGINE */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5]">
            Your work comes first. Connectivity comes second.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            SyncWave is designed around local-first persistence. Changes are preserved locally
            before cloud synchronization is attempted. When connectivity is unavailable, supported
            changes remain queued until synchronization can resume.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="silver-glass rounded-xl p-5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#A4ABB5]" />
              <h3 className="mt-3 text-sm font-semibold text-[#F2F3F5]">Saved locally</h3>
              <p className="mt-1.5 text-xs text-[#A4ABB5]">
                Persisted immediately to browser IndexedDB.
              </p>
            </div>
            <div className="silver-glass rounded-xl p-5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#EAB45B]" />
              <h3 className="mt-3 text-sm font-semibold text-[#F2F3F5]">Waiting to synchronize</h3>
              <p className="mt-1.5 text-xs text-[#A4ABB5]">
                Queued safely in the local outbox while offline.
              </p>
            </div>
            <div className="silver-glass rounded-xl p-5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#B8F34A]" />
              <h3 className="mt-3 text-sm font-semibold text-[#F2F3F5]">
                Successfully synchronized
              </h3>
              <p className="mt-1.5 text-xs text-[#A4ABB5]">
                Confirmed cloud revision across authenticated devices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 & 5 — RECOVERY CENTRE + DEVICE CONTINUITY */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-2">
          <div className="silver-glass-elevated rounded-2xl p-6 space-y-4">
            <CloudOff className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#F2F3F5]">
              Your previous session, within reach.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              Understand what was preserved, review previous checkpoints and return to the workspace
              you were working on — with source device, workflow stage, pending changes, and
              recovery actions clearly presented.
            </p>
            <Link
              to={`/app/w/${DEMO_WORKSPACE_ID}/recovery`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C65A35] hover:underline"
            >
              Explore Recovery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="silver-glass-elevated rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-[#A4ABB5]">
              <Laptop className="h-5 w-5" aria-hidden="true" />
              <Tablet className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-bold text-[#F2F3F5]">
              Move between devices. Keep your context.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              Sign in independently on your devices and retrieve the latest authorized synchronized
              workspace. A laptop and tablet can display the same workspace while adapting their
              interfaces to different screen sizes.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 6 — FINAL CTA */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5]">
            Keep your progress moving.
          </h2>
          <p className="mt-3 text-base text-[#A4ABB5]">
            Experience a workspace designed around continuity.
          </p>
          <div className="mt-7">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Launch SyncWave
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
