import { ArrowRight, CheckCircle2, CloudOff, Info } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { TactileButton } from "@/components/ui/TactileButton";
import { getWorkspaceAdapter } from "@/engine/workspace-adapter/adapters";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ResumeCard() {
  const {
    document,
    context,
    resumePlan,
    showResumeCard,
    applyResumePlan,
    setShowResumeCard,
    setShowReconstructionReport,
  } = useSyncWaveStore();

  if (!showResumeCard || !resumePlan) return null;

  const summaryParts = [
    ...resumePlan.applied.slice(0, 4).map((a) => a.message),
    ...resumePlan.adapted.slice(0, 1).map((a) => a.message),
  ];

  const draftCount = Object.keys(context.drafts).length;
  const sourceDevice = resumePlan.selectedContextDeviceName ?? "your prior session";
  const selectedId = context.selection.widgetIds[0];
  const selectedWidget = document.widgets.find((w) => w.id === selectedId);
  const filterRegion = context.navigation.filters.region;
  const filterRange = context.navigation.filters.dateRange;

  return (
    <AnimatePresence>
      <motion.section
        aria-label="Resume prior working session"
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
        className="mx-auto mt-3 max-w-[1600px] px-4"
      >
        <div className="silver-glass flex flex-col gap-3.5 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                  resumePlan.selectedContextSyncedToCloud
                    ? "bg-[#B8F34A]/12 text-[#B8F34A]"
                    : "bg-[#EAB45B]/15 text-[#EAB45B]"
                }`}
              >
                {resumePlan.selectedContextSyncedToCloud ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Cloud-synchronized context
                  </>
                ) : (
                  <>
                    <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Local device context
                  </>
                )}
              </span>
              <span className="text-[11px] text-[#A4ABB5]">
                From {sourceDevice}
              </span>
            </div>

            <h2 className="font-mono-head text-sm font-semibold text-[#F2F3F5] text-balance">
              You were editing &ldquo;{document.title}&rdquo; on {sourceDevice}.
            </h2>

            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C]/80 px-2 py-0.5 text-[#F2F3F5]">
                Stage: {context.workflowStage}
              </span>
              {selectedWidget && (
                <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C]/80 px-2 py-0.5 text-[#F2F3F5]">
                  Widget: {selectedWidget.title}
                </span>
              )}
              {filterRegion && filterRegion !== "All" && (
                <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C]/80 px-2 py-0.5 text-[#F2F3F5]">
                  Region: {filterRegion}
                </span>
              )}
              {filterRange && filterRange !== "Q4 Full" && (
                <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C]/80 px-2 py-0.5 text-[#F2F3F5]">
                  Range: {filterRange}
                </span>
              )}
              {context.formulaScratchpad?.expression && (
                <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C]/80 px-2 py-0.5 font-code text-[#A4ABB5]">
                  Formula: Preserved ({context.formulaScratchpad.expression})
                </span>
              )}
              {draftCount > 0 && (
                <span className="rounded border border-[rgba(191,198,209,0.16)] bg-[#090A0C]/80 px-2 py-0.5 text-[#EAB45B]">
                  {draftCount} uncommitted draft(s)
                </span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#A4ABB5] text-pretty">
              {getWorkspaceAdapter(document.workspaceType).summarizeContext(document, context)}
              {summaryParts.length > 0 ? ` · ${summaryParts.join(" · ")}` : ""}
            </p>

            {resumePlan.pendingElsewhere.length > 0 && (
              <p className="inline-flex items-center gap-1.5 text-xs text-[#EAB45B]">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {resumePlan.pendingElsewhere[0].message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap shrink-0">
            <TactileButton
              variant="primary"
              size="sm"
              onClick={() => void applyResumePlan()}
            >
              Continue where I left off
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </TactileButton>
            <TactileButton
              variant="secondary"
              size="sm"
              onClick={() => setShowReconstructionReport(true)}
            >
              See details
            </TactileButton>
            <TactileButton
              variant="ghost"
              size="sm"
              onClick={() => setShowResumeCard(false)}
            >
              Dismiss
            </TactileButton>
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
