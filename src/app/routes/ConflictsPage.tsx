import { AlertTriangle, ArrowLeft, CheckCircle2, Clock3, GitMerge, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ConflictsPage() {
  const { workspaceId } = useParams();
  const targetId = workspaceId ?? DEMO_WORKSPACE_ID;
  const {
    conflicts,
    outbox,
    contextSync,
    serverRevision,
    localRevision,
    lastSyncError,
    simulatedOffline,
    browserOnline,
    user,
    loadWorkspace,
    resolveConflict,
    drainSyncQueues,
  } = useSyncWaveStore();
  const [submitting, setSubmitting] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    void loadWorkspace(targetId);
  }, [loadWorkspace, targetId]);

  const active = conflicts[0];
  const isOffline = simulatedOffline || !browserOnline;
  const hasPendingDoc = outbox.length > 0;
  const hasPendingCtx = Boolean(contextSync?.contextDirty);

  const handleRetrySync = async () => {
    setRetrying(true);
    try {
      await drainSyncQueues();
    } finally {
      setRetrying(false);
    }
  };

  const handleResolve = async (mode: "local" | "remote" | "merged") => {
    if (!active) return;
    setSubmitting(true);
    try {
      const chosen =
        mode === "local"
          ? active.local
          : mode === "remote"
          ? active.remote
          : active.autoMerged;
      await resolveConflict(active.id, chosen);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F5F7FA] pb-16">
      <ContinuityRail />

      <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        <div className="flex items-center gap-3">
          <Link to={`/app/w/${targetId}`}>
            <TactileButton size="sm" variant="secondary">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Studio
            </TactileButton>
          </Link>
          <div>
            <h1 className="font-mono-head text-lg font-bold tracking-tight text-[#F5F7FA]">
              Conflict Resolution
            </h1>
            <p className="text-xs text-[#BFC6D1]">
              Compare divergent revisions side-by-side and commit a unified state without silent overwrites.
            </p>
          </div>
        </div>

        {!active ? (
          <div className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-8 text-center space-y-3">
            {lastSyncError ? (
              <>
                <AlertTriangle className="mx-auto h-7 w-7 text-[#F07178]" aria-hidden="true" />
                <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
                  No detected conflicts · Cloud sync error
                </h2>
                <p className="mx-auto max-w-lg text-xs text-[#F07178]">{lastSyncError}</p>
                <p className="text-xs text-[#BFC6D1]">
                  Local revision #{localRevision} ({outbox.length} queued commit(s)) remains safely preserved in IndexedDB.
                </p>
              </>
            ) : hasPendingDoc || hasPendingCtx ? (
              <>
                <Clock3 className="mx-auto h-7 w-7 text-[#EAB45B]" aria-hidden="true" />
                <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
                  No detected conflicts — {outbox.length > 0 ? `${outbox.length} pending commit(s)` : "working context"} awaiting cloud sync
                </h2>
                <p className="mx-auto max-w-lg text-xs text-[#BFC6D1] tabular-nums">
                  Local revision #{localRevision} vs latest cloud revision #{serverRevision}. Sync the pending queue before assuming cloud alignment.
                </p>
              </>
            ) : !user || !isSupabaseConfigured ? (
              <>
                <CheckCircle2 className="mx-auto h-7 w-7 text-[#BFC6D1]" aria-hidden="true" />
                <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
                  No active conflicts (Local-only mode)
                </h2>
                <p className="text-xs text-[#BFC6D1]">
                  Edits are checkpointed locally in IndexedDB at revision #{localRevision}. Sign in to compare against cloud revisions.
                </p>
              </>
            ) : serverRevision === 0 ? (
              <>
                <Clock3 className="mx-auto h-7 w-7 text-[#EAB45B]" aria-hidden="true" />
                <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
                  No detected conflicts · Awaiting initial cloud revision
                </h2>
                <p className="mx-auto max-w-lg text-xs text-[#BFC6D1] tabular-nums">
                  This workspace is on local revision #{localRevision} and has no committed cloud revision yet (#0).
                </p>
              </>
            ) : (
              <>
                <CheckCircle2 className="mx-auto h-7 w-7 text-[#B8F34A]" aria-hidden="true" />
                <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
                  Aligned with cloud revision #{serverRevision}
                </h2>
                <p className="text-xs text-[#BFC6D1]">
                  No divergent commits detected. Local workspace matches cloud revision #{serverRevision}.
                </p>
              </>
            )}

            {user && isSupabaseConfigured && !isOffline && (hasPendingDoc || hasPendingCtx || Boolean(lastSyncError)) && (
              <div className="pt-2 flex justify-center">
                <TactileButton
                  size="sm"
                  variant="primary"
                  disabled={retrying}
                  onClick={() => void handleRetrySync()}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} aria-hidden="true" />
                  {retrying ? "Syncing…" : "Retry Cloud Sync"}
                </TactileButton>
              </div>
            )}
          </div>
        ) : (
          <section className="rounded-xl border border-[#E5484D]/40 bg-[#090A0C] p-6 space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-4">
                <div className="text-xs font-semibold text-[#F5F7FA]">Your Local Version</div>
                <div className="mt-1 text-xs text-[#BFC6D1] tabular-nums">
                  Title: <strong className="text-[#F5F7FA]">{active.local.title}</strong> ·{" "}
                  {active.local.widgets.length} widgets
                </div>
              </div>
              <div className="rounded-lg border border-[#E59A2B]/40 bg-[#18191F] p-4">
                <div className="text-xs font-semibold text-[#F5C065]">
                  Cloud Version (Rev #{active.remoteRevision})
                </div>
                <div className="mt-1 text-xs text-[#BFC6D1] tabular-nums">
                  Title: <strong className="text-[#F5F7FA]">{active.remote.title}</strong> ·{" "}
                  {active.remote.widgets.length} widgets
                </div>
              </div>
            </div>

            {active.conflicts.length > 0 && (
              <ul className="space-y-2.5">
                {active.conflicts.map((c) => (
                  <li
                    key={c.path}
                    className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#F5F7FA]">{c.message}</span>
                      <code className="font-code text-[11px] text-[#F58A8E]">{c.kind}</code>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 text-[11px] text-[#BFC6D1] sm:grid-cols-3">
                      <div className="rounded bg-[#090A0C] p-2.5">
                        <span className="block text-[#676973]">Base</span>
                        <code className="font-code break-all">{JSON.stringify(c.baseValue)}</code>
                      </div>
                      <div className="rounded bg-[#090A0C] p-2.5">
                        <span className="block text-[#F5F7FA]">Local</span>
                        <code className="font-code break-all">{JSON.stringify(c.localValue)}</code>
                      </div>
                      <div className="rounded bg-[#090A0C] p-2.5">
                        <span className="block text-[#F5C065]">Cloud</span>
                        <code className="font-code break-all">{JSON.stringify(c.remoteValue)}</code>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[rgba(191,198,209,0.18)] pt-4">
              <TactileButton
                size="sm"
                variant="secondary"
                disabled={submitting}
                onClick={() => void handleResolve("remote")}
              >
                Keep Cloud (#{active.remoteRevision})
              </TactileButton>
              <TactileButton
                size="sm"
                variant="secondary"
                disabled={submitting}
                onClick={() => void handleResolve("local")}
              >
                Keep My Local
              </TactileButton>
              <TactileButton
                size="sm"
                variant="primary"
                disabled={submitting}
                onClick={() => void handleResolve("merged")}
              >
                <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
                Apply Auto-Merge
              </TactileButton>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
