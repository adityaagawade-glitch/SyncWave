import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";

const FEATURE_BLOCKS = [
  {
    num: "01",
    label: "CONTEXT AWARENESS",
    title: "Remember more than the document.",
    bullets: [
      "Navigation state & active workspace",
      "Selected components & editing panels",
      "Draft information & temporary calculations",
      "Applied filters",
    ],
  },
  {
    num: "02",
    label: "CROSS-DEVICE RECOVERY",
    title: "Continue beyond one screen.",
    bullets: [
      "Retrieve synchronized working context from another authenticated device",
      "Adapt interface layout to the new screen while preserving workflow",
    ],
  },
  {
    num: "03",
    label: "OFFLINE CONTINUITY",
    title: "An interruption shouldn't erase your local progress.",
    bullets: [
      "Preserve supported changes locally when the network is unavailable",
      "Keep pending changes in a durable IndexedDB outbox until sync resumes",
    ],
  },
  {
    num: "04",
    label: "REVISION HISTORY",
    title: "Understand how your workspace changed.",
    bullets: [
      "Track committed versions of workspace documents",
      "Identify previous states and provide recovery points",
    ],
  },
  {
    num: "05",
    label: "CONFLICT RESOLUTION",
    title: "Protect changes made across devices.",
    bullets: [
      "Detect when two devices attempt to update the same base revision",
      "Preserve competing versions and support deliberate resolution",
    ],
  },
  {
    num: "06",
    label: "DEVICE MANAGEMENT",
    title: "Know where your work is happening.",
    bullets: [
      "Identify registered devices and their relevant workspace activity",
      "Support independent authentication and controlled device access",
    ],
  },
  {
    num: "07",
    label: "WORKFLOW RESTORATION",
    title: "Return to the stage you were working on.",
    bullets: [
      "Active stage, selected widget & current inspector tab",
      "Formula scratchpad draft & publishing progress",
    ],
  },
  {
    num: "08",
    label: "ACCESS CONTROL",
    title: "Continuity with controlled access.",
    bullets: [
      "Workspace permission roles for owners, editors and viewers",
      "Enforced via Supabase authentication and row-level policies",
    ],
  },
];

export function FeaturesPage() {
  return (
    <PublicLayout
      title="SyncWave Features — Workflow Recovery Across Devices"
      description="Explore SyncWave features for working context, local persistence, cross-device recovery, revisions, synchronization and conflict handling."
    >
      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-[1240px]">
          <p className="silver-glass-pill mb-5 inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
            DESIGNED FOR UNINTERRUPTED WORK
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl">
            Your workspace has more context than you think.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            From unfinished calculations to active workflow stages, SyncWave is designed to preserve
            the details that help you continue working.
          </p>
        </div>
      </section>

      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-5 md:grid-cols-2">
          {FEATURE_BLOCKS.map((feat) => (
            <div key={feat.num} className="silver-glass rounded-2xl p-6">
              <span className="font-mono text-xs font-semibold text-[#C65A35]">
                {feat.num} — {feat.label}
              </span>
              <h2 className="mt-3 text-xl font-bold text-[#F2F3F5]">{feat.title}</h2>
              <ul className="mt-4 space-y-2 text-sm text-[#A4ABB5]">
                {feat.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#C65A35]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-[#F2F3F5]">Less reconstructing. More doing.</h2>
          <div className="mt-7">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-[#C65A35] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#D46B47]"
            >
              Explore SyncWave
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
