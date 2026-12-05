import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { WidgetCard } from "@/components/studio/WidgetCard";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { TactileButton } from "@/components/ui/TactileButton";
import { db, loadValidatedWorkspace } from "@/engine/local-persistence/db";
import { fetchPublishedWorkspace } from "@/integrations/supabase/sync-transport";
import type { WorkspaceDocument } from "@/types/continuity";

export function PublishedViewPage() {
  const { workspaceId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<{
    title: string;
    revision: number;
    document: WorkspaceDocument;
    updatedAt: string;
  } | null>(null);

  useEffect(() => {
    if (!workspaceId) return;
    setLoading(true);
    setError(null);
    void (async () => {
      const cloud = await fetchPublishedWorkspace(workspaceId);
      if (cloud.ok) {
        setSnapshot(cloud);
        setLoading(false);
        return;
      }
      const local = await loadValidatedWorkspace(db, workspaceId);
      if (local && local.document.publishState.status === "published") {
        setSnapshot({
          title: local.document.title,
          revision: local.localRevision,
          document: local.document,
          updatedAt: new Date(local.updatedAt).toISOString(),
        });
      } else {
        setError(cloud.error);
      }
      setLoading(false);
    })();
  }, [workspaceId]);

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F5F7FA]">
      <header className="border-b border-[rgba(191,198,209,0.18)] bg-[#090A0C]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link to="/">
              <SyncWaveLogo size="sm" />
            </Link>
            <span className="text-[rgba(191,198,209,0.18)]">/</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8F34A]/40 bg-[#B8F34A]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#B8F34A]">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Published Snapshot
            </span>
          </div>
          {workspaceId && (
            <Link to={`/app/w/${workspaceId}`}>
              <TactileButton size="sm" variant="secondary">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Open in Studio
              </TactileButton>
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        {loading ? (
          <div className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-8 text-center text-xs text-[#BFC6D1]">
            Loading published snapshot…
          </div>
        ) : error || !snapshot ? (
          <div className="mx-auto max-w-md rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-8 text-center space-y-3">
            <Lock className="mx-auto h-6 w-6 text-[#BFC6D1]" aria-hidden="true" />
            <h1 className="font-mono-head text-base font-semibold text-[#F5F7FA]">
              Snapshot Unavailable
            </h1>
            <p className="text-xs text-[#BFC6D1]">
              {error ?? "This workspace has not been published for external viewing yet."}
            </p>
            <Link to="/app">
              <TactileButton size="sm" variant="primary">
                Go to Workspaces
              </TactileButton>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(191,198,209,0.18)] pb-4">
              <div>
                <h1 className="font-mono-head text-2xl font-bold text-[#F5F7FA]">
                  {snapshot.title}
                </h1>
                <p className="mt-1 text-xs text-[#BFC6D1] tabular-nums">
                  Revision #{snapshot.revision} · Updated {new Date(snapshot.updatedAt).toLocaleString()}
                </p>
              </div>
              <span className="rounded-md border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-2.5 py-1 text-[11px] text-[#BFC6D1]">
                Access: {snapshot.document.publishState.accessLevel ?? "workspace"}
              </span>
            </div>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-12">
              {snapshot.document.widgets.map((widget) => (
                <WidgetCard
                  key={widget.id}
                  widget={widget}
                  selected={false}
                  filters={{}}
                  readOnly={true}
                  onSelect={() => {}}
                  onDuplicate={() => {}}
                  onDelete={() => {}}
                />
              ))}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
