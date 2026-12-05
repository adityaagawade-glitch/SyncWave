import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Eye,
  FileText,
  FlaskConical,
  History,
  Laptop,
  QrCode,
  RefreshCw,
  RotateCcw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CrossDeviceHandoffModal } from "@/components/continuity/CrossDeviceHandoffModal";
import { ChordTabs } from "@/components/ui/ChordTabs";
import { DynamicButton } from "@/components/ui/DynamicButton";
import { HoldToConfirmButton } from "@/components/ui/HoldToConfirmButton";
import { SyncWaveLogo } from "@/components/ui/SyncWaveLogo";
import { TactileButton } from "@/components/ui/TactileButton";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { useSyncWaveStore } from "@/stores/syncwave-store";
import type { WorkspaceRole } from "@/types/continuity";

export function ContinuityRail() {
  const {
    workspaceId,
    deviceName,
    user,
    localRevision,
    serverRevision,
    role,
    syncState,
    simulatedOffline,
    browserOnline,
    realtimeStatus,
    lastWriteLatencyMs,
    lastReachabilityOk,
    lastSyncError,
    outbox,
    contextSync,
    conflicts,
    remoteDevices,
    deviceId,
    showContextInspector,
    setSimulatedOffline,
    setShowContextInspector,
    setShowReconstructionReport,
    switchMemberRole,
    resetDemoData,
    drainSyncQueues,
  } = useSyncWaveStore();

  const [handoffOpen, setHandoffOpen] = useState(false);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setTelemetryOpen(false);
        setDemoDrawerOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const isOffline = simulatedOffline || !browserOnline;
  const ctxDirty = contextSync?.contextDirty ?? false;
  const ctxSeq = contextSync?.contextSeq ?? 0;
  const otherDevices = remoteDevices.filter((d) => d.deviceId !== deviceId);

  const statusPill = (() => {
    if (conflicts.length > 0 || syncState === "conflict") {
      return (
        <DynamicButton
          size="sm"
          tone="danger"
          iconKey="conflict"
          icon={<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => {
            setDemoDrawerOpen(false);
            setTelemetryOpen((v) => !v);
          }}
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
          onClick={() => {
            setDemoDrawerOpen(false);
            setTelemetryOpen((v) => !v);
          }}
        >
          Offline · Saved locally
        </DynamicButton>
      );
    }
    if (!isSupabaseConfigured || !user) {
      return (
        <DynamicButton
          size="sm"
          tone="default"
          iconKey="local"
          icon={<Laptop className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => {
            setDemoDrawerOpen(false);
            setTelemetryOpen((v) => !v);
          }}
        >
          {user ? "Local-first" : "Local only"}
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
          onClick={() => setTelemetryOpen((v) => !v)}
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
          onClick={() => {
            setDemoDrawerOpen(false);
            setTelemetryOpen((v) => !v);
          }}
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
        onClick={() => {
          setDemoDrawerOpen(false);
          setTelemetryOpen((v) => !v);
        }}
      >
        {`Pending (${outbox.length})`}
      </DynamicButton>
    );
  })();

  return (
    <>
      <header
        ref={containerRef}
        className="sticky top-0 z-40 border-b border-[#272932] bg-[#0B0B0D]/90 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5">
          {/* Left: Quiet identity & live sync indicator */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/app"
              className="hover:opacity-90 transition-opacity"
            >
              <SyncWaveLogo size="sm" />
            </Link>

            <span className="hidden sm:inline text-[#272932]">/</span>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#9B9DA6]">
              <Laptop className="h-3.5 w-3.5 text-[#676973]" aria-hidden="true" />
              {deviceName}
            </span>

            <div className="relative">
              {statusPill}

              <AnimatePresence>
                {telemetryOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                    className="absolute left-0 top-10 z-50 w-80 rounded-xl border border-[#393C48] bg-[#121317] p-4 shadow-2xl"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono-head text-xs font-semibold text-[#F4F3EF]">
                        Continuity Telemetry
                      </span>
                      <span className="rounded border border-[#272932] bg-[#18191F] px-1.5 py-0.5 text-[10px] font-medium uppercase text-[#9B9DA6]">
                        {role}
                      </span>
                    </div>

                    <dl className="divide-y divide-[#272932] text-xs tabular-nums">
                      <div className="flex justify-between py-1.5 gap-2">
                        <dt className="text-[#9B9DA6]">Account</dt>
                        <dd className="truncate font-medium text-[#F4F3EF]">
                          {user?.email ?? (
                            <Link
                              to="/login"
                              onClick={() => setTelemetryOpen(false)}
                              className="text-[#E85D3F] underline"
                            >
                              Sign in for cloud sync
                            </Link>
                          )}
                        </dd>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <dt className="text-[#9B9DA6]">Document revision</dt>
                        <dd className="font-code text-[#F4F3EF]">
                          #{localRevision} / cloud #{serverRevision}
                        </dd>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <dt className="text-[#9B9DA6]">Outbox queue</dt>
                        <dd className={outbox.length > 0 ? "font-code text-[#F5C065]" : "font-code text-[#F4F3EF]"}>
                          {outbox.length} queued
                        </dd>
                      </div>
                      <div className="flex justify-between py-1.5">
                        <dt className="text-[#9B9DA6]">Context snapshot</dt>
                        <dd className={ctxDirty ? "font-code text-[#F5C065]" : "font-code text-[#6CD4A0]"}>
                          seq #{ctxSeq} ({ctxDirty ? "dirty" : "clean"})
                        </dd>
                      </div>
                      {lastWriteLatencyMs !== null && (
                        <div className="flex justify-between py-1.5">
                          <dt className="text-[#9B9DA6]">Local IDB write</dt>
                          <dd className="font-code text-[#F4F3EF]">{lastWriteLatencyMs}ms</dd>
                        </div>
                      )}
                      {isSupabaseConfigured && (
                        <div className="flex justify-between py-1.5">
                          <dt className="text-[#9B9DA6]">Reachability &amp; RT</dt>
                          <dd className="font-code text-[#F4F3EF]">
                            {lastReachabilityOk === false ? "unreachable" : realtimeStatus}
                          </dd>
                        </div>
                      )}
                      <div className="flex justify-between py-1.5">
                        <dt className="text-[#9B9DA6]">Other devices</dt>
                        <dd className="font-code text-[#F4F3EF]">
                          {otherDevices.length > 0 ? `${otherDevices.length} active` : "None yet"}
                        </dd>
                      </div>
                    </dl>
                    {lastSyncError && (
                      <p className="mt-2 rounded bg-[#E5484D]/10 px-2.5 py-1.5 text-[11px] text-[#F58A8E]">
                        {lastSyncError}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#272932] pt-3">
                      {conflicts.length > 0 && (
                        <Link
                          to={`/app/w/${workspaceId}/conflicts`}
                          onClick={() => setTelemetryOpen(false)}
                          className="w-full"
                        >
                          <TactileButton size="sm" variant="danger" className="w-full">
                            Open Conflict Resolver ({conflicts.length})
                          </TactileButton>
                        </Link>
                      )}
                      {!isOffline && outbox.length > 0 && isSupabaseConfigured && (
                        <TactileButton
                          size="sm"
                          variant="primary"
                          className="w-full"
                          onClick={() => void drainSyncQueues()}
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          Retry Sync Now
                        </TactileButton>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: 3 calm navigation & demo controls */}
          <div className="relative flex items-center gap-2">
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
              to={`/app/w/${workspaceId}/recovery`}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-[#272932] bg-[#18191F] px-2.5 text-xs font-medium text-[#F4F3EF] hover:bg-[#20222A] transition-colors"
            >
              <History className="h-3.5 w-3.5 text-[#9B9DA6]" aria-hidden="true" />
              <span className="hidden sm:inline">Recovery</span>
            </Link>

            <TactileButton
              size="sm"
              variant={demoDrawerOpen ? "primary" : "secondary"}
              onClick={() => {
                setTelemetryOpen(false);
                setDemoDrawerOpen((v) => !v);
              }}
              aria-expanded={demoDrawerOpen}
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Controls</span>
              <ChevronDown className="h-3 w-3 opacity-70" aria-hidden="true" />
            </TactileButton>

            <AnimatePresence>
              {demoDrawerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute right-0 top-10 z-50 w-72 rounded-xl border border-[#393C48] bg-[#121317] p-3.5 shadow-2xl space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#272932] pb-2">
                    <span className="font-mono-head text-xs font-semibold text-[#F4F3EF]">
                      Network &amp; Diagnostics
                    </span>
                    <span className="text-[11px] text-[#676973]">Runtime &amp; RBAC</span>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <TactileButton
                      size="sm"
                      variant={simulatedOffline ? "danger" : "secondary"}
                      className="w-full"
                      onClick={() => setSimulatedOffline(!simulatedOffline)}
                    >
                      {simulatedOffline ? (
                        <>
                          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Go Online (Resume Sync)
                        </>
                      ) : (
                        <>
                          <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                          Go Offline (Queue Edits)
                        </>
                      )}
                    </TactileButton>

                    <TactileButton
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      onClick={() => window.location.reload()}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Simulate Browser Restart
                    </TactileButton>

                    <div className="grid grid-cols-2 gap-1.5">
                      <TactileButton
                        size="sm"
                        variant={showContextInspector ? "primary" : "secondary"}
                        className="w-full"
                        onClick={() => {
                          setShowContextInspector(!showContextInspector);
                          setDemoDrawerOpen(false);
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Context Tree
                      </TactileButton>

                      <TactileButton
                        size="sm"
                        variant="secondary"
                        className="w-full"
                        onClick={() => {
                          setShowReconstructionReport(true);
                          setDemoDrawerOpen(false);
                        }}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Report
                      </TactileButton>
                    </div>
                  </div>

                  <div className="border-t border-[#272932] pt-2.5">
                    <span className="mb-1.5 block text-[11px] text-[#9B9DA6]">
                      Server Permission Role
                    </span>
                    <ChordTabs<WorkspaceRole>
                      ariaLabel="Demo role switcher"
                      value={role}
                      onValueChange={(nextRole) => void switchMemberRole(nextRole)}
                      items={[
                        { value: "owner", label: "Owner" },
                        { value: "editor", label: "Editor" },
                        { value: "viewer", label: "Viewer" },
                      ]}
                    />
                  </div>

                  <div className="border-t border-[#272932] pt-2.5">
                    <HoldToConfirmButton
                      label="Hold to Reset Workspace"
                      onConfirm={() => {
                        void resetDemoData();
                        setDemoDrawerOpen(false);
                      }}
                      className="w-full"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>
      <CrossDeviceHandoffModal open={handoffOpen} onClose={() => setHandoffOpen(false)} />
    </>
  );
}
