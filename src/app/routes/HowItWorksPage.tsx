import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";

const RESTORATION_SEQUENCE = [
  "Authenticate",
  "Identify device",
  "Load workspace permissions",
  "Retrieve authorized checkpoint",
  "Validate saved context",
  "Restore supported drafts",
  "Reconstruct workflow",
  "Resume working",
];

export function HowItWorksPage() {
  return (
    <PublicLayout
      title="How SyncWave Works — Capture, Sync and Restore"
      description="Understand how SyncWave captures working context, preserves offline changes and reconstructs workflows across devices."
    >
      {/* HERO */}
      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-[1240px]">
          <p className="silver-glass-pill mb-5 inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
            UNDER THE HOOD
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl">
            From interruption to continuation.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            SyncWave connects local persistence, cloud synchronization and context reconstruction to
            help your workflows survive interruptions.
          </p>
        </div>
      </section>

      {/* CAPTURE + LOCAL + CLOUD */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-3">
          <div className="silver-glass rounded-2xl p-6">
            <span className="font-mono text-xs font-semibold text-[#C65A35]">01 — CAPTURE</span>
            <h2 className="mt-3 text-xl font-bold text-[#F2F3F5]">First, remember what matters.</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">
              SyncWave distinguishes between workspace content, working context and pending changes —
              capturing active workspace, route, workflow stage, selected widget, unsaved formula,
              filters, and canvas position.
            </p>
          </div>

          <div className="silver-glass rounded-2xl p-6">
            <span className="font-mono text-xs font-semibold text-[#C65A35]">
              02 — LOCAL PERSISTENCE
            </span>
            <h2 className="mt-3 text-xl font-bold text-[#F2F3F5]">
              Keep working, even without a connection.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">
              Local persistence protects supported changes against browser refreshes and network
              failures. The local outbox tracks operations as Saved locally, Pending synchronization,
              or Synchronization completed.
            </p>
          </div>

          <div className="silver-glass rounded-2xl p-6">
            <span className="font-mono text-xs font-semibold text-[#C65A35]">
              03 — CLOUD SYNCHRONIZATION
            </span>
            <h2 className="mt-3 text-xl font-bold text-[#F2F3F5]">
              Bring your devices onto the same page.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A4ABB5]">
              Once authenticated and connected, your device synchronizes authorized workspace
              changes with Supabase while revision tracking identifies whether a device holds the
              latest server version.
            </p>
          </div>
        </div>
      </section>

      {/* RESTORATION SEQUENCE */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1240px]">
          <h2 className="text-3xl font-bold tracking-tight text-[#F2F3F5]">
            Return to the work, not the beginning.
          </h2>
          <p className="mt-4 max-w-2xl text-base text-[#A4ABB5]">
            When opening a workspace again, SyncWave retrieves the latest available authorized data
            and context, validates the saved state and reconstructs the relevant interface.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RESTORATION_SEQUENCE.map((step, idx) => (
              <div key={step} className="silver-glass rounded-xl p-4">
                <span className="font-mono text-xs font-semibold text-[#C65A35]">
                  0{idx + 1}
                </span>
                <p className="mt-2 text-sm font-medium text-[#F2F3F5]">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONFLICT HANDLING + DEVICE ADAPTATION */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-2">
          <div className="silver-glass-elevated rounded-2xl p-6 space-y-3">
            <h2 className="text-2xl font-bold text-[#F2F3F5]">
              When changes collide, preserve both sides.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              Two devices may work on the same workspace independently. When incompatible revisions
              are detected, SyncWave preserves original and incoming revisions side by side with a
              conflict indicator and explicit resolution action.
            </p>
          </div>
          <div className="silver-glass-elevated rounded-2xl p-6 space-y-3">
            <h2 className="text-2xl font-bold text-[#F2F3F5]">
              Same context. A layout that fits.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              Restoring a session does not mean forcing identical screen dimensions onto every
              device. SyncWave preserves meaningful working context while adapting its interface to
              laptop, tablet, and mobile screens.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-[#F2F3F5]">See continuity in action.</h2>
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
