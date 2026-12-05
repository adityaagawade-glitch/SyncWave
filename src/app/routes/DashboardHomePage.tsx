import { ArrowRight, History, Laptop, Settings } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { ReconstructionReport } from "@/components/continuity/ReconstructionReport";
import { ResumeCard } from "@/components/continuity/ResumeCard";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function DashboardHomePage() {
  const {
    workspaceId,
    document,
    context,
    outbox,
    remoteDevices,
    deviceId,
    loadWorkspace,
  } = useSyncWaveStore();

  useEffect(() => {
    void loadWorkspace(DEMO_WORKSPACE_ID);
  }, [loadWorkspace]);

  const otherDevices = remoteDevices.filter((d) => d.deviceId !== deviceId);
  const draftCount = Object.keys(context.drafts).length;

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F3EF]">
      <ContinuityRail />
      <ResumeCard />
      <ReconstructionReport />

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-mono-head text-2xl font-bold tracking-tight text-[#F4F3EF]">
              Workspaces
            </h1>
            <p className="text-xs text-[#9B9DA6]">
              Resume any active workspace with its stage, uncommitted drafts, and pending queue intact.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/app/devices">
              <TactileButton size="sm" variant="secondary">
                <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                Devices
              </TactileButton>
            </Link>
            <Link to="/app/settings">
              <TactileButton size="sm" variant="secondary">
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Settings
              </TactileButton>
            </Link>
          </div>
        </div>

        <article className="rounded-xl border border-[#272932] bg-[#121317] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-mono-head text-lg font-semibold text-[#F4F3EF]">
                  {document.title}
                </h2>
                <span className="rounded-full border border-[#393C48] bg-[#18191F] px-2.5 py-0.5 text-xs font-medium text-[#F4F3EF]">
                  Stage: {context.workflowStage}
                </span>
                {draftCount > 0 && (
                  <span className="rounded-full bg-[#E59A2B]/15 px-2.5 py-0.5 text-xs font-medium text-[#F5C065]">
                    {draftCount} unsaved draft(s)
                  </span>
                )}
              </div>

              <p className="text-xs text-[#9B9DA6] tabular-nums">
                {document.widgets.length} widgets · {outbox.length > 0 ? `${outbox.length} queued change(s)` : "Synced to latest state"}
              </p>

              {otherDevices.length > 0 && (
                <p className="text-xs text-[#F5C065]">
                  Changes reported on other device:{" "}
                  {otherDevices
                    .map(
                      (d) =>
                        `${d.deviceName} (${d.lastReportedPendingDocs ?? 0} pending)`
                    )
                    .join(" · ")}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link to={`/app/w/${workspaceId}/recovery`}>
                <TactileButton variant="secondary" size="md">
                  <History className="h-4 w-4" aria-hidden="true" />
                  Recovery Centre
                </TactileButton>
              </Link>
              <Link to={`/app/w/${workspaceId}`}>
                <TactileButton variant="primary" size="md">
                  Continue Working
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
