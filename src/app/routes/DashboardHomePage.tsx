import { ArrowRight, ExternalLink, History, KeyRound, Laptop, Plus, Settings, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { ReconstructionReport } from "@/components/continuity/ReconstructionReport";
import { ResumeCard } from "@/components/continuity/ResumeCard";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import {
  getWorkspaceAdapter,
  WORKSPACE_CATEGORIES,
} from "@/engine/workspace-adapter/adapters";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { WorkspaceCategory } from "@/types/continuity";

export function DashboardHomePage() {
  const navigate = useNavigate();
  const {
    workspaceId,
    document,
    context,
    outbox,
    contextSync,
    conflicts,
    syncState,
    simulatedOffline,
    browserOnline,
    remoteDevices,
    deviceId,
    user,
    authExpiredOffline,
    lastSyncError,
    serverRevision,
    availableWorkspaces,
    loadWorkspace,
    loadWorkspacesList,
    createWorkspace,
    joinWorkspaceByCode,
  } = useSyncWaveStore();

  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<WorkspaceCategory>("analytics");
  const [newTitle, setNewTitle] = useState("");
  const [busyCreate, setBusyCreate] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    void loadWorkspace(DEMO_WORKSPACE_ID).then(() => loadWorkspacesList());
  }, [loadWorkspace, loadWorkspacesList]);

  const otherDevices = remoteDevices.filter((d) => d.deviceId !== deviceId);
  const draftCount = Object.keys(context.drafts).length;
  const isOffline = simulatedOffline || !browserOnline;

  const connectionStatus = (() => {
    if (conflicts.length > 0 || syncState === "conflict") {
      return {
        label: "Conflict detected",
        detail: `${conflicts.length} revision conflict(s) require resolution before cloud sync can resume.`,
        dot: "bg-[#F07178]",
        badge: "text-[#F07178]",
      };
    }
    if (isOffline) {
      return {
        label: "Offline",
        detail: `Network disconnected${outbox.length > 0 ? ` · ${outbox.length} queued local change(s)` : " · local persistence active"}.`,
        dot: "bg-[#EAB45B]",
        badge: "text-[#EAB45B]",
      };
    }
    if (outbox.length > 0 || syncState === "syncing" || contextSync?.contextDirty) {
      return {
        label: syncState === "syncing" ? "Connecting" : "Pending changes",
        detail:
          outbox.length > 0
            ? `${outbox.length} local change(s) queued for synchronization.`
            : "Local working context queued for cloud sync.",
        dot: "bg-[#EAB45B]",
        badge: "text-[#EAB45B]",
      };
    }
    if (lastSyncError && user && isSupabaseConfigured) {
      return {
        label: "Sync error",
        detail: `${lastSyncError} — local edits remain preserved in IndexedDB.`,
        dot: "bg-[#F07178]",
        badge: "text-[#F07178]",
      };
    }
    if (!user || !isSupabaseConfigured) {
      return {
        label: "Local only",
        detail: "Running in local-first mode. Sign in to sync revisions and context across devices.",
        dot: "bg-[#A4ABB5]",
        badge: "text-[#A4ABB5]",
      };
    }
    if (serverRevision === 0) {
      return {
        label: "Local protected",
        detail: `Signed in as ${user.email ?? "authenticated user"} · awaiting initial cloud baseline (#0).`,
        dot: "bg-[#EAB45B]",
        badge: "text-[#EAB45B]",
      };
    }
    return {
      label: "Synced",
      detail: `Cloud synchronized as ${user.email ?? "authenticated user"} (rev #${serverRevision}).`,
      dot: "bg-[#B8F34A]",
      badge: "text-[#B8F34A]",
    };
  })();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreateError(null);
    setBusyCreate(true);
    try {
      const createdId = await createWorkspace(newTitle, selectedType);
      setNewTitle("");
      setCreating(false);
      navigate(`/app/w/${createdId}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Could not create workspace.");
    } finally {
      setBusyCreate(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoinError(null);
    const res = await joinWorkspaceByCode(joinCode);
    if (res.error) {
      setJoinError(res.error);
    } else if (res.workspaceId) {
      setJoinCode("");
      setJoining(false);
      navigate(`/app/w/${res.workspaceId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F5F7FA]">
      <ContinuityRail />
      <ResumeCard />
      <ReconstructionReport />

      <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-mono-head text-2xl font-bold tracking-tight text-[#F2F3F5]">
              Workspaces
            </h1>
            <p className="text-xs text-[#A4ABB5]">
              Resume any active workspace with its stage, uncommitted drafts and pending changes intact.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TactileButton
              size="sm"
              variant="primary"
              onClick={() => {
                setJoining(false);
                setCreating((v) => !v);
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Workspace
            </TactileButton>
            <TactileButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setCreating(false);
                setJoining((v) => !v);
              }}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              Join via Code
            </TactileButton>
            <Link to="/app/devices">
              <TactileButton size="sm" variant="secondary">
                <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                Devices
              </TactileButton>
            </Link>
            <Link to="/app/settings">
              <TactileButton size="sm" variant="secondary">
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Settings
              </TactileButton>
            </Link>
            <Link to="/" className="px-2 text-xs font-medium text-[#A4ABB5] hover:text-[#F2F3F5]">
              Website ↗
            </Link>
          </div>
        </div>

        {/* Single Connection Status Panel */}
        <div className="silver-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#A4ABB5]">
            <span className={`h-2 w-2 shrink-0 rounded-full ${connectionStatus.dot}`} />
            <span className={`font-semibold ${connectionStatus.badge}`}>
              {connectionStatus.label}
            </span>
            <span className="text-[#777F8B]">·</span>
            <span>{connectionStatus.detail}</span>
          </div>
          {isSupabaseConfigured && !user && (
            <Link to="/login">
              <TactileButton size="sm" variant="secondary">
                Sign in for Cloud Sync
              </TactileButton>
            </Link>
          )}
        </div>

        {authExpiredOffline && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E59A2B]/40 bg-[#E59A2B]/10 px-4 py-3 text-xs text-[#F5C065]">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Your cloud session expired while offline. Local edits and drafts remain protected; sign back in to resume syncing.
              </span>
            </div>
            <Link to="/login" className="underline font-medium shrink-0">
              Sign in
            </Link>
          </div>
        )}

        {/* Universal 6-Category Workspace Picker */}
        {creating && (
          <form
            onSubmit={handleCreate}
            className="silver-glass-elevated space-y-4 rounded-2xl p-5"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#F2F3F5]">Create a workspace</h2>
              <p className="text-xs text-[#A4ABB5]">
                Choose what you&apos;re working on. SyncWave configures the right continuity adapter and recovery rules automatically.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {WORKSPACE_CATEGORIES.map((cat) => {
                const active = selectedType === cat.type;
                return (
                  <button
                    key={cat.type}
                    type="button"
                    onClick={() => setSelectedType(cat.type)}
                    className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                      active
                        ? "border-[#C65A35] bg-[#C65A35]/12"
                        : "border-[rgba(191,198,209,0.16)] bg-[#090A0C] hover:border-[rgba(191,198,209,0.3)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#F2F3F5]">{cat.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          cat.status === "Ready"
                            ? "bg-[#B8F34A]/15 text-[#B8F34A]"
                            : "bg-[rgba(191,198,209,0.1)] text-[#A4ABB5]"
                        }`}
                      >
                        {cat.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#A4ABB5]">{cat.tagline}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-end gap-3 border-t border-[rgba(191,198,209,0.14)] pt-3">
              <label className="flex-1 min-w-[220px] text-xs">
                <span className="mb-1 block text-[#A4ABB5]">Workspace name</span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Scholarship Application or Product Roadmap"
                  className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-3 py-2 text-base sm:text-xs text-[#F2F3F5] focus:border-[#C65A35] focus:outline-none"
                />
              </label>
              <TactileButton type="submit" size="sm" variant="primary" disabled={busyCreate}>
                {busyCreate ? "Creating…" : "Create Workspace →"}
              </TactileButton>
              <TactileButton
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setCreateError(null);
                  setCreating(false);
                }}
              >
                Cancel
              </TactileButton>
            </div>
            {createError && <p className="text-xs text-[#F07178]">{createError}</p>}
          </form>
        )}

        {/* Inline Join by Invite Code */}
        {joining && (
          <form
            onSubmit={handleJoin}
            className="flex flex-wrap items-end gap-3 rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4"
          >
            <label className="flex-1 min-w-[200px] text-xs">
              <span className="mb-1 block text-[#BFC6D1]">Collaborator invite code</span>
              <input
                type="text"
                required
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                placeholder="e.g., A4B9C10E"
                className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-2 font-code uppercase text-base sm:text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
            <TactileButton type="submit" size="sm" variant="primary">
              Join Workspace
            </TactileButton>
            <TactileButton
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setJoining(false)}
            >
              Cancel
            </TactileButton>
            {joinError && <p className="w-full text-xs text-[#F58A8E]">{joinError}</p>}
          </form>
        )}

        {/* Cross-Device Pending Changes Banner */}
        {otherDevices.length > 0 && (
          <div className="rounded-xl border border-[#E59A2B]/35 bg-[#E59A2B]/10 px-4 py-3 text-xs text-[#F5C065]">
            <strong>Remote device telemetry:</strong>{" "}
            {otherDevices
              .map(
                (d) =>
                  `${d.deviceName} (${d.lastReportedPendingDocs ?? 0} pending doc changes · last seen ${new Date(
                    d.lastSeenAt
                  ).toLocaleTimeString()})`
              )
              .join(" · ")}
          </div>
        )}

        {/* Primary Active Workspace Card */}
        <article className="liquid-glass rounded-2xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-mono-head text-lg font-semibold text-[#F5F7FA]">
                  {document.title}
                </h2>
                <span className="rounded-full border border-[#C65A35]/40 bg-[#C65A35]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#E89171]">
                  {getWorkspaceAdapter(document.workspaceType).meta.label}
                </span>
                <span className="rounded-full border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-2.5 py-0.5 text-xs font-medium text-[#F5F7FA]">
                  Stage: {context.workflowStage}
                </span>
                {draftCount > 0 && (
                  <span className="rounded-full bg-[#E59A2B]/15 px-2.5 py-0.5 text-xs font-medium text-[#F5C065]">
                    {draftCount} unsaved draft(s)
                  </span>
                )}
              </div>

              <p className="text-xs text-[#BFC6D1] tabular-nums">
                {getWorkspaceAdapter(document.workspaceType).summarizeContext(document, context)} ·{" "}
                {outbox.length > 0 ? `${outbox.length} queued local change(s)` : "Up to date"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {document.publishState.status === "published" && (
                <Link to={`/view/${workspaceId}`}>
                  <TactileButton variant="secondary" size="md">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    Published View
                  </TactileButton>
                </Link>
              )}
              <Link to={`/app/w/${workspaceId}/recovery`}>
                <TactileButton variant="secondary" size="md">
                  <History className="h-4 w-4" aria-hidden="true" />
                  Recovery Centre
                </TactileButton>
              </Link>
              <Link to={`/app/w/${workspaceId}`}>
                <TactileButton variant="primary" size="md">
                  Continue Working
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </TactileButton>
              </Link>
            </div>
          </div>
        </article>

        {/* Additional Workspaces */}
        {availableWorkspaces.filter((w) => w.id !== workspaceId).length > 0 && (
          <section className="space-y-3">
            <h2 className="font-mono-head text-xs font-semibold uppercase tracking-wider text-[#BFC6D1]">
              Other Workspaces
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {availableWorkspaces
                .filter((w) => w.id !== workspaceId)
                .map((ws) => (
                  <div
                    key={ws.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-mono-head text-sm font-semibold text-[#F5F7FA]">
                          {ws.title}
                        </h3>
                        <span className="shrink-0 rounded bg-[rgba(191,198,209,0.08)] px-1.5 py-0.5 text-[10px] text-[#A4ABB5]">
                          {getWorkspaceAdapter(ws.workspaceType).meta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#BFC6D1] tabular-nums">
                        Local #{ws.localRevision} / Cloud #{ws.serverRevision}
                      </p>
                    </div>
                    <Link to={`/app/w/${ws.id}`}>
                      <TactileButton size="sm" variant="secondary">
                        Open
                      </TactileButton>
                    </Link>
                  </div>
                ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
