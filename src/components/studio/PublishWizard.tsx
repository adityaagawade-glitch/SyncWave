import { AlertTriangle, CheckCircle2, Copy, ExternalLink, Rocket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TactileButton } from "@/components/ui/TactileButton";
import { db, type LocalActionLedgerRow } from "@/engine/local-persistence/db";
import {
  getSafeResumeGuidance,
  loadOrCreatePublishAction,
} from "@/modules/action-ledger/action-ledger.service";
import { useSyncWaveStore } from "@/stores/syncwave-store";

const STEPS = [
  { step: 1 as const, label: "Review dashboard" },
  { step: 2 as const, label: "Validate data" },
  { step: 3 as const, label: "Configure access" },
  { step: 4 as const, label: "Publish snapshot" },
];

export function PublishWizard() {
  const {
    workspaceId,
    document: doc,
    context,
    role,
    deviceId,
    updatePublishWizard,
    publishWorkspaceDemo,
  } = useSyncWaveStore();

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [ledgerAction, setLedgerAction] = useState<LocalActionLedgerRow | null>(null);

  const wizard = context.publishWizard ?? {
    step: 1 as const,
    answers: {
      accessLevel: "workspace" as const,
      includeFormulaAudit: true,
      releaseNote: "",
      acknowledgedDemo: false,
    },
  };
  const step = wizard.step;

  useEffect(() => {
    void loadOrCreatePublishAction(
      db,
      workspaceId,
      deviceId,
      step,
      doc.publishState.status === "published"
    ).then(setLedgerAction);
  }, [workspaceId, deviceId, step, doc.publishState.status]);

  const guidance = ledgerAction ? getSafeResumeGuidance(ledgerAction) : null;
  const readOnly = role === "viewer";
  const publishedUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/view/${workspaceId}`
      : `/view/${workspaceId}`;

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(publishedUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <section
      aria-label="Publish Wizard"
      className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
            Release Publisher (Step {step} of 4)
          </h2>
          <p className="text-xs text-[#BFC6D1]">
            Progress persists across devices so you can finish publishing without losing configuration answers.
          </p>
        </div>
        {doc.publishState.status === "published" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B8F34A]/15 px-2.5 py-0.5 text-xs font-medium text-[#6CD4A0]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Published ({doc.publishState.accessLevel ?? "workspace"})
          </span>
        )}
      </div>

      {/* Action Ledger Safe Resume Status */}
      {guidance && (
        <div
          className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
            guidance.requiresVerification
              ? "border-[#EAB45B]/40 bg-[#EAB45B]/10 text-[#EAB45B]"
              : "border-[rgba(191,198,209,0.16)] bg-[#090A0C] text-[#A4ABB5]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {guidance.requiresVerification && (
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              <strong className="text-[#F2F3F5]">
                Action Ledger ({guidance.completedCount}/{guidance.totalSteps}):
              </strong>{" "}
              {guidance.message}
            </span>
          </span>
        </div>
      )}

      {/* Stepper */}
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((s) => (
          <button
            key={s.step}
            type="button"
            onClick={() => void updatePublishWizard(s.step)}
            className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
              step === s.step
                ? "border-[#C65A35]/65 bg-[#1D1E25] text-[#F5F7FA]"
                : "border-[rgba(191,198,209,0.18)] bg-[#090A0C] text-[#BFC6D1] hover:text-[#F5F7FA]"
            }`}
          >
            <span className="block font-code text-[10px] text-[#C65A35]">
              Step {s.step}
            </span>
            <span className="font-medium">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <div className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4 text-xs">
        {step === 1 && (
          <div className="space-y-2">
            <p className="text-[#F5F7FA]">
              Dashboard <strong>{doc.title}</strong> contains{" "}
              <strong className="tabular-nums">{doc.widgets.length}</strong> widgets and{" "}
              <strong className="tabular-nums">{Object.keys(context.drafts).length}</strong>{" "}
              uncommitted draft(s).
            </p>
            <label className="block pt-1">
              <span className="mb-1 block text-[#BFC6D1]">Release summary note</span>
              <input
                type="text"
                value={wizard.answers.releaseNote ?? ""}
                onChange={(e) =>
                  void updatePublishWizard(1, { releaseNote: e.target.value })
                }
                placeholder="e.g., Q4 regional targets verified"
                className="w-full rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-2.5 py-1.5 text-base sm:text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2">
            <p className="text-[#F5F7FA]">
              Datasets bound:{" "}
              {doc.datasets.map((d) => d.name).join(", ")}.
            </p>
            <label className="inline-flex items-center gap-2 text-[#D8D7D1] cursor-pointer">
              <input
                type="checkbox"
                checked={wizard.answers.includeFormulaAudit ?? true}
                onChange={(e) =>
                  void updatePublishWizard(2, { includeFormulaAudit: e.target.checked })
                }
              />
              Include safe formula scratchpad audit in publish metadata
            </label>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-2">
            <span className="block text-[#BFC6D1]">Access level</span>
            <div className="flex flex-wrap gap-2">
              {(["private", "workspace", "link"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => void updatePublishWizard(3, { accessLevel: lvl })}
                  className={`rounded-md border px-3 py-1.5 capitalize cursor-pointer ${
                    wizard.answers.accessLevel === lvl
                      ? "border-[#C65A35]/65 bg-[#C65A35]/15 text-[#F5F7FA]"
                      : "border-[rgba(191,198,209,0.18)] bg-[#18191F] text-[#BFC6D1]"
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <p className="text-[#D8D7D1]">
              Publishing commits an idempotent revision and activates a clean read-only dashboard snapshot at{" "}
              <code className="font-code text-[#F5F7FA]">/view/{workspaceId.slice(0, 8)}…</code>.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <TactileButton
                variant="primary"
                size="sm"
                disabled={readOnly}
                onClick={() => void publishWorkspaceDemo()}
              >
                <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                {doc.publishState.status === "published" ? "Update Published Snapshot" : "Publish Snapshot"}
              </TactileButton>
              {doc.publishState.status === "published" && (
                <>
                  <Link to={`/view/${workspaceId}`}>
                    <TactileButton variant="secondary" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      View Live Snapshot
                    </TactileButton>
                  </Link>
                  <TactileButton
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleCopyUrl()}
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    {copiedUrl ? "Copied Link" : "Copy Link"}
                  </TactileButton>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Step Nav */}
      <div className="mt-4 flex justify-between">
        <TactileButton
          size="sm"
          variant="ghost"
          disabled={step === 1}
          onClick={() => void updatePublishWizard((step - 1) as 1 | 2 | 3 | 4)}
        >
          Back
        </TactileButton>
        <TactileButton
          size="sm"
          variant="secondary"
          disabled={step === 4}
          onClick={() => void updatePublishWizard((step + 1) as 1 | 2 | 3 | 4)}
        >
          Next step
        </TactileButton>
      </div>
    </section>
  );
}
