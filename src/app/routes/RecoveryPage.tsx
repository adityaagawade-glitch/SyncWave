import { ArrowLeft, Cloud, Download, HardDrive, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { TactileButton } from "@/components/ui/TactileButton";
import { db, exportLocalWorkspaceBundle } from "@/engine/local-persistence/db";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import {
  fetchCloudActivity,
  fetchCloudRevisions,
} from "@/integrations/supabase/sync-transport";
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
    snapshots,
    role,
    loadWorkspace,
    restoreRevision,
  } = useSyncWaveStore();

  const [cloudRevs, setCloudRevs] = useState<CloudRevisionRow[]>([]);
  const [activity, setActivity] = useState<CloudActivityRow[]>([]);
  const [previewDoc, setPreviewDoc] = useState<{
    label: string;
    doc: WorkspaceDocument;
    revision: number;
  } | null>(null);

  useEffect(() => {
    void loadWorkspace(targetId);
    void fetchCloudRevisions(targetId).then((rows) =>
      setCloudRevs(rows as CloudRevisionRow[])
    );
    void fetchCloudActivity(targetId).then((rows) =>
      setActivity(rows as CloudActivityRow[])
    );
  }, [loadWorkspace, targetId]);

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

  const handleRestore = async (doc: WorkspaceDocument, rev: number) => {
    if (
      window.confirm(
        `Restore revision #${rev} as a new revision? Historical revisions remain preserved.`
      )
    ) {
      await restoreRevision(doc, rev);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] pb-16">
      <ContinuityRail />

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to={`/app/workspaces/${targetId}`}>
              <TactileButton size="sm" variant="secondary">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Studio
              </TactileButton>
            </Link>
            <div>
              <h1 className="font-mono-head text-lg font-bold text-white">
                Recovery Centre & Revision History
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Local IndexedDB checkpoints and immutable cloud revisions are tracked separately.
              </p>
            </div>
          </div>

          <TactileButton size="sm" variant="secondary" onClick={() => void handleExport()}>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Local Bundle (JSON)
          </TactileButton>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Local Checkpoints */}
          <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-4">
            <h2 className="mb-3 flex items-center gap-2 font-mono-head text-sm font-semibold text-white">
              <HardDrive className="h-4 w-4 text-amber-300" aria-hidden="true" />
              Local IndexedDB Checkpoints ({snapshots.length})
            </h2>
            <ul className="space-y-2 max-h-96 overflow-y-auto">
              {snapshots.map((snap) => (
                <li
                  key={snap.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#2A3752] bg-[#0F172A] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-head font-semibold text-white tabular-nums">
                        Rev #{snap.revision}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          snap.cloudAcknowledged
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {snap.cloudAcknowledged ? "cloud-ack" : "local-only"}
                      </span>
                    </div>
                    <p className="truncate text-[#94A3B8]">{snap.reason}</p>
                    <p className="text-[11px] text-[#64748B] tabular-nums">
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
                        variant="secondary"
                        onClick={() => void handleRestore(snap.document, snap.revision)}
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        Restore
                      </TactileButton>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Cloud Revisions */}
          <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-4">
            <h2 className="mb-3 flex items-center gap-2 font-mono-head text-sm font-semibold text-white">
              <Cloud className="h-4 w-4 text-blue-400" aria-hidden="true" />
              Cloud Revisions ({cloudRevs.length})
            </h2>
            {cloudRevs.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">
                No cloud revisions fetched yet (sign in with Supabase configured to view immutable server revisions).
              </p>
            ) : (
              <ul className="space-y-2 max-h-96 overflow-y-auto">
                {cloudRevs.map((rev) => (
                  <li
                    key={rev.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#2A3752] bg-[#0F172A] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono-head font-semibold text-white tabular-nums">
                        Cloud Rev #{rev.revision}
                      </span>
                      <p className="text-[#94A3B8]">{rev.change_summary}</p>
                      <p className="text-[11px] text-[#64748B] tabular-nums">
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
                          variant="secondary"
                          onClick={() => void handleRestore(rev.state, rev.revision)}
                        >
                          Restore
                        </TactileButton>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Comparison Preview */}
        {previewDoc && (
          <section className="rounded-xl border border-blue-500/40 bg-[#161F33] p-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-mono-head text-sm font-semibold text-white">
                Compare: {previewDoc.label} vs Current ({currentDoc.title})
              </h3>
              <TactileButton size="sm" variant="ghost" onClick={() => setPreviewDoc(null)}>
                Close
              </TactileButton>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-lg bg-[#0F172A] p-3">
                <span className="block font-semibold text-blue-300">{previewDoc.label}</span>
                <p className="mt-1 text-[#94A3B8]">
                  Title: {previewDoc.doc.title} · Widgets: {previewDoc.doc.widgets.length}
                </p>
                <ul className="mt-2 list-disc pl-4 text-[#CBD5E1]">
                  {previewDoc.doc.widgets.map((w) => (
                    <li key={w.id}>{w.title} ({w.type})</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg bg-[#0F172A] p-3">
                <span className="block font-semibold text-emerald-300">Current Workspace</span>
                <p className="mt-1 text-[#94A3B8]">
                  Title: {currentDoc.title} · Widgets: {currentDoc.widgets.length}
                </p>
                <ul className="mt-2 list-disc pl-4 text-[#CBD5E1]">
                  {currentDoc.widgets.map((w) => (
                    <li key={w.id}>{w.title} ({w.type})</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Cloud Activity Timeline */}
        {activity.length > 0 && (
          <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-4">
            <h2 className="mb-3 font-mono-head text-sm font-semibold text-white">
              Cloud Activity Timeline
            </h2>
            <ul className="space-y-1.5 text-xs">
              {activity.map((ev) => (
                <li key={ev.id} className="flex items-center justify-between text-[#CBD5E1]">
                  <span>
                    <strong className="font-mono-head text-blue-300">{ev.event_type}</strong>:{" "}
                    {ev.summary}
                  </span>
                  <span className="text-[11px] text-[#64748B] tabular-nums">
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
