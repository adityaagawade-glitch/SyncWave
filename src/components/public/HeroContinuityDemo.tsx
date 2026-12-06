import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  CheckCircle2,
  Database,
  FileText,
  Laptop,
  Tablet,
  WifiOff,
} from "lucide-react";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";

export function HeroContinuityDemo() {
  const [stage, setStage] = useState<"Data" | "Layout" | "Publish">("Data");
  const [formula, setFormula] = useState("=SUM(EMEA_Q4, APAC_Q4) * 1.12");

  return (
    <div
      className="silver-glass-elevated rounded-2xl p-5 space-y-3.5 min-w-0"
      aria-label="SyncWave cross-device workflow card"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(191,198,209,0.14)] pb-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#777F8B]">
            How SyncWave Works
          </p>
          <p className="text-sm font-semibold text-[#F2F3F5]">Q4 Revenue Overview</p>
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Workflow stage selector">
          {(["Data", "Layout", "Publish"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStage(s)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                stage === s
                  ? "bg-[#C65A35] text-white"
                  : "bg-[#090A0C] text-[#A4ABB5] hover:text-[#F2F3F5]"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Laptop A loses connection */}
      <div className="rounded-xl bg-[#090A0C] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Laptop className="h-4 w-4 text-[#EAB45B]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#F2F3F5]">
              1. Laptop A loses connection
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAB45B]/15 px-2 py-0.5 text-[10px] font-medium text-[#EAB45B]">
            <WifiOff className="h-3 w-3" aria-hidden="true" />
            Offline · 1 Outbox Queued
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg bg-[rgba(191,198,209,0.045)] px-2.5 py-1.5">
            <span className="text-[#777F8B]">Stage: </span>
            <strong className="text-[#F2F3F5]">{stage}</strong>
          </div>
          <div className="rounded-lg bg-[rgba(191,198,209,0.045)] px-2.5 py-1.5 truncate">
            <span className="text-[#777F8B]">Focused: </span>
            <strong className="text-[#F2F3F5]">Revenue by Region</strong>
          </div>
        </div>

        <label className="block">
          <span className="mb-1 flex items-center justify-between text-[10px] text-[#A4ABB5]">
            <span>Unsaved formula captured in IndexedDB</span>
            <span className="inline-flex items-center gap-1 font-mono text-[#EAB45B]">
              <Database className="h-2.5 w-2.5" aria-hidden="true" />
              seq #30
            </span>
          </span>
          <input
            type="text"
            aria-label="Formula draft preserved on Laptop A"
            value={formula}
            onChange={(e) => setFormula(e.target.value)}
            className="w-full rounded-lg border border-[rgba(191,198,209,0.16)] bg-[rgba(191,198,209,0.04)] px-2.5 py-1.5 font-mono text-xs text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
          />
        </label>
      </div>

      {/* Continuity Connector */}
      <div className="flex items-center justify-center gap-2 text-[11px] text-[#777F8B]">
        <ArrowDown className="h-3.5 w-3.5 text-[#C65A35]" aria-hidden="true" />
        <span>Reconnect drains outbox → context seq #30 synced</span>
      </div>

      {/* 2. Tablet B opens & SyncWave reconstructs exact working context */}
      <div className="rounded-xl bg-[#090A0C] p-3.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tablet className="h-4 w-4 text-[#C65A35]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#F2F3F5]">
              2. Tablet B opens → Exact context reconstructed
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#B8F34A]/15 px-2 py-0.5 text-[10px] font-medium text-[#B8F34A]">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            Restored · Rev #4
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-[rgba(184,243,74,0.05)] px-2.5 py-2 text-[11px]">
          <span>
            <span className="text-[#777F8B]">Stage: </span>
            <strong className="text-[#F2F3F5]">{stage}</strong>
          </span>
          <span>
            <span className="text-[#777F8B]">Widget: </span>
            <strong className="text-[#F2F3F5]">Revenue by Region</strong>
          </span>
          <span className="truncate font-mono text-[#B8F34A]">
            {formula || "=SUM(EMEA_Q4, APAC_Q4) * 1.12"}
          </span>
        </div>
      </div>

      {/* 3. Reconstruction Report explains what happened */}
      <div className="rounded-xl border border-[rgba(191,198,209,0.14)] bg-[#090A0C] p-3.5 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F2F3F5]">
            <FileText className="h-3.5 w-3.5 text-[#B8F34A]" aria-hidden="true" />
            3. Reconstruction Report
          </span>
          <span className="text-[10px] font-medium text-[#B8F34A]">0 silent overwrites</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[#A4ABB5]">
          Laptop A dropped offline mid-edit. SyncWave preserved{" "}
          <strong className="text-[#F2F3F5]">Stage ({stage})</strong>,{" "}
          <strong className="text-[#F2F3F5]">Revenue by Region</strong>, and your unsaved scratchpad
          in IndexedDB, then reconstructed the exact session when Tablet B opened.
        </p>
      </div>

      {/* Card Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
        <span className="text-[#777F8B]">
          Not just autosave — full working context reconstructed.
        </span>
        <Link
          to={`/app/w/${DEMO_WORKSPACE_ID}`}
          className="font-semibold text-[#C65A35] transition-colors hover:text-[#D46B47]"
        >
          Open Workspace in Studio →
        </Link>
      </div>
    </div>
  );
}
