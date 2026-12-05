import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Eye,
  History,
  Laptop,
  QrCode,
  RefreshCw,
  RotateCcw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { CrossDeviceHandoffModal } from "@/components/continuity/CrossDeviceHandoffModal";
import { DynamicButton } from "@/components/ui/DynamicButton";
import { TactileButton } from "@/components/ui/TactileButton";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";

export function ContinuityRail() {
  const {
    workspaceId,
    deviceName,
    localRevision,
    serverRevision,
    role,
    syncState,
    simulatedOffline,
    browserOnline,
    realtimeStatus,
    lastWriteLatencyMs,
    outbox,
    contextSync,
    conflicts,
    remoteDevices,
    deviceId,
    showContextInspector,
    setSimulatedOffline,
    setShowContextInspector,
    setShowReconstructionReport,
    drainSyncQueues,
  } = useSyncWaveStore();

  const [handoffOpen, setHandoffOpen] = useState(false);

  const isOffline = simulatedOffline || !browserOnline;
  const ctxDirty = contextSync?.contextDirty ?? false;
  const ctxSeq = contextSync?.contextSeq ?? 0;
  const otherDevices = remoteDevices.filter((d) => d.deviceId !== deviceId);

  const handleRestartSimulation = async () => {
    window.location.reload();
  };

  const statusPill = (() => {
    if (conflicts.length > 0 || syncState === "conflict") {
      return (
        <DynamicButton
          size="sm"
          tone="danger"
          iconKey="conflict"
          icon={<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => setShowReconstructionReport(true)}
          title="Open details or resolve document conflict"
        >
          {`Conflict (${conflicts.length})`}
        </DynamicButton>
      );
    }
    if (isOffline) {
      return (
        <DynamicButton
          size="sm"
          tone="warning"
          iconKey="offline"
          icon={<CloudOff className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => setShowContextInspector(!showContextInspector)}
          title="Saved locally in IndexedDB while offline"
        >
          Offline · Saved locally
        </DynamicButton>
      );
    }
    if (!isSupabaseConfigured) {
      return (
        <DynamicButton
          size="sm"
          tone="default"
          iconKey="local"
          icon={<Laptop className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => setShowContextInspector(!showContextInspector)}
        >
          Local-first
        </DynamicButton>
      );
    }
    if (syncState === "syncing") {
      return (
        <DynamicButton
          size="sm"
          tone="primary"
          iconKey="syncing"
          icon={<RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
        >
          Syncing…
        </DynamicButton>
      );
    }
    if (outbox.length === 0 && !ctxDirty) {
      return (
        <DynamicButton
          size="sm"
          tone="success"
          iconKey="synced"
          icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => setShowContextInspector(!showContextInspector)}
        >
          All synced
        </DynamicButton>
      );
    }
    return (
      <DynamicButton
        size="sm"
        tone="warning"
        iconKey="pending"
        icon={<Activity className="h-3.5 w-3.5" aria-hidden="true" />}
        onClick={() => void drainSyncQueues()}
      >
        {`Pending (${outbox.length})`}
      </DynamicButton>
    );
  })();

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#2A3752] bg-[#0F172A]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-2">
          {/* Left: Brand & Status */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/app"
              className="font-mono-head text-sm font-semibold tracking-tight text-white hover:text-blue-300 transition-colors"
            >
              SyncWave
            </Link>
            <span className="text-xs text-[#64748B]">|</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8]">
              <Laptop className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              {deviceName}
            </span>
            <span className="rounded border border-[#2A3752] bg-[#161F33] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[#CBD5E1]">
              {role}
            </span>
            {statusPill}
          </div>

        {/* Center: Real Telemetry (No fabricated metrics) */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8] tabular-nums">
          <span title="Local revision vs Cloud-acknowledged revision">
            Rev{" "}
            <strong className="font-mono-head text-[#F8FAFC]">
              #{localRevision}
            </strong>
            <span className="text-[#64748B]"> / cloud </span>
            <strong className="font-mono-head text-[#F8FAFC]">
              #{serverRevision}
            </strong>
          </span>
          <span className="text-[#334155]">•</span>
          <span title="Document commit outbox">
            Doc Outbox:{" "}
            <strong className={outbox.length > 0 ? "text-amber-300" : "text-[#F8FAFC]"}>
              {outbox.length}
            </strong>
          </span>
          <span className="text-[#334155]">•</span>
          <span title="Context snapshot sequence">
            Context seq{" "}
            <strong className="font-mono-head text-[#F8FAFC]">{ctxSeq}</strong>{" "}
            <span className={ctxDirty ? "text-amber-300" : "text-emerald-400"}>
              ({ctxDirty ? "dirty" : "clean"})
            </span>
          </span>
          {lastWriteLatencyMs !== null && (
            <>
              <span className="hidden sm:inline text-[#334155]">•</span>
              <span className="hidden sm:inline" title="Measured IndexedDB write latency">
                IDB {lastWriteLatencyMs}ms
              </span>
            </>
          )}
          {isSupabaseConfigured && (
            <>
              <span className="hidden md:inline text-[#334155]">•</span>
              <span className="hidden md:inline text-[#64748B]">
                RT: {realtimeStatus}
              </span>
            </>
          )}
          {otherDevices.length > 0 && (
            <>
              <span className="hidden lg:inline text-[#334155]">•</span>
              <span className="hidden lg:inline text-blue-300">
                {otherDevices.length} other device(s)
              </span>
            </>
          )}
        </div>

        {/* Right: Real Demo Tools & Surfaces */}
        <div className="flex flex-wrap items-center gap-1.5">
          <TactileButton
            size="sm"
            variant={simulatedOffline ? "danger" : "secondary"}
            onClick={() => setSimulatedOffline(!simulatedOffline)}
            title="Demo Tool: block or restore real sync transport"
          >
            {simulatedOffline ? (
              <>
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                Go Online
              </>
            ) : (
              <>
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                Go Offline
              </>
            )}
          </TactileButton>

          <TactileButton
            size="sm"
            variant="secondary"
            onClick={handleRestartSimulation}
            title="Demo Tool: execute a real browser reload and resume"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Simulate Restart</span>
          </TactileButton>

          {!isOffline && outbox.length > 0 && isSupabaseConfigured && (
            <TactileButton
              size="sm"
              variant="primary"
              onClick={() => void drainSyncQueues()}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry Sync
            </TactileButton>
          )}

          <TactileButton
            size="sm"
            variant={showContextInspector ? "primary" : "ghost"}
            onClick={() => setShowContextInspector(!showContextInspector)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Context</span>
          </TactileButton>

          <TactileButton
            size="sm"
            variant="ghost"
            onClick={() => setShowReconstructionReport(true)}
          >
            Report
          </TactileButton>

            <TactileButton
              size="sm"
              variant="secondary"
              onClick={() => setHandoffOpen(true)}
              title="Open QR code and handoff link for another phone or tablet"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Handoff</span>
            </TactileButton>

            <Link
              to={`/app/recovery/${workspaceId}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#334155] bg-[#1E293B] px-2.5 text-xs font-medium text-[#F8FAFC] hover:bg-[#273549]"
            >
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Recovery</span>
            </Link>
          </div>
        </div>
      </header>
      <CrossDeviceHandoffModal open={handoffOpen} onClose={() => setHandoffOpen(false)} />
    </>
  );
}
