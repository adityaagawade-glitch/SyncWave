import { AlertTriangle, CheckCircle2, Info, SlidersHorizontal, X } from "lucide-react";
import { ScrollFadeList } from "@/components/ui/ScrollFadeList";
import { TactileButton } from "@/components/ui/TactileButton";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ReconstructionReport() {
  const { resumePlan, showReconstructionReport, setShowReconstructionReport } =
    useSyncWaveStore();

  if (!showReconstructionReport) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Reconstruction Report"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-[#393C48] bg-[#121317] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#272932] px-5 py-4">
          <div>
            <h2 className="font-mono-head text-base font-semibold text-[#F4F3EF]">
              Reconstruction Report
            </h2>
            <p className="text-xs text-[#9B9DA6]">
              Deterministic audit of restored, adapted, dropped, and device-pending context.
            </p>
          </div>
          <TactileButton
            size="sm"
            variant="ghost"
            aria-label="Close Reconstruction Report"
            onClick={() => setShowReconstructionReport(false)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </TactileButton>
        </div>

        <ScrollFadeList className="flex-1 space-y-5 p-5">
          {!resumePlan ? (
            <p className="text-sm text-[#9B9DA6]">
              No prior context snapshot has been reconstructed in this session yet.
            </p>
          ) : (
            <>
              {/* Restored */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#30A46C]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Restored ({resumePlan.applied.length})
                </h3>
                {resumePlan.applied.length === 0 ? (
                  <p className="text-xs text-[#676973]">No restored items.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {resumePlan.applied.map((item) => (
                      <li
                        key={item.code + item.field}
                        className="rounded-lg border border-[#272932] bg-[#18191F] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#F4F3EF]">{item.label}</span>
                          <code className="font-code text-[11px] text-[#676973]">{item.code}</code>
                        </div>
                        <p className="mt-0.5 text-[#9B9DA6]">{item.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Adapted */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F4F3EF]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#E85D3F]" aria-hidden="true" />
                  Adapted ({resumePlan.adapted.length})
                </h3>
                {resumePlan.adapted.length === 0 ? (
                  <p className="text-xs text-[#676973]">No adaptations needed.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {resumePlan.adapted.map((item) => (
                      <li
                        key={item.code + item.field}
                        className="rounded-lg border border-[#393C48] bg-[#18191F] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#F4F3EF]">{item.label}</span>
                          <code className="font-code text-[11px] text-[#E85D3F]">{item.code}</code>
                        </div>
                        <p className="mt-0.5 text-[#9B9DA6]">{item.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Dropped & Warnings */}
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C065]">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Not restored / revalidated ({resumePlan.dropped.length + resumePlan.warnings.length})
                </h3>
                {resumePlan.dropped.length + resumePlan.warnings.length === 0 ? (
                  <p className="text-xs text-[#676973]">No dropped items or warnings.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {[...resumePlan.dropped, ...resumePlan.warnings].map((item) => (
                      <li
                        key={item.code + item.field}
                        className="rounded-lg border border-[#E59A2B]/35 bg-[#E59A2B]/10 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#F5C065]">{item.label}</span>
                          <code className="font-code text-[11px] text-[#F5C065]/80">{item.code}</code>
                        </div>
                        <p className="mt-0.5 text-[#F4F3EF]">{item.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Other devices (Last reported) */}
              {resumePlan.pendingElsewhere.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9B9DA6]">
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    Other devices (last reported)
                  </h3>
                  <ul className="space-y-1.5">
                    {resumePlan.pendingElsewhere.map((d) => (
                      <li
                        key={d.deviceId}
                        className="rounded-lg border border-[#272932] bg-[#18191F] px-3 py-2 text-xs text-[#D8D7D1]"
                      >
                        {d.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </ScrollFadeList>

        <div className="flex justify-end border-t border-[#272932] px-5 py-3">
          <TactileButton
            variant="primary"
            size="sm"
            onClick={() => setShowReconstructionReport(false)}
          >
            Done
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
