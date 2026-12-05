import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Download,
  HardDrive,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { TactileButton } from "@/components/ui/TactileButton";
import {
  db,
  exportLocalWorkspaceBundle,
  type LocalActionLedgerRow,
  type LocalContinuityEventRow,
} from "@/engine/local-persistence/db";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import {
  fetchCloudActivity,
  fetchCloudRevisions,
} from "@/integrations/supabase/sync-transport";
import {
  getSafeResumeGuidance,
  loadOrCreatePublishAction,
} from "@/modules/action-ledger/action-ledger.service";
import {
  computeRecoveryRisk,
  evaluateContextCompleteness,
  listContinuityEvents,
} from "@/modules/continuity-guardian/guardian.engine";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { WorkspaceDocument } from "@/types/continuity";

interface CloudRevisionRow {
  id: string;
  revision: number;
  state: WorkspaceDocument;
  change_summary: string;
  device_id: string;
  created_at: string;
}

interface CloudActivityRow {
  id: string;
  event_type: string;
  summary: string;
  revision: number | null;
  device_id: string | null;
  created_at: string;
}

export function RecoveryPage() {
  const { workspaceId } = useParams();
  const targetId = workspaceId ?? DEMO_WORKSPACE_ID;

  const {
    document: currentDoc,
    context,
    outbox,
    serverRevision,
    deviceId,
    deviceName,
    snapshots,
    role,
    user,
    simulatedOffline,
    browserOnline,
    loadWorkspace,
    restoreRevision,
  } = useSyncWaveStore();

  const [cloudRevs, setCloudRevs] = useState<CloudRevisionRow[]>([]);
  const [activity, setActivity] = useState<CloudActivityRow[]>([]);
  const [continuityEvents, setContinuityEvents] = useState<LocalContinuityEventRow[]>([]);
  const [publishAction, setPublishAction] = useState<LocalActionLedgerRow | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [restoredBanner, setRestoredBanner] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    label: string;
    doc: WorkspaceDocument;
    revision: number;
  } | null>(null);

  useEffect(() => {
    void loadWorkspace(targetId);
    void listContinuityEvents(db, targetId).then(setContinuityEvents);
    void loadOrCreatePublishAction(
      db,
      targetId,
      deviceId,
      context.publishWizard?.step ?? 1,
      currentDoc.publishState.status === "published"
    ).then(setPublishAction);
    if (user && !simulatedOffline) {
      void fetchCloudRevisions(targetId).then((rows) =>
        setCloudRevs(rows as CloudRevisionRow[])
      );
      void fetchCloudActivity(targetId).then((rows) =>
        setActivity(rows as CloudActivityRow[])
      );
    }
  }, [
    loadWorkspace,
    simulatedOffline,
    targetId,
    user,
    deviceId,
    context.publishWizard?.step,
    currentDoc.publishState.status,
  ]);

  const completeness = evaluateContextCompleteness(context, currentDoc);
  const latestCloudTs = cloudRevs[0]?.created_at ? Date.parse(cloudRevs[0].created_at) : Date.now();
  const risk = computeRecoveryRisk({
    pendingOperations: outbox.length,
    unsyncedDrafts: Object.keys(context.drafts).length,
    contextCompletenessRatio: completeness.ratio,
    secondsSinceLastCloudCheckpoint: Math.max(0, (Date.now() - latestCloudTs) / 1000),
    connectivityAvailable: browserOnline && !simulatedOffline,
  });
  const actionGuidance = publishAction ? getSafeResumeGuidance(publishAction) : null;

  const handleExport = async () => {
    const json = await exportLocalWorkspaceBundle(db, targetId);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement("a");
    a.href = url;
    a.download = `syncwave-backup-${targetId.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRestore = async (key: string, doc: WorkspaceDocument, rev: number) => {
    if (confirmKey !== key) {
      setConfirmKey(key);
      return;
    }
    setConfirmKey(null);
    await restoreRevision(doc, rev);
    setRestoredBanner(`Restored revision #${rev} as a new local revision.`);
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F5F7FA] pb-16">
      <ContinuityRail />

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to={`/app/w/${targetId}`}>
              <TactileButton size="sm" variant="secondary">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Studio
              </TactileButton>
            </Link>
            <div>
              <h1 className="font-mono-head text-lg font-bold text-[#F5F7FA]">
                Recovery Intelligence Centre
              </h1>
              <p className="text-xs text-[#BFC6D1]">
                Unified view of Continuity Guardian risk, Action Ledger progress, local checkpoints, and cloud revisions.
              </p>
            </div>
          </div>

          <TactileButton size="sm" variant="secondary" onClick={() => void handleExport()}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Local Bundle (JSON)
          </TactileButton>
        </div>

        {restoredBanner && (
          <div className="rounded-lg border border-[#B8F34A]/40 bg-[#B8F34A]/15 px-4 py-2.5 text-xs text-[#B8F34A]">
            {restoredBanner}
          </div>
        )}

        {/* Unified Recovery Intelligence Summary */}
        <section className="silver-glass-elevated rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className={`h-4 w-4 ${
                    risk.riskLevel === "low" ? "text-[#B8F34A]" : "text-[#EAB45B]"
                  }`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#A4ABB5]">
                  Continuity Guardian · {risk.riskLevel.toUpperCase()} RISK ({risk.score}/100)
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-bold text-[#F2F3F5]">
                {currentDoc.title} — {risk.headline}
              </h2>
              <p className="mt-1 text-xs text-[#A4ABB5]">
                Active session on {deviceName}. {risk.summary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#090A0C] p-3">
              <p className="text-[11px] text-[#777F8B]">Context completeness</p>
              <p className="mt-1 text-lg font-bold text-[#F2F3F5] tabular-nums">
                {completeness.captured}/{completeness.total}
              </p>
            </div>
            <div className="rounded-xl bg-[#090A0C] p-3">
              <p className="text-[11px] text-[#777F8B]">Pending operations</p>
              <p className="mt-1 text-lg font-bold text-[#EAB45B] tabular-nums">
                {outbox.length}
              </p>
            </div>
            <div className="rounded-xl bg-[#090A0C] p-3">
              <p className="text-[11px] text-[#777F8B]">Latest cloud revision</p>
              <p className="mt-1 text-lg font-bold text-[#B8F34A] tabular-nums">
                #{serverRevision}
              </p>
            </div>
            <div className="rounded-xl bg-[#090A0C] p-3">
              <p className="text-[11px] text-[#777F8B]">Publish action progress</p>
              <p className="mt-1 text-lg font-bold text-[#F2F3F5] tabular-nums">
                {actionGuidance ? `${actionGuidance.completedCount}/${actionGuidance.totalSteps}` : "0/4"}
              </p>
            </div>
          </div>

          {actionGuidance && (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                actionGuidance.requiresVerification
                  ? "border-[#EAB45B]/45 bg-[#EAB45B]/10 text-[#EAB45B]"
                  : "border-[rgba(191,198,209,0.16)] bg-[#090A0C] text-[#A4ABB5]"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {actionGuidance.requiresVerification ? (
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8F34A]" aria-hidden="true" />
                )}
                <span>
                  <strong className="text-[#F2F3F5]">Action Ledger:</strong> {actionGuidance.message}
                </span>
              </span>
              <Link to={`/app/w/${targetId}`} className="font-semibold text-[#C65A35] hover:underline">
                Open in Studio →
              </Link>
            </div>
          )}

          {continuityEvents.length > 0 && (
            <div className="border-t border-[rgba(191,198,209,0.14)] pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#F2F3F5]">
                <Activity className="h-3.5 w-3.5 text-[#C65A35]" aria-hidden="true" />
                Continuity Guardian Timeline ({continuityEvents.length})
              </p>
              <ul className="space-y-1.5 max-h-36 overflow-y-auto text-xs">
                {continuityEvents.slice(0, 6).map((evt) => (
                  <li
                    key={evt.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#090A0C] px-3 py-1.5"
                  >
                    <span className="text-[#F2F3F5]">
                      <span className="font-mono text-[10px] text-[#C65A35]">{evt.eventType}</span>{" "}
                      · {evt.summary}
                    </span>
                    <span className="text-[11px] text-[#777F8B] tabular-nums">
                      {new Date(evt.createdAt).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Local Checkpoints */}
          <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4">
            <h2 className="mb-3 flex items-center gap-2 font-mono-head text-sm font-semibold text-[#F5F7FA]">
              <HardDrive className="h-4 w-4 text-[#F5C065]" aria-hidden="true" />
              Local IndexedDB Checkpoints ({snapshots.length})
            </h2>
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {snapshots.map((snap) => (
                <li
                  key={snap.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-head font-semibold text-[#F5F7FA] tabular-nums">
                        Rev #{snap.revision}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          snap.cloudAcknowledged
                            ? "bg-[#B8F34A]/15 text-[#6CD4A0]"
                            : "bg-[#E59A2B]/15 text-[#F5C065]"
                        }`}
                      >
                        {snap.cloudAcknowledged ? "cloud-ack" : "local-only"}
                      </span>
                    </div>
                    <p className="truncate text-[#BFC6D1]">{snap.reason}</p>
                    <p className="text-[11px] text-[#676973] tabular-nums">
                      {new Date(snap.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <TactileButton
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setPreviewDoc({
                          label: `Local Checkpoint #${snap.revision}`,
                          doc: snap.document,
                          revision: snap.revision,
                        })
                      }
                    >
                      Compare
                    </TactileButton>
                    {role !== "viewer" && (
                      <TactileButton
                        size="sm"
                        variant={confirmKey === snap.id ? "primary" : "secondary"}
                        onClick={() => void handleRestore(snap.id, snap.document, snap.revision)}
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        {confirmKey === snap.id ? "Confirm Restore" : "Restore"}
                      </TactileButton>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Cloud Revisions */}
          <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4">
            <h2 className="mb-3 flex items-center gap-2 font-mono-head text-sm font-semibold text-[#F5F7FA]">
              <Cloud className="h-4 w-4 text-[#C65A35]" aria-hidden="true" />
              Cloud Revisions ({cloudRevs.length})
            </h2>
            {cloudRevs.length === 0 ? (
              <p className="text-xs text-[#BFC6D1]">
                No cloud revisions fetched yet (sign in to view immutable server revisions).
              </p>
            ) : (
              <ul className="space-y-2 max-h-96 overflow-y-auto">
                {cloudRevs.map((rev) => (
                  <li
                    key={rev.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono-head font-semibold text-[#F5F7FA] tabular-nums">
                        Cloud Rev #{rev.revision}
                      </span>
                      <p className="text-[#BFC6D1]">{rev.change_summary}</p>
                      <p className="text-[11px] text-[#676973] tabular-nums">
                        {new Date(rev.created_at).toLocaleString()} · {rev.device_id}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <TactileButton
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setPreviewDoc({
                            label: `Cloud Rev #${rev.revision}`,
                            doc: rev.state,
                            revision: rev.revision,
                          })
                        }
                      >
                        Compare
                      </TactileButton>
                      {role !== "viewer" && (
                        <TactileButton
                          size="sm"
                          variant={confirmKey === rev.id ? "primary" : "secondary"}
                          onClick={() => void handleRestore(rev.id, rev.state, rev.revision)}
                        >
                          {confirmKey === rev.id ? "Confirm Restore" : "Restore"}
                        </TactileButton>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Comparison Preview with Widget-by-Widget Diff */}
        {previewDoc && (() => {
          const snapMap = new Map(previewDoc.doc.widgets.map((w) => [w.id, w]));
          const currMap = new Map(currentDoc.widgets.map((w) => [w.id, w]));
          const allIds = Array.from(new Set([...snapMap.keys(), ...currMap.keys()]));
          return (
            <section className="rounded-xl border border-[#C65A35]/45 bg-[#090A0C] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
                  Compare: {previewDoc.label} vs Current ({currentDoc.title})
                </h3>
                <TactileButton size="sm" variant="ghost" onClick={() => setPreviewDoc(null)}>
                  Close
                </TactileButton>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(191,198,209,0.18)] text-[#BFC6D1]">
                      <th className="py-1.5 pr-3">Widget ID</th>
                      <th className="py-1.5 pr-3">{previewDoc.label}</th>
                      <th className="py-1.5 pr-3">Current</th>
                      <th className="py-1.5">Diff Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2028]">
                    {allIds.map((id) => {
                      const prevW = snapMap.get(id);
                      const nextW = currMap.get(id);
                      const status =
                        !prevW
                          ? "added in current"
                          : !nextW
                          ? "removed in current"
                          : JSON.stringify(prevW) === JSON.stringify(nextW)
                          ? "unchanged"
                          : "modified";
                      return (
                        <tr key={id}>
                          <td className="py-1.5 pr-3 font-code text-[11px] text-[#676973]">
                            …{id.slice(-4)}
                          </td>
                          <td className="py-1.5 pr-3 text-[#F5F7FA]">
                            {prevW ? `${prevW.title} (${prevW.type})` : "—"}
                          </td>
                          <td className="py-1.5 pr-3 text-[#F5F7FA]">
                            {nextW ? `${nextW.title} (${nextW.type})` : "—"}
                          </td>
                          <td className="py-1.5">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                status === "unchanged"
                                  ? "bg-[#20222A] text-[#BFC6D1]"
                                  : status === "modified"
                                  ? "bg-[#E59A2B]/15 text-[#F5C065]"
                                  : status === "added in current"
                                  ? "bg-[#B8F34A]/15 text-[#6CD4A0]"
                                  : "bg-[#E5484D]/15 text-[#F58A8E]"
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })()}

        {/* Cloud Activity Timeline */}
        {activity.length > 0 && (
          <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4">
            <h2 className="mb-3 font-mono-head text-sm font-semibold text-[#F5F7FA]">
              Cloud Activity Timeline
            </h2>
            <ul className="space-y-1.5 text-xs">
              {activity.map((ev) => (
                <li key={ev.id} className="flex items-center justify-between text-[#D8D7D1]">
                  <span>
                    <strong className="font-code text-[#F5F7FA]">{ev.event_type}</strong>:{" "}
                    {ev.summary}
                  </span>
                  <span className="text-[11px] text-[#676973] tabular-nums">
                    {new Date(ev.created_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
