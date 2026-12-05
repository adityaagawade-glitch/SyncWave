import { CheckCircle2, Rocket } from "lucide-react";
import { TactileButton } from "@/components/ui/TactileButton";
import { useSyncWaveStore } from "@/stores/syncwave-store";

const STEPS = [
  { step: 1 as const, label: "Review dashboard" },
  { step: 2 as const, label: "Validate data" },
  { step: 3 as const, label: "Configure access" },
  { step: 4 as const, label: "Confirm publish" },
];

export function PublishWizard() {
  const {
    document,
    context,
    role,
    updatePublishWizard,
    publishWorkspaceDemo,
  } = useSyncWaveStore();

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
  const readOnly = role === "viewer";

  return (
    <section
      aria-label="Publish Wizard"
      className="rounded-xl border border-[#2A3752] bg-[#161F33] p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono-head text-sm font-semibold text-white">
            Publish Wizard (Step {step} of 4)
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Progress and answers persist in Context so you resume at this exact step across devices.
          </p>
        </div>
        {document.publishState.status === "published" && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Demo Published
          </span>
        )}
      </div>

      {/* Stepper */}
      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((s) => (
          <button
            key={s.step}
            type="button"
            onClick={() => void updatePublishWizard(s.step)}
            className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
              step === s.step
                ? "border-blue-400 bg-blue-500/15 text-white"
                : "border-[#2A3752] bg-[#0F172A] text-[#94A3B8] hover:text-white"
            }`}
          >
            <span className="block font-mono-head text-[10px] text-blue-300">
              Step {s.step}
            </span>
            <span className="font-medium">{s.label}</span>
          </button>
        ))}
      </div>

      {/* Step Content */}
      <div className="rounded-lg border border-[#2A3752] bg-[#0F172A] p-4 text-xs">
        {step === 1 && (
          <div className="space-y-2">
            <p className="text-[#E2E8F0]">
              Dashboard <strong>{document.title}</strong> contains{" "}
              <strong className="tabular-nums">{document.widgets.length}</strong> widgets and{" "}
              <strong className="tabular-nums">{Object.keys(context.drafts).length}</strong>{" "}
              uncommitted draft(s).
            </p>
            <label className="block pt-1">
              <span className="mb-1 block text-[#94A3B8]">Release summary note</span>
              <input
                type="text"
                value={wizard.answers.releaseNote ?? ""}
                onChange={(e) =>
                  void updatePublishWizard(1, { releaseNote: e.target.value })
                }
                placeholder="e.g., Q4 regional targets verified"
                className="w-full rounded-md border border-[#334155] bg-[#161F33] px-2.5 py-1.5 text-xs text-white"
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-2">
            <p className="text-[#E2E8F0]">
              Datasets bound:{" "}
              {document.datasets.map((d) => d.name).join(", ")}.
            </p>
            <label className="inline-flex items-center gap-2 text-[#CBD5E1] cursor-pointer">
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
            <span className="block text-[#94A3B8]">Access level</span>
            <div className="flex flex-wrap gap-2">
              {(["private", "workspace", "link"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => void updatePublishWizard(3, { accessLevel: lvl })}
                  className={`rounded-md border px-3 py-1.5 capitalize cursor-pointer ${
                    wizard.answers.accessLevel === lvl
                      ? "border-blue-400 bg-blue-500/20 text-white"
                      : "border-[#334155] bg-[#161F33] text-[#94A3B8]"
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
            <p className="text-[#CBD5E1]">
              Demo publish transitions the workspace publish state using an idempotent document revision operation. No external production site is deployed.
            </p>
            <TactileButton
              variant="primary"
              size="sm"
              disabled={readOnly}
              onClick={() => void publishWorkspaceDemo()}
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm Demo Publish
            </TactileButton>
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
