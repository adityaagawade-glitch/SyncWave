import { Check, Copy, Laptop, QrCode, RefreshCw, Smartphone, UserPlus, X } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { TactileButton } from "@/components/ui/TactileButton";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";

interface CrossDeviceHandoffModalProps {
  open: boolean;
  onClose: () => void;
}

export function CrossDeviceHandoffModal({
  open,
  onClose,
}: CrossDeviceHandoffModalProps) {
  const {
    workspaceId,
    user,
    role,
    deviceId,
    deviceName,
    remoteDevices,
    context,
    contextSync,
    outbox,
    serverRevision,
    refreshFromCloud,
    drainSyncQueues,
    createInvite,
  } = useSyncWaveStore();

  const [tab, setTab] = useState<"device" | "invite">("device");
  const [baseOrigin, setBaseOrigin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : "http://localhost:5173"
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [creatingInvite, setCreatingInvite] = useState(false);

  const handoffUrl = `${baseOrigin.replace(/\/$/, "")}/app/w/${workspaceId}`;

  useEffect(() => {
    if (!open) return;
    void QRCode.toDataURL(handoffUrl, {
      width: 196,
      margin: 2,
      color: { dark: "#090A0C", light: "#F5F7FA" },
    }).then(setQrDataUrl);
  }, [handoffUrl, open]);

  if (!open) return null;

  const isLocalhost = /localhost|127\.0\.0\.1/.test(baseOrigin);

  const handleCopy = async (val: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateInvite = async () => {
    setInviteError(null);
    setCreatingInvite(true);
    try {
      const res = await createInvite(inviteRole);
      if (res.error) setInviteError(res.error);
      else if (res.code) setInviteCode(res.code);
    } finally {
      setCreatingInvite(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cross-Device Handoff & Sharing"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="glass-modal z-[90] flex max-h-[88vh] w-full max-w-2xl flex-col rounded-3xl">
        <div className="flex items-center justify-between border-b border-[rgba(191,198,209,0.18)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-[#C65A35]" aria-hidden="true" />
            <div>
              <h2 className="font-mono-head text-base font-semibold text-[#F5F7FA]">
                Cross-Device Handoff &amp; Collaboration
              </h2>
              <p className="text-xs text-[#BFC6D1]">
                Resume on your tablet/phone or invite another collaborator with an access code.
              </p>
            </div>
          </div>
          <TactileButton
            size="sm"
            variant="ghost"
            aria-label="Close Cross-Device Handoff"
            onClick={onClose}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </TactileButton>
        </div>

        <div className="px-5 pt-4">
          <ChordTabs<"device" | "invite">
            ariaLabel="Handoff mode"
            value={tab}
            onValueChange={setTab}
            items={[
              { value: "device", label: "My Devices (QR / Link)" },
              { value: "invite", label: "Collaborator Invite Code" },
            ]}
          />
        </div>

        {tab === "device" ? (
          <div className="grid gap-5 overflow-y-auto p-5 md:grid-cols-[210px_1fr]">
            <div className="flex flex-col items-center gap-3 rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-4">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR code to open this SyncWave workspace on another device"
                  className="h-44 w-44 rounded-lg bg-[#F5F7FA] p-1"
                />
              ) : (
                <div className="h-44 w-44 rounded-lg bg-[#090A0C]" />
              )}
              <div className="flex items-center gap-1.5 text-[11px] text-[#BFC6D1]">
                <Smartphone className="h-3.5 w-3.5 text-[#C65A35]" aria-hidden="true" />
                Scan on Tablet / Phone
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block">
                  <span className="mb-1 block font-medium text-[#F5F7FA]">
                    Reachable host URL (LAN IP or deployed domain for physical devices)
                  </span>
                  <input
                    type="url"
                    value={baseOrigin}
                    onChange={(e) => setBaseOrigin(e.target.value)}
                    className="w-full rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-1.5 font-code text-base sm:text-xs text-[#F5F7FA] focus:border-[#C65A35] focus:outline-none"
                  />
                </label>
                {isLocalhost && (
                  <p className="mt-1 text-[11px] text-[#F5C065]">
                    Note: <code className="font-code">localhost</code> only resolves on this machine. Replace it with your LAN IP or deployed URL for a second device.
                  </p>
                )}
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={handoffUrl}
                    aria-label="Handoff URL"
                    className="flex-1 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-2.5 py-1.5 font-code text-[11px] text-[#BFC6D1]"
                  />
                  <TactileButton size="sm" variant="secondary" onClick={() => void handleCopy(handoffUrl)}>
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#B8F34A]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </TactileButton>
                </div>
              </div>

              <div className="rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#F5F7FA]">Cloud Synchronization</span>
                  {isSupabaseConfigured && (
                    <button
                      type="button"
                      onClick={() => void drainSyncQueues().then(() => refreshFromCloud())}
                      className="inline-flex items-center gap-1 text-[11px] text-[#C65A35] hover:underline cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      Sync &amp; Refresh
                    </button>
                  )}
                </div>
                <p className="text-[#BFC6D1] tabular-nums">
                  Account: <strong className="text-[#F5F7FA]">{user?.email ?? "Not signed in (local only)"}</strong>
                </p>
                <p className="text-[#BFC6D1] tabular-nums">
                  Cloud Rev #{serverRevision} · Local Context seq {context.seq} ({contextSync?.contextDirty ? "unsynced" : "synced"}) · Outbox: {outbox.length}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-medium text-[#D8D7D1]">
                  Devices ({remoteDevices.length > 0 ? `${remoteDevices.length} cloud` : "1 local only"})
                </h3>
                <ul className="space-y-1.5 max-h-36 overflow-y-auto">
                  <li className="flex items-center justify-between rounded-lg border border-[#C65A35]/35 bg-[#C65A35]/10 px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F7FA]">
                      <Laptop className="h-3.5 w-3.5 text-[#C65A35]" aria-hidden="true" />
                      {deviceName} (This device)
                    </span>
                    <span className="font-code text-[11px] text-[#F5F7FA] tabular-nums">
                      seq {context.seq}
                    </span>
                  </li>
                  {remoteDevices
                    .filter((d) => d.deviceId !== deviceId)
                    .map((d) => (
                      <li
                        key={d.deviceId}
                        className="flex flex-col gap-0.5 rounded-lg border border-[rgba(191,198,209,0.18)] bg-[#18191F] px-3 py-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-[#F5F7FA]">{d.deviceName}</span>
                          <span className="text-[11px] text-[#676973] tabular-nums">
                            Last seen {new Date(d.lastSeenAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#BFC6D1] tabular-nums">
                          {d.lastReportedPendingDocs ?? 0} pending doc(s) · seq {d.lastReportedContextSeq ?? "—"}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-4 text-xs">
            <div className="flex items-start gap-2.5 rounded-xl border border-[rgba(191,198,209,0.18)] bg-[#18191F] p-4">
              <UserPlus className="mt-0.5 h-4 w-4 shrink-0 text-[#C65A35]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-medium text-[#F5F7FA]">Invite another user account to this workspace</p>
                <p className="text-[#BFC6D1]">
                  Generate an expiring 8-character invite code. Another signed-in user can enter it on their Workspaces screen to collaborate in real time or trigger 3-way conflict resolution.
                </p>
              </div>
            </div>

            {role !== "owner" || !user ? (
              <p className="rounded-lg border border-[#E59A2B]/35 bg-[#E59A2B]/10 px-3 py-2.5 text-[#F5C065]">
                {!user
                  ? "Sign in with a Supabase account to generate workspace invite codes."
                  : "Only workspace owners can create invite codes."}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[#BFC6D1]">Granted role:</span>
                  <div className="w-48">
                    <ChordTabs<"editor" | "viewer">
                      ariaLabel="Invite role"
                      value={inviteRole}
                      onValueChange={setInviteRole}
                      items={[
                        { value: "editor", label: "Editor" },
                        { value: "viewer", label: "Viewer" },
                      ]}
                    />
                  </div>
                  <TactileButton
                    size="sm"
                    variant="primary"
                    disabled={creatingInvite}
                    onClick={() => void handleCreateInvite()}
                  >
                    {creatingInvite ? "Generating…" : "Generate Invite Code"}
                  </TactileButton>
                </div>

                {inviteCode && (
                  <div className="flex items-center justify-between rounded-xl border border-[#B8F34A]/40 bg-[#B8F34A]/10 px-4 py-3">
                    <div>
                      <span className="block text-[11px] text-[#6CD4A0]">Active invite code (7 days)</span>
                      <strong className="font-code text-lg tracking-widest text-[#F5F7FA]">
                        {inviteCode}
                      </strong>
                    </div>
                    <TactileButton
                      size="sm"
                      variant="secondary"
                      onClick={() => void handleCopy(inviteCode)}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {copied ? "Copied" : "Copy Code"}
                    </TactileButton>
                  </div>
                )}

                {inviteError && (
                  <p className="rounded bg-[#E5484D]/15 px-3 py-2 text-[#F58A8E]">{inviteError}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
