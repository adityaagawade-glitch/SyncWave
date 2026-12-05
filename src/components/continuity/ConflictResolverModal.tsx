import { AlertTriangle, Check, GitMerge } from "lucide-react";
import { useState } from "react";
import { ScrollFadeList } from "@/components/ui/ScrollFadeList";
import { TactileButton } from "@/components/ui/TactileButton";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ConflictResolverModal() {
  const { conflicts, resolveConflict } = useSyncWaveStore();
  const active = conflicts[0];
  const [submitting, setSubmitting] = useState(false);

  if (!active) return null;

  const handleResolve = async (mode: "local" | "remote" | "merged") => {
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Resolve Document Revision Conflict"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="glass-modal z-[90] flex max-h-[88vh] w-full max-w-3xl flex-col rounded-xl border-[#F07178]/45">
        <div className="flex items-center justify-between border-b border-[rgba(191,198,209,0.18)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#E5484D]" aria-hidden="true" />
            <div>
              <h2 className="font-mono-head text-base font-semibold text-[#F5F7FA]">
                Revision Conflict Detected
              </h2>
              <p className="text-xs text-[#BFC6D1] tabular-nums">
                Your edit expected rev #{active.baseRevision}, but cloud is at rev #{active.remoteRevision}.
              </p>
            </div>
          </div>
        </div>

        <ScrollFadeList className="flex-1 space-y-4 p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-3">
              <div className="text-xs font-semibold text-[#F5F7FA]">Your Local Version</div>
              <div className="mt-1 text-xs text-[#BFC6D1]">
                Title: <strong className="text-[#F5F7FA]">{active.local.title}</strong> ·{" "}
                {active.local.widgets.length} widgets
              </div>
            </div>
            <div className="rounded-lg border border-[#E59A2B]/40 bg-[#18191F] p-3">
              <div className="text-xs font-semibold text-[#F5C065]">Cloud Version (Rev #{active.remoteRevision})</div>
              <div className="mt-1 text-xs text-[#BFC6D1]">
                Title: <strong className="text-[#F5F7FA]">{active.remote.title}</strong> ·{" "}
                {active.remote.widgets.length} widgets
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#BFC6D1]">
              Detected Conflict Paths ({active.conflicts.length})
            </h3>
            {active.conflicts.length === 0 ? (
              <p className="rounded-lg border border-[#B8F34A]/40 bg-[#B8F34A]/10 p-3 text-xs text-[#6CD4A0]">
                Non-overlapping changes can be cleanly auto-merged without losing any edits.
              </p>
            ) : (
              <ul className="space-y-2">
                {active.conflicts.map((c) => (
                  <li
                    key={c.path}
                    className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#F5F7FA]">{c.message}</span>
                      <code className="font-code text-[11px] text-[#F58A8E]">{c.kind}</code>
                    </div>
                    <div className="mt-2 grid grid-cols-1 gap-2 text-[11px] text-[#BFC6D1] sm:grid-cols-3">
                      <div className="rounded bg-[#090A0C] p-2">
                        <span className="block text-[#676973]">Base</span>
                        <code className="font-code break-all">{JSON.stringify(c.baseValue)}</code>
                      </div>
                      <div className="rounded bg-[#090A0C] p-2">
                        <span className="block text-[#F5F7FA]">Local</span>
                        <code className="font-code break-all">{JSON.stringify(c.localValue)}</code>
                      </div>
                      <div className="rounded bg-[#090A0C] p-2">
                        <span className="block text-[#F5C065]">Cloud</span>
                        <code className="font-code break-all">{JSON.stringify(c.remoteValue)}</code>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ScrollFadeList>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[rgba(191,198,209,0.18)] px-5 py-3">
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
            Keep My Local Version
          </TactileButton>
          <TactileButton
            size="sm"
            variant="primary"
            disabled={submitting}
            onClick={() => void handleResolve("merged")}
          >
            <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
            {active.conflicts.length === 0 ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Apply Clean Auto-Merge
              </>
            ) : (
              "Apply Merged & Commit New Revision"
            )}
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
