import { ArrowLeft, Laptop, LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { WorkspaceRole } from "@/types/continuity";

export function DevicesAndSettingsPage() {
  const {
    workspaceId,
    deviceId,
    deviceName,
    role,
    remoteDevices,
    outbox,
    contextSync,
    storagePersisted,
    user,
    setDeviceName,
    switchMemberRole,
    signOut,
    loadWorkspace,
  } = useSyncWaveStore();

  const [nameInput, setNameInput] = useState(deviceName);
  const [roleError, setRoleError] = useState<string | null>(null);

  useEffect(() => {
    void loadWorkspace(DEMO_WORKSPACE_ID);
  }, [loadWorkspace]);

  const hasUnsynced = outbox.length > 0 || Boolean(contextSync?.contextDirty);

  const handleLogout = async (wipeLocal: boolean) => {
    if (hasUnsynced && !wipeLocal) {
      await signOut(false);
      return;
    }
    if (
      wipeLocal &&
      !window.confirm("Remove all local IndexedDB drafts and pending operations on this device?")
    ) {
      return;
    }
    await signOut(wipeLocal);
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] pb-16">
      <ContinuityRail />

      <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        <div className="flex items-center gap-3">
          <Link to={`/app/workspaces/${workspaceId}`}>
            <TactileButton size="sm" variant="secondary">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Studio
            </TactileButton>
          </Link>
          <h1 className="font-mono-head text-lg font-bold text-white">
            Devices & Continuity Settings
          </h1>
        </div>

        {/* This Device */}
        <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-mono-head text-sm font-semibold text-white">
            <Laptop className="h-4 w-4 text-blue-400" aria-hidden="true" />
            This Device ({deviceId})
          </h2>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs">
              <span className="mb-1 block text-[#94A3B8]">Device label</span>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded-md border border-[#334155] bg-[#0F172A] px-3 py-1.5 text-xs text-white"
              />
            </label>
            <TactileButton
              size="sm"
              variant="primary"
              onClick={() => setDeviceName(nameInput)}
            >
              Save label
            </TactileButton>
          </div>
          <p className="text-xs text-[#94A3B8]">
            Browser persistent storage (<code>navigator.storage.persist()</code>):{" "}
            <strong className="text-white">
              {storagePersisted === null
                ? "Checking…"
                : storagePersisted
                ? "Granted (browser less likely to evict)"
                : "Best-effort (user/browser eviction still possible)"}
            </strong>
          </p>
        </section>

        {/* Server-Enforced Permissions Simulation */}
        <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-mono-head text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              Workspace Permission Role ({role})
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            Test how SyncWave gracefully adapts operational state when permissions change: switch to <strong>Viewer</strong> to see document edits lock while unsaved drafts stay safely intact in local context.
          </p>
          <div className="max-w-xs">
            <ChordTabs<WorkspaceRole>
              ariaLabel="Workspace member role"
              value={role}
              onValueChange={(nextRole) => {
                setRoleError(null);
                void switchMemberRole(nextRole).then((res) => {
                  if (res.error) setRoleError(res.error);
                });
              }}
              items={[
                { value: "owner", label: "Owner" },
                { value: "editor", label: "Editor" },
                { value: "viewer", label: "Viewer" },
              ]}
            />
          </div>
          {roleError && <p className="text-xs text-red-300">{roleError}</p>}
        </section>

        {/* Registered Devices */}
        <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-5 space-y-3">
          <h2 className="font-mono-head text-sm font-semibold text-white">
            Registered Cloud Devices ({remoteDevices.length})
          </h2>
          {remoteDevices.length === 0 ? (
            <p className="text-xs text-[#94A3B8]">
              No remote devices recorded yet. Sign in on a second browser context to see its last-seen and last-reported status.
            </p>
          ) : (
            <ul className="space-y-2">
              {remoteDevices.map((d) => (
                <li
                  key={d.deviceId}
                  className="rounded-lg border border-[#2A3752] bg-[#0F172A] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-white">
                      {d.deviceName} {d.deviceId === deviceId && "(this device)"}
                    </strong>
                    <span className="text-[#64748B] tabular-nums">
                      Last seen: {new Date(d.lastSeenAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-[#94A3B8] tabular-nums">
                    Last reported pending doc commits: {d.lastReportedPendingDocs ?? "unknown"} ·
                    Last reported context seq: {d.lastReportedContextSeq ?? "unknown"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Account & Safe Sign-Out */}
        <section className="rounded-xl border border-[#2A3752] bg-[#161F33] p-5 space-y-3">
          <h2 className="font-mono-head text-sm font-semibold text-white">
            Session & Logout Safety
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Signed in as: <strong className="text-white">{user?.email ?? "Local demo user"}</strong>
          </p>

          {hasUnsynced && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                You have unsynchronized local work ({outbox.length} queued document op(s)
                {contextSync?.contextDirty ? ", 1 dirty context snapshot" : ""}). Choose whether to keep local data on this device or wipe it on sign-out.
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <TactileButton size="sm" variant="secondary" onClick={() => void handleLogout(false)}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out (Keep local data)
            </TactileButton>
            <TactileButton size="sm" variant="danger" onClick={() => void handleLogout(true)}>
              Sign out & Clear local data
            </TactileButton>
          </div>
        </section>
      </main>
    </div>
  );
}
