import { Check, Copy, Laptop, QrCode, RefreshCw, Smartphone, X } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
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
    deviceId,
    deviceName,
    remoteDevices,
    context,
    contextSync,
    outbox,
    serverRevision,
    refreshFromCloud,
  } = useSyncWaveStore();

  const [baseOrigin, setBaseOrigin] = useState(() =>
    typeof window !== "undefined" ? window.location.origin : "http://localhost:5173"
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const handoffUrl = `${baseOrigin.replace(/\/$/, "")}/app/workspaces/${workspaceId}`;

  useEffect(() => {
    if (!open) return;
    void QRCode.toDataURL(handoffUrl, {
      width: 196,
      margin: 2,
      color: { dark: "#0F172A", light: "#F8FAFC" },
    }).then(setQrDataUrl);
  }, [handoffUrl, open]);

  if (!open) return null;

  const isLocalhost = /localhost|127\.0\.0\.1/.test(baseOrigin);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(handoffUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cross-Device Handoff"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-2xl border border-[#3B4C6E] bg-[#0F172A] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2A3752] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="font-mono-head text-base font-semibold text-white">
                Cross-Device Recovery & Handoff
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Open this workspace on a phone, tablet, or second browser profile signed into the same account.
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

        <div className="grid gap-5 overflow-y-auto p-5 md:grid-cols-[210px_1fr]">
          {/* QR Column */}
          <div className="flex flex-col items-center gap-3 rounded-xl border border-[#2A3752] bg-[#161F33] p-4">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR code to open this SyncWave workspace on another device"
                className="h-44 w-44 rounded-lg bg-white p-1"
              />
            ) : (
              <div className="h-44 w-44 rounded-lg bg-[#0F172A]" />
            )}
            <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
              <Smartphone className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              Scan on Tablet / Phone
            </div>
          </div>

          {/* Instructions & Devices Column */}
          <div className="space-y-4 text-xs">
            <div>
              <label className="block">
                <span className="mb-1 block font-medium text-[#CBD5E1]">
                  Reachable host URL (change to LAN IP or Vercel URL for physical devices)
                </span>
                <input
                  type="url"
                  value={baseOrigin}
                  onChange={(e) => setBaseOrigin(e.target.value)}
                  className="w-full rounded-lg border border-[#334155] bg-[#161F33] px-3 py-1.5 font-mono-head text-xs text-white focus:border-blue-400 focus:outline-none"
                />
              </label>
              {isLocalhost && (
                <p className="mt-1 text-[11px] text-amber-300">
                  Note: <code>localhost</code> only opens on this machine. For a physical tablet/phone on Wi-Fi, replace <code>localhost</code> with your PC&apos;s LAN IP (or use your deployed Vercel URL).
                </p>
              )}
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={handoffUrl}
                  aria-label="Handoff URL"
                  className="flex-1 rounded-lg border border-[#2A3752] bg-[#0B1120] px-2.5 py-1.5 font-mono-head text-[11px] text-[#94A3B8]"
                />
                <TactileButton size="sm" variant="secondary" onClick={() => void handleCopy()}>
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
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

            <div className="rounded-xl border border-[#2A3752] bg-[#161F33] p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-white">Cloud Authority Status</span>
                {isSupabaseConfigured && (
                  <button
                    type="button"
                    onClick={() => void refreshFromCloud()}
                    className="inline-flex items-center gap-1 text-[11px] text-blue-300 hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    Refresh
                  </button>
                )}
              </div>
              <p className="text-[#94A3B8] tabular-nums">
                Account: <strong className="text-white">{user?.email ?? "Not signed in (local-only mode)"}</strong>
              </p>
              <p className="text-[#94A3B8] tabular-nums">
                Cloud Rev #{serverRevision} · Local Context seq {context.seq} ({contextSync?.contextDirty ? "unsynced local" : "cloud-ack"}) · Outbox: {outbox.length}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-[#CBD5E1]">
                Known Devices ({remoteDevices.length || 1})
              </h3>
              <ul className="space-y-1.5 max-h-40 overflow-y-auto">
                <li className="flex items-center justify-between rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-white">
                    <Laptop className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    {deviceName} (This device)
                  </span>
                  <span className="font-mono-head text-[11px] text-blue-300 tabular-nums">
                    seq {context.seq}
                  </span>
                </li>
                {remoteDevices
                  .filter((d) => d.deviceId !== deviceId)
                  .map((d) => (
                    <li
                      key={d.deviceId}
                      className="flex flex-col gap-0.5 rounded-lg border border-[#2A3752] bg-[#161F33] px-3 py-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-white">{d.deviceName}</span>
                        <span className="text-[11px] text-[#64748B] tabular-nums">
                          Last seen {new Date(d.lastSeenAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#94A3B8] tabular-nums">
                        Last reported: {d.lastReportedPendingDocs ?? "unknown"} pending doc(s), context seq{" "}
                        {d.lastReportedContextSeq ?? "unknown"}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
