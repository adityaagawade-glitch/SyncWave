import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  CloudOff,
  Eye,
  FileText,
  FlaskConical,
  Laptop,
  QrCode,
  RefreshCw,
  RotateCcw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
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
    serverRole,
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

  const { pathname } = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [demoDrawerOpen, setDemoDrawerOpen] = useState(false);
  const [telemetryPos, setTelemetryPos] = useState({ top: 68, left: 16 });
  const [controlsPos, setControlsPos] = useState({ top: 68, right: 16 });
  const containerRef = useRef<HTMLDivElement>(null);
  const telemetryTriggerRef = useRef<HTMLDivElement>(null);
  const controlsTriggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!popoverRef.current || !popoverRef.current.contains(target))
      ) {
        setTelemetryOpen(false);
        setDemoDrawerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTelemetryOpen(false);
        setDemoDrawerOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (telemetryOpen && telemetryTriggerRef.current) {
      const rect = telemetryTriggerRef.current.getBoundingClientRect();
      setTelemetryPos({
        top: rect.bottom + 8,
        left: Math.max(12, Math.min(rect.left, window.innerWidth - 332)),
      });
    }
  }, [telemetryOpen]);

  useEffect(() => {
    if (demoDrawerOpen && controlsTriggerRef.current) {
      const rect = controlsTriggerRef.current.getBoundingClientRect();
      setControlsPos({
        top: rect.bottom + 8,
        right: Math.max(12, window.innerWidth - rect.right),
      });
    }
  }, [demoDrawerOpen]);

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
        {outbox.length > 0 ? `Pending (${outbox.length})` : "Pending (context)"}
      </DynamicButton>
    );
  })();

  return (
    <>
      <header
        ref={containerRef}
        className="sticky top-0 z-40 border-b border-[rgba(191,198,209,0.16)] bg-[#090A0C]/95 backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4">
          {/* Left: Identity, Website Home link & Live Sync indicator */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              title="Back to SyncWave Website"
              className="hover:opacity-90 transition-opacity"
            >
              <SyncWaveLogo size="sm" />
            </Link>

            <span className="hidden sm:inline h-4 w-px bg-[rgba(191,198,209,0.18)]" aria-hidden="true" />

            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] text-[#A4ABB5]">
              <Laptop className="h-3.5 w-3.5 text-[#777F8B]" aria-hidden="true" />
              {deviceName}
            </span>

            <div ref={telemetryTriggerRef} className="relative">
              {statusPill}
            </div>
          </div>

          {/* Center: Unified Single-App Navigation */}
          <nav aria-label="Workspace navigation" className="hidden lg:flex items-center gap-1">
            {[
              { label: "Workspaces", to: "/app", active: pathname === "/app" },
              {
                label: "Studio",
                to: `/app/w/${workspaceId}`,
                active:
                  (pathname.startsWith("/app/w/") || pathname.startsWith("/app/workspaces/")) &&
                  !pathname.endsWith("/recovery") &&
                  !pathname.endsWith("/conflicts"),
              },
              {
                label: "Recovery",
                to: `/app/w/${workspaceId}/recovery`,
                active: pathname.endsWith("/recovery") || pathname.includes("/app/history/"),
              },
              {
                label: conflicts.length > 0 ? `Conflicts (${conflicts.length})` : "Conflicts",
                to: `/app/w/${workspaceId}/conflicts`,
                active: pathname.endsWith("/conflicts"),
                alert: conflicts.length > 0,
              },
              {
                label: "Devices",
                to: "/app/devices",
                active: pathname === "/app/devices" || pathname === "/app/settings",
              },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  item.active
                    ? "bg-[rgba(191,198,209,0.08)] text-[#F2F3F5]"
                    : item.alert
                    ? "text-[#F07178] hover:bg-[#F07178]/10"
                    : "text-[#A4ABB5] hover:bg-[rgba(191,198,209,0.055)] hover:text-[#F2F3F5]"
                }`}
              >
                {item.label}
                {item.active && (
                  <motion.span
                    layoutId={shouldReduceMotion ? undefined : "app-nav-underline"}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-[15px] h-0.5 rounded-full bg-[#C65A35]"
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Right: Auth / Settings + Handoff + Diagnostics */}
          <div ref={controlsTriggerRef} className="relative flex items-center gap-2">
            {user ? (
              <Link
                to="/app/settings"
                title={`Signed in as ${user.email}`}
                className="hidden sm:inline-flex h-7 items-center rounded-lg border border-[rgba(191,198,209,0.16)] bg-[rgba(191,198,209,0.055)] px-2.5 text-xs font-medium text-[#A4ABB5] hover:text-[#F2F3F5] transition-colors max-w-[140px] truncate"
              >
                {user.email ?? "Account"}
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden sm:inline-flex h-7 items-center rounded-lg border border-[rgba(191,198,209,0.16)] bg-[rgba(191,198,209,0.055)] px-2.5 text-xs font-medium text-[#A4ABB5] hover:text-[#F2F3F5] transition-colors"
              >
                Sign In
              </Link>
            )}

            <TactileButton
              size="sm"
              variant="secondary"
              onClick={() => setHandoffOpen(true)}
              title="Open QR code and handoff link for another phone or tablet"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Handoff</span>
            </TactileButton>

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
          </div>
        </div>

        {/* Mobile / Tablet unified one-roof sub-nav */}
        <nav
          aria-label="Mobile workspace navigation"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-[rgba(191,198,209,0.12)] px-4 py-2 lg:hidden"
        >
          {[
            { label: "Workspaces", to: "/app", active: pathname === "/app" },
            {
              label: "Studio",
              to: `/app/w/${workspaceId}`,
              active:
                (pathname.startsWith("/app/w/") || pathname.startsWith("/app/workspaces/")) &&
                !pathname.endsWith("/recovery") &&
                !pathname.endsWith("/conflicts"),
            },
            {
              label: "Recovery",
              to: `/app/w/${workspaceId}/recovery`,
              active: pathname.endsWith("/recovery"),
            },
            {
              label: conflicts.length > 0 ? `Conflicts (${conflicts.length})` : "Conflicts",
              to: `/app/w/${workspaceId}/conflicts`,
              active: pathname.endsWith("/conflicts"),
            },
            {
              label: "Devices",
              to: "/app/devices",
              active: pathname === "/app/devices" || pathname === "/app/settings",
            },
            { label: user ? "Settings" : "Sign In", to: user ? "/app/settings" : "/login", active: false },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${
                item.active
                  ? "bg-[#C65A35] text-white"
                  : "bg-[rgba(191,198,209,0.06)] text-[#A4ABB5]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      {typeof document !== "undefined" &&
        createPortal(
          <div ref={popoverRef}>
            <AnimatePresence>
              {telemetryOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  style={{ top: telemetryPos.top, left: telemetryPos.left }}
                  className="glass-popover fixed z-[70] w-80 rounded-2xl p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono-head text-xs font-semibold text-[#F2F3F5]">
                      Continuity Telemetry
                    </span>
                    <span className="rounded border border-[rgba(191,198,209,0.18)] bg-[#090A0C] px-1.5 py-0.5 text-[10px] font-medium uppercase text-[#A4ABB5]">
                      {role}
                      {serverRole && serverRole !== role ? ` (srv ${serverRole})` : ""}
                    </span>
                  </div>

                  <dl className="divide-y divide-[rgba(191,198,209,0.14)] text-xs tabular-nums">
                    <div className="flex justify-between py-1.5 gap-2">
                      <dt className="text-[#A4ABB5]">Account</dt>
                      <dd className="truncate font-medium text-[#F2F3F5]">
                        {user?.email ?? (
                          <Link
                            to="/login"
                            onClick={() => setTelemetryOpen(false)}
                            className="text-[#C65A35] underline"
                          >
                            Sign in for cloud sync
                          </Link>
                        )}
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <dt className="text-[#A4ABB5]">Document revision</dt>
                      <dd className="font-code text-[#F2F3F5]">
                        #{localRevision} / cloud #{serverRevision}
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <dt className="text-[#A4ABB5]">Outbox queue</dt>
                      <dd className={outbox.length > 0 ? "font-code text-[#EAB45B]" : "font-code text-[#F2F3F5]"}>
                        {outbox.length} queued
                      </dd>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <dt className="text-[#A4ABB5]">Context snapshot</dt>
                      <dd className={ctxDirty ? "font-code text-[#EAB45B]" : "font-code text-[#B8F34A]"}>
                        seq #{ctxSeq} ({ctxDirty ? "dirty" : "clean"})
                      </dd>
                    </div>
                    {lastWriteLatencyMs !== null && (
                      <div className="flex justify-between py-1.5">
                        <dt className="text-[#A4ABB5]">Local IDB write</dt>
                        <dd className="font-code text-[#F2F3F5]">{lastWriteLatencyMs}ms</dd>
                      </div>
                    )}
                    {isSupabaseConfigured && (
                      <div className="flex justify-between py-1.5">
                        <dt className="text-[#A4ABB5]">Reachability &amp; RT</dt>
                        <dd className="font-code text-[#F2F3F5]">
                          {lastReachabilityOk === false ? "unreachable" : realtimeStatus}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between py-1.5">
                      <dt className="text-[#A4ABB5]">Other devices</dt>
                      <dd className="font-code text-[#F2F3F5]">
                        {otherDevices.length > 0 ? `${otherDevices.length} active` : "None yet"}
                      </dd>
                    </div>
                  </dl>
                  {lastSyncError && (
                    <p className="mt-2 rounded bg-[#F07178]/10 px-2.5 py-1.5 text-[11px] text-[#F07178]">
                      {lastSyncError}
                    </p>
                  )}

                  {outbox.length > 0 && (
                    <div className="mt-2.5 space-y-1.5 rounded-lg border border-[#EAB45B]/30 bg-[#090A0C] p-2.5">
                      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#EAB45B]">
                        <span>Queued Outbox ({outbox.length})</span>
                        <span>Local rev #{localRevision}</span>
                      </div>
                      <ul className="max-h-28 space-y-1 overflow-y-auto text-[11px]">
                        {outbox.slice(0, 4).map((op) => (
                          <li
                            key={op.operationId}
                            className="flex items-center justify-between gap-2 rounded bg-[#18191F] px-2 py-1"
                          >
                            <span className="truncate text-[#F2F3F5]">{op.changeSummary}</span>
                            <span className="shrink-0 font-code text-[10px] text-[#EAB45B] tabular-nums">
                              base #{op.expectedRevision}
                              {op.attempts > 0 ? ` · ${op.attempts}x` : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-[rgba(191,198,209,0.16)] pt-3">
                    <Link
                      to={`/app/w/${workspaceId}/recovery`}
                      onClick={() => setTelemetryOpen(false)}
                      className="text-[11px] font-medium text-[#C65A35] hover:underline"
                    >
                      Open Recovery Intelligence Centre →
                    </Link>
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

              {demoDrawerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  style={{ top: controlsPos.top, right: controlsPos.right }}
                  className="glass-popover fixed z-[70] w-[300px] rounded-2xl p-4 space-y-3.5"
                >
                  <div className="border-b border-[rgba(191,198,209,0.16)] pb-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F2F3F5]">
                      NETWORK &amp; DIAGNOSTICS
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#777F8B]">
                      Runtime and permissions.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A4ABB5]">
                        CONNECTION
                      </span>
                      <span
                        className={`text-[10px] font-medium ${
                          isOffline ? "text-[#EAB45B]" : "text-[#B8F34A]"
                        }`}
                      >
                        {isOffline ? "Offline" : "Online"}
                      </span>
                    </div>
                    <TactileButton
                      size="sm"
                      variant={simulatedOffline ? "danger" : "secondary"}
                      className="w-full"
                      onClick={() => setSimulatedOffline(!simulatedOffline)}
                    >
                      {simulatedOffline ? (
                        <>
                          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Reconnect (Resume Sync)
                        </>
                      ) : (
                        <>
                          <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                          Go Offline (Queue Edits)
                        </>
                      )}
                    </TactileButton>
                  </div>

                  <div className="space-y-2 border-t border-[rgba(191,198,209,0.14)] pt-3">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A4ABB5]">
                      RECOVERY SIMULATION
                    </span>
                    <TactileButton
                      size="sm"
                      variant="secondary"
                      className="w-full"
                      onClick={() => window.location.reload()}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Simulate Browser Restart
                    </TactileButton>

                    <div className="grid grid-cols-2 gap-2">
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
                        Diagnostic Report
                      </TactileButton>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-[rgba(191,198,209,0.14)] pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A4ABB5]">
                        PERMISSION PREVIEW
                      </span>
                      <span className="text-[10px] text-[#777F8B]">Local UI only</span>
                    </div>
                    <ChordTabs<WorkspaceRole>
                      ariaLabel="Permission preview role"
                      value={role}
                      onValueChange={(nextRole) => void switchMemberRole(nextRole)}
                      items={[
                        { value: "owner", label: "Owner" },
                        { value: "editor", label: "Editor" },
                        { value: "viewer", label: "Viewer" },
                      ]}
                    />
                  </div>

                  <div className="space-y-2 border-t border-[rgba(191,198,209,0.14)] pt-3">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F07178]">
                      DESTRUCTIVE ACTIONS
                    </span>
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
          </div>,
          document.body
        )}
      <CrossDeviceHandoffModal open={handoffOpen} onClose={() => setHandoffOpen(false)} />
    </>
  );
}
