import { ArrowRight, History, Laptop, Settings } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function DashboardHomePage() {
  const {
    workspaceId,
    document,
    context,
    localRevision,
    serverRevision,
    outbox,
    contextSync,
    remoteDevices,
    deviceId,
    loadWorkspace,
  } = useSyncWaveStore();

  useEffect(() => {
    void loadWorkspace(DEMO_WORKSPACE_ID);
  }, [loadWorkspace]);

  const otherDevices = remoteDevices.filter((d) => d.deviceId !== deviceId);

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <ContinuityRail />

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-mono-head text-2xl font-bold text-white">
              Workspaces
            </h1>
            <p className="text-xs text-[#94A3B8]">
              Select a workspace to resume its exact workflow stage, drafts, and pending operations.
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

        <article className="rounded-xl border border-[#2A3752] bg-[#161F33] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono-head text-lg font-semibold text-white">
                  {document.title}
                </h2>
                <span className="rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                  Stage: {context.workflowStage}
                </span>
              </div>
              <p className="text-xs text-[#94A3B8] tabular-nums">
                Local rev #{localRevision} · Cloud rev #{serverRevision} · Document outbox:{" "}
                {outbox.length} · Context seq: {contextSync?.contextSeq ?? context.seq} (
                {contextSync?.contextDirty ? "dirty" : "clean"})
              </p>
              {otherDevices.length > 0 && (
                <p className="text-xs text-amber-300">
                  Other devices:{" "}
                  {otherDevices
                    .map(
                      (d) =>
                        `${d.deviceName} (last seen ${new Date(d.lastSeenAt).toLocaleTimeString()}, last reported ${d.lastReportedPendingDocs ?? "unknown"} doc pending)`
                    )
                    .join(" · ")}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link to={`/app/recovery/${workspaceId}`}>
                <TactileButton variant="secondary" size="md">
                  <History className="h-4 w-4" aria-hidden="true" />
                  Recovery Centre
                </TactileButton>
              </Link>
              <Link to={`/app/workspaces/${workspaceId}`}>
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
