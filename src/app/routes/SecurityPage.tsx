import { Link } from "react-router-dom";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { PublicLayout } from "@/components/public/PublicLayout";

export function SecurityPage() {
  return (
    <PublicLayout
      title="SyncWave Security — Access and Workspace Protection"
      description="Learn how SyncWave approaches authentication, device identity, workspace permissions and controlled synchronization."
    >
      <section className="px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="mx-auto max-w-[1240px]">
          <p className="silver-glass-pill mb-5 inline-flex rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A4ABB5]">
            SECURITY &amp; CONTROL
          </p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#F2F3F5] sm:text-5xl">
            Your continuity. Your control.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A4ABB5]">
            Your workspaces and working sessions remain associated with the right account and the
            right permissions. SyncWave is designed around controlled identity, workspace
            authorization and independent device sessions.
          </p>
        </div>
      </section>

      {/* SECTION 1 & 2 */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-2">
          <div className="silver-glass rounded-2xl p-6 space-y-3">
            <Lock className="h-5 w-5 text-[#A4ABB5]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#F2F3F5]">
              Every device has its own authenticated session.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              Each device signs into the user&apos;s account independently via Supabase Auth.
              SyncWave does not transfer authentication credentials between devices to restore
              workspace context.
            </p>
          </div>

          <div className="silver-glass rounded-2xl p-6 space-y-3">
            <ShieldCheck className="h-5 w-5 text-[#A4ABB5]" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-[#F2F3F5]">
              The right access for the right person.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              Roles are enforced through server-side Supabase authorization and row-level policies,
              not only frontend interface controls:
            </p>
            <ul className="space-y-1.5 text-sm text-[#A4ABB5]">
              <li>
                <strong className="text-[#F2F3F5]">Owner:</strong> Manage the workspace and its
                membership.
              </li>
              <li>
                <strong className="text-[#F2F3F5]">Editor:</strong> Modify and commit permitted
                workspace changes.
              </li>
              <li>
                <strong className="text-[#F2F3F5]">Viewer:</strong> Access permitted workspace
                information without making changes.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION 3 & 4 */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1240px] gap-6 lg:grid-cols-2">
          <div className="silver-glass-elevated rounded-2xl p-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F2F3F5]">
              Workspace access should be intentional.
            </h2>
            <ul className="space-y-2 text-sm text-[#A4ABB5]">
              <li>Authenticated requests</li>
              <li>Workspace membership &amp; invite codes</li>
              <li>Database-level row authorization</li>
              <li>Controlled revision operations</li>
              <li>Scoped device access</li>
            </ul>
          </div>

          <div className="silver-glass-elevated rounded-2xl p-6 space-y-3">
            <h2 className="text-xl font-bold text-[#F2F3F5]">
              Understand where your changes live.
            </h2>
            <p className="text-sm leading-relaxed text-[#A4ABB5]">
              SyncWave never represents an offline-only local draft as already available in the
              cloud:
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 text-[#A4ABB5]">
                Locally saved
              </div>
              <div className="rounded-lg border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 text-[#EAB45B]">
                Waiting to synchronize
              </div>
              <div className="rounded-lg border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 text-[#B8F34A]">
                Successfully synchronized
              </div>
              <div className="rounded-lg border border-[rgba(191,198,209,0.16)] bg-[#090A0C] p-3 text-[#F07178]">
                Conflicted
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 & 6 */}
      <section className="border-t border-[rgba(191,198,209,0.14)] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-[#F2F3F5]">Work continuously. Stay in control.</h2>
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
