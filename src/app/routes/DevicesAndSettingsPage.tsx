import { ArrowLeft, Laptop, LogOut, ShieldAlert, ShieldCheck, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ContinuityRail } from "@/components/continuity/ContinuityRail";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_WORKSPACE_ID } from "@/engine/workspace-adapter/seed-data";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import {
  listUserDevicesWithStatus,
  revokeDeviceService,
} from "@/modules/auth/services/auth.service";
import type { RegisteredDeviceRecord } from "@/modules/auth/types/auth.types";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { WorkspaceRole } from "@/types/continuity";

export function DevicesAndSettingsPage() {
  const {
    workspaceId,
    deviceId,
    deviceName,
    role,
    serverRole,
    remoteDevices,
    outbox,
    snapshots,
    contextSync,
    storagePersisted,
    user,
    setDeviceName,
    switchMemberRole,
    signOut,
    loadWorkspace,
  } = useSyncWaveStore();

  const { profile, updateProfile } = useAuth();
  const [nameInput, setNameInput] = useState(deviceName);
  const [displayNameInput, setDisplayNameInput] = useState(profile?.display_name ?? "");
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [cloudDevices, setCloudDevices] = useState<RegisteredDeviceRecord[]>([]);
  const [cloudDevicesError, setCloudDevicesError] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  useEffect(() => {
    void loadWorkspace(DEMO_WORKSPACE_ID);
  }, [loadWorkspace]);

  useEffect(() => {
    setDisplayNameInput(profile?.display_name ?? "");
  }, [profile]);

  useEffect(() => {
    if (!user?.id) {
      setCloudDevices([]);
      setCloudDevicesError(null);
      return;
    }
    void listUserDevicesWithStatus(user.id).then((res) => {
      if (res.ok) {
        setCloudDevices(res.devices);
        setCloudDevicesError(null);
      } else {
        setCloudDevices([]);
        setCloudDevicesError(res.error);
      }
    });
  }, [user]);

  const handleSaveProfile = async () => {
    setProfileNotice(null);
    const res = await updateProfile(displayNameInput);
    setProfileNotice(res.error ?? res.message ?? "Saved.");
  };

  const handleRevokeDevice = async (rowId: string) => {
    if (!user?.id) return;
    await revokeDeviceService(user.id, rowId);
    const updated = await listUserDevicesWithStatus(user.id);
    if (updated.ok) {
      setCloudDevices(updated.devices);
      setCloudDevicesError(null);
    } else {
      setCloudDevicesError(updated.error);
    }
  };

  const hasUnsynced = outbox.length > 0 || Boolean(contextSync?.contextDirty);

  const handleLogout = async (wipeLocal: boolean) => {
    if (hasUnsynced && !wipeLocal) {
      await signOut(false);
      return;
    }
    if (
      wipeLocal &&
      !window.confirm(
        `Remove all local IndexedDB data on this device (${outbox.length} queued commit(s), ${snapshots.length} checkpoint(s)${
          contextSync?.contextDirty ? ", 1 unsynced context snapshot" : ""
        })?`
      )
    ) {
      return;
    }
    await signOut(wipeLocal);
  };

  return (
    <div className="min-h-screen bg-[#090A0C] text-[#F5F7FA] pb-16">
      <ContinuityRail />

      <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        <div className="flex items-center gap-3">
          <Link to={`/app/w/${workspaceId}`}>
            <TactileButton size="sm" variant="secondary">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Studio
            </TactileButton>
          </Link>
          <h1 className="font-mono-head text-lg font-bold text-[#F5F7FA]">
            Devices &amp; Continuity Settings
          </h1>
        </div>

        {/* User Profile */}
        <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-mono-head text-sm font-semibold text-[#F5F7FA]">
            <User className="h-4 w-4 text-[#C65A35]" aria-hidden="true" />
            User Profile
          </h2>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs">
              <span className="mb-1 block text-[#BFC6D1]">Display name</span>
              <input
                type="text"
                value={displayNameInput}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                placeholder="Your name"
                className="rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-1.5 text-base sm:text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none"
              />
            </label>
            <TactileButton size="sm" variant="primary" onClick={() => void handleSaveProfile()}>
              Save profile
            </TactileButton>
          </div>
          {profileNotice && <p className="text-xs text-[#B8F34A]">{profileNotice}</p>}
        </section>

        {/* This Device */}
        <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-5 space-y-3">
          <h2 className="flex items-center gap-2 font-mono-head text-sm font-semibold text-[#F5F7FA]">
            <Laptop className="h-4 w-4 text-[#C65A35]" aria-hidden="true" />
            This Device ({deviceId})
          </h2>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs">
              <span className="mb-1 block text-[#BFC6D1]">Device label</span>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded-md border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-1.5 text-base sm:text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none"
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
          <p className="text-xs text-[#BFC6D1]">
            Browser persistent storage (<code className="font-code text-[#F5F7FA]">navigator.storage.persist()</code>):{" "}
            <strong className="text-[#F5F7FA]">
              {storagePersisted === null
                ? "Checking…"
                : storagePersisted
                ? "Granted (browser less likely to evict)"
                : "Best-effort (user/browser eviction still possible)"}
            </strong>
          </p>
          <p className="text-xs text-[#BFC6D1]">
            Retention limit: <strong className="text-[#F5F7FA]">30 checkpoints per workspace</strong> (oldest checkpoints automatically pruned while queued outbox commits remain locked).
          </p>
        </section>

        {/* Local UI Permission Preview Simulator */}
        <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-mono-head text-sm font-semibold text-[#F5F7FA]">
              <ShieldCheck className="h-4 w-4 text-[#B8F34A]" aria-hidden="true" />
              Permission Simulator (Local UI Preview)
            </h2>
            <span className="rounded border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-2 py-0.5 text-[11px] text-[#BFC6D1]">
              Server DB Role:{" "}
              <strong className="uppercase text-[#F5F7FA]">{serverRole ?? "local"}</strong>
              {" · "}Preview: <strong className="uppercase text-[#B8F34A]">{role}</strong>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#BFC6D1]">
            Preview how Studio adapts in <strong className="text-[#F5F7FA]">Viewer</strong> or{" "}
            <strong className="text-[#F5F7FA]">Editor</strong> mode while keeping local drafts preserved. This toggle only simulates UI state locally and never alters real server permissions.
          </p>
          <div className="max-w-xs">
            <ChordTabs<WorkspaceRole>
              ariaLabel="Permission simulator role"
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
          {roleError && <p className="text-xs text-[#F58A8E]">{roleError}</p>}
        </section>

        {/* Registered Devices */}
        <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
              Registered Cloud Devices ({cloudDevices.length})
            </h2>
            <span className="text-[11px] text-[#777F8B]">
              Local installation: <strong className="text-[#BFC6D1]">{deviceName}</strong>
            </span>
          </div>
          {cloudDevicesError ? (
            <div className="rounded-lg border border-[#F07178]/35 bg-[#F07178]/10 p-3 text-xs text-[#F07178] space-y-1">
              <p className="font-semibold">Unable to load cloud device registry</p>
              <p>{cloudDevicesError}</p>
            </div>
          ) : cloudDevices.length > 0 ? (
            <ul className="space-y-2">
              {cloudDevices.map((d) => (
                <li
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[#F5F7FA]">
                        {d.device_name} {d.installation_id === deviceId && "(this device)"}
                      </strong>
                      {d.revoked_at ? (
                        <span className="rounded bg-[#F07178]/15 px-2 py-0.5 text-[10px] font-medium text-[#F07178]">
                          Revoked
                        </span>
                      ) : (
                        <span className="rounded bg-[#B8F34A]/15 px-2 py-0.5 text-[10px] font-medium text-[#B8F34A]">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[#A4ABB5] tabular-nums">
                      {[d.device_type, d.browser_name, d.os_name].filter(Boolean).join(" · ") ||
                        "Browser"}
                      {" · "}Last seen {new Date(d.last_seen_at).toLocaleString()}
                    </p>
                  </div>
                  {!d.revoked_at && d.installation_id !== deviceId && (
                    <TactileButton
                      size="sm"
                      variant="danger"
                      onClick={() => void handleRevokeDevice(d.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Revoke
                    </TactileButton>
                  )}
                </li>
              ))}
            </ul>
          ) : remoteDevices.length === 0 ? (
            <p className="text-xs text-[#BFC6D1]">
              {user
                ? "This browser is currently running locally and has not written a cloud device record yet."
                : "Sign in to register and track devices across browsers."}
            </p>
          ) : (
            <ul className="space-y-2">
              {remoteDevices.map((d) => (
                <li
                  key={d.deviceId}
                  className="rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-[#F5F7FA]">
                      {d.deviceName} {d.deviceId === deviceId && "(this device)"}
                    </strong>
                    <span className="text-[#676973] tabular-nums">
                      Last seen: {new Date(d.lastSeenAt).toLocaleString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Account & Safe Sign-Out */}
        <section className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#090A0C] p-5 space-y-3">
          <h2 className="font-mono-head text-sm font-semibold text-[#F5F7FA]">
            Session &amp; Logout Safety
          </h2>
          <p className="text-xs text-[#BFC6D1]">
            Signed in as: <strong className="text-[#F5F7FA]">{user?.email ?? "Unauthenticated (Local Storage Mode)"}</strong>
          </p>

          {hasUnsynced && (
            <div className="flex items-start gap-2 rounded-lg border border-[#E59A2B]/40 bg-[#E59A2B]/10 p-3 text-xs text-[#F5C065]">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                You have unsynchronized local work ({outbox.length} queued document op(s)
                {contextSync?.contextDirty ? ", 1 dirty context snapshot" : ""}). Choose whether to keep local data or wipe it on sign-out.
              </span>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <TactileButton size="sm" variant="secondary" onClick={() => void handleLogout(false)}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out (Keep local data)
            </TactileButton>
            <TactileButton size="sm" variant="danger" onClick={() => void handleLogout(true)}>
              Sign out &amp; Clear local data
            </TactileButton>
          </div>
        </section>
      </main>
    </div>
  );
}
