import { ArrowLeft, CheckCircle2, GitMerge } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ConflictsPage() {
  const { workspaceId } = useParams();
  const targetId = workspaceId ?? DEMO_WORKSPACE_ID;
  const { conflicts, loadWorkspace, resolveConflict } = useSyncWaveStore();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void loadWorkspace(targetId);
  }, [loadWorkspace, targetId]);

  const active = conflicts[0];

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
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F3EF] pb-16">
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
            <h1 className="font-mono-head text-lg font-bold tracking-tight text-[#F4F3EF]">
              Conflict Resolution
            </h1>
            <p className="text-xs text-[#9B9DA6]">
              Compare divergent revisions side-by-side and commit a unified state without silent overwrites.
            </p>
          </div>
        </div>

        {!active ? (
          <div className="rounded-xl border border-[#272932] bg-[#121317] p-8 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#30A46C]" aria-hidden="true" />
            <h2 className="mt-3 font-mono-head text-sm font-semibold text-[#F4F3EF]">
              No active conflicts
            </h2>
            <p className="mt-1 text-xs text-[#9B9DA6]">
              Your local workspace and cloud revision history are completely aligned.
            </p>
          </div>
        ) : (
          <section className="rounded-xl border border-[#E5484D]/40 bg-[#121317] p-6 space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#272932] bg-[#18191F] p-4">
                <div className="text-xs font-semibold text-[#F4F3EF]">Your Local Version</div>
                <div className="mt-1 text-xs text-[#9B9DA6] tabular-nums">
                  Title: <strong className="text-[#F4F3EF]">{active.local.title}</strong> ·{" "}
                  {active.local.widgets.length} widgets
                </div>
              </div>
              <div className="rounded-lg border border-[#E59A2B]/40 bg-[#18191F] p-4">
                <div className="text-xs font-semibold text-[#F5C065]">
                  Cloud Version (Rev #{active.remoteRevision})
                </div>
                <div className="mt-1 text-xs text-[#9B9DA6] tabular-nums">
                  Title: <strong className="text-[#F4F3EF]">{active.remote.title}</strong> ·{" "}
                  {active.remote.widgets.length} widgets
                </div>
              </div>
            </div>

            {active.conflicts.length > 0 && (
              <ul className="space-y-2.5">
                {active.conflicts.map((c) => (
                  <li
                    key={c.path}
                    className="rounded-lg border border-[#272932] bg-[#18191F] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#F4F3EF]">{c.message}</span>
                      <code className="font-code text-[11px] text-[#F58A8E]">{c.kind}</code>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2 text-[11px] text-[#9B9DA6] sm:grid-cols-3">
                      <div className="rounded bg-[#0B0B0D] p-2.5">
                        <span className="block text-[#676973]">Base</span>
                        <code className="font-code break-all">{JSON.stringify(c.baseValue)}</code>
                      </div>
                      <div className="rounded bg-[#0B0B0D] p-2.5">
                        <span className="block text-[#F4F3EF]">Local</span>
                        <code className="font-code break-all">{JSON.stringify(c.localValue)}</code>
                      </div>
                      <div className="rounded bg-[#0B0B0D] p-2.5">
                        <span className="block text-[#F5C065]">Cloud</span>
                        <code className="font-code break-all">{JSON.stringify(c.remoteValue)}</code>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#272932] pt-4">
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
