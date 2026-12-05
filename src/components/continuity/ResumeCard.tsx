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
        <div className="flex flex-col gap-3 rounded-xl border border-blue-500/45 bg-[#161F33] p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                {resumePlan.selectedContextSyncedToCloud ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Cloud-synchronized context
                  </>
                ) : (
                  <>
                    <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Local device context (not yet in cloud)
                  </>
                )}
              </span>
              <span className="text-xs text-[#94A3B8]">
                Captured from {sourceDevice}
              </span>
            </div>

            <h2 className="font-mono-head text-sm font-semibold text-white text-balance">
              You were editing &ldquo;{document.title}&rdquo; on {sourceDevice}, at the{" "}
              <span className="text-blue-300">{context.workflowStage}</span> stage
              {draftCount > 0 ? `, with ${draftCount} uncommitted draft(s).` : "."}
            </h2>

            <p className="text-xs leading-relaxed text-[#94A3B8] text-pretty">
              {summaryParts.length > 0
                ? summaryParts.join(" · ")
                : "Previous working context is validated and ready to reconstruct."}
            </p>

            {resumePlan.pendingElsewhere.length > 0 && (
              <p className="inline-flex items-center gap-1.5 text-xs text-amber-300">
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
