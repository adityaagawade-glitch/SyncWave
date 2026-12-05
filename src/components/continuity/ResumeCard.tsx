import { ArrowRight, CheckCircle2, CloudOff, Info } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { TactileButton } from "@/components/ui/TactileButton";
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
        initial={{ opacity: 0, y: -10, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.99 }}
        transition={{ type: "spring", stiffness: 380, damping: 32, bounce: 0 }}
        className="mx-auto mt-3 max-w-[1600px] px-4"
      >
        <div className="flex flex-col gap-3 rounded-xl border border-[#E85D3F]/45 bg-[#121317] p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  resumePlan.selectedContextSyncedToCloud
                    ? "bg-[#30A46C]/15 text-[#6CD4A0]"
                    : "bg-[#E59A2B]/15 text-[#F5C065]"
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
              <span className="text-xs text-[#9B9DA6]">
                From {sourceDevice}
              </span>
            </div>

            <h2 className="font-mono-head text-sm font-semibold text-[#F4F3EF] text-balance">
              You were editing &ldquo;{document.title}&rdquo; on {sourceDevice}, at the{" "}
              <span className="text-[#E85D3F]">{context.workflowStage}</span> stage
              {draftCount > 0 ? `, with ${draftCount} uncommitted draft(s).` : "."}
            </h2>

            <div className="flex flex-wrap gap-1.5 text-[11px]">
              <span className="rounded border border-[#272932] bg-[#18191F] px-2 py-0.5 text-[#F4F3EF]">
                Stage: {context.workflowStage}
              </span>
              {selectedWidget && (
                <span className="rounded border border-[#272932] bg-[#18191F] px-2 py-0.5 text-[#F4F3EF]">
                  Widget: {selectedWidget.title}
                </span>
              )}
              {filterRegion && filterRegion !== "All" && (
                <span className="rounded border border-[#272932] bg-[#18191F] px-2 py-0.5 text-[#F4F3EF]">
                  Region: {filterRegion}
                </span>
              )}
              {filterRange && filterRange !== "Q4 Full" && (
                <span className="rounded border border-[#272932] bg-[#18191F] px-2 py-0.5 text-[#F4F3EF]">
                  Range: {filterRange}
                </span>
              )}
              {context.formulaScratchpad?.expression && (
                <span className="rounded border border-[#272932] bg-[#18191F] px-2 py-0.5 font-code text-[#6CD4A0]">
                  fx: {context.formulaScratchpad.expression}
                </span>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#9B9DA6] text-pretty">
              {summaryParts.length > 0
                ? summaryParts.join(" · ")
                : "Previous working context is validated and ready to reconstruct."}
            </p>

            {resumePlan.pendingElsewhere.length > 0 && (
              <p className="inline-flex items-center gap-1.5 text-xs text-[#F5C065]">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {resumePlan.pendingElsewhere[0].message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
