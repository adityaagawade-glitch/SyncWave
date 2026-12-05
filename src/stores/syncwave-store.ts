import type { User } from "@supabase/supabase-js";
import { create } from "zustand";
import { mergeDocument } from "@/engine/conflict-resolver/merge";
import {
  commitContextLocally,
  db,
  loadValidatedContext,
  loadValidatedWorkspace,
  requestPersistentStorage,
  saveDocumentCommitTransaction,
} from "@/engine/local-persistence/db";
import { computeResumePlan } from "@/engine/resume-engine/resume";
import {
  computeBackoffMs,
  transitionSyncState,
} from "@/engine/sync-engine/state-machine";
import {
  enqueueOrCoalesceOutbox,
  withSyncLeaderLock,
} from "@/engine/sync-engine/outbox";
import {
  createDefaultContext,
  createSeededDocument,
  DEMO_WORKSPACE_ID,
} from "@/engine/workspace-adapter/seed-data";
import { createWorkspaceByType } from "@/engine/workspace-adapter/adapters";
import { detectViewportClass } from "@/engine/workspace-adapter/studio-adapter";
import {
  recordPublishStepProgress,
  recordPublishSubmissionOutcome,
} from "@/modules/action-ledger/action-ledger.service";
import { recordContinuityEvent } from "@/modules/continuity-guardian/guardian.engine";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  commitOperationToCloud,
  createCloudInvite,
  ensureCloudSeededWorkspace,
  fetchAuthoritativeWorkspace,
  listCloudWorkspaces,
  probeCloudReachability,
  pushContextToCloud,
  redeemCloudInvite,
  resolveOrCreatePrimaryCloudWorkspace,
  sendDeviceHeartbeat,
  setWorkspaceMemberRole,
} from "@/integrations/supabase/sync-transport";
import type {
  CheckpointRecord,
  CloudContextSnapshot,
  ConflictRecord,
  ContextSyncMeta,
  DashboardWidget,
  OutboxOperation,
  RemoteDeviceStatus,
  ResumePlan,
  SyncMachineState,
  WorkflowStage,
  WorkspaceCategory,
  WorkspaceContext,
  WorkspaceDocument,
  WorkspaceRole,
} from "@/types/continuity";

function getOrCreateDeviceIdentity(): { deviceId: string; deviceName: string } {
  if (typeof window === "undefined") {
    return { deviceId: "server-render", deviceName: "Server" };
  }
  let deviceId = window.localStorage.getItem("syncwave_device_id");
  if (!deviceId) {
    deviceId = `dev-${crypto.randomUUID().slice(0, 8)}`;
    window.localStorage.setItem("syncwave_device_id", deviceId);
  }
  let deviceName = window.localStorage.getItem("syncwave_device_name");
  if (!deviceName) {
    const ua = navigator.userAgent;
    const label = /Mobile|Android|iPhone/i.test(ua)
      ? "Mobile Browser"
      : /iPad|Tablet/i.test(ua)
      ? "Tablet Browser"
      : "Laptop Browser";
    deviceName = `${label} (${deviceId.slice(4, 8)})`;
    window.localStorage.setItem("syncwave_device_name", deviceName);
  }
  return { deviceId, deviceName };
}

export interface UndoActionItem {
  id: string;
  message: string;
  kind: "delete_widget" | "discard_draft";
  snapshotDoc?: WorkspaceDocument;
  widgetId?: string;
  prevDraft?: WorkspaceContext["drafts"][string];
}

export interface UndoHistoryEntry {
  summary: string;
  beforeDoc: WorkspaceDocument;
  afterDoc: WorkspaceDocument;
}

export interface WorkspaceListItem {
  id: string;
  title: string;
  workspaceType: WorkspaceCategory;
  localRevision: number;
  serverRevision: number;
  updatedAt: number;
}

export interface SyncWaveState {
  deviceId: string;
  deviceName: string;
  user: User | null;
  authChecked: boolean;
  authExpiredOffline: boolean;

  workspaceId: string;
  document: WorkspaceDocument;
  context: WorkspaceContext;
  localRevision: number;
  serverRevision: number;
  role: WorkspaceRole;

  syncState: SyncMachineState;
  simulatedOffline: boolean;
  browserOnline: boolean;
  realtimeStatus: "disconnected" | "subscribed" | "polling_fallback";
  lastWriteLatencyMs: number | null;
  lastSyncError: string | null;
  lastReachabilityOk: boolean | null;
  nextRetryAt: number | null;
  storagePersisted: boolean | null;
  availableWorkspaces: WorkspaceListItem[];

  outbox: OutboxOperation[];
  contextSync: ContextSyncMeta | null;
  conflicts: ConflictRecord[];
  snapshots: CheckpointRecord[];
  remoteDevices: RemoteDeviceStatus[];

  resumePlan: ResumePlan | null;
  showResumeCard: boolean;
  showReconstructionReport: boolean;
  showContextInspector: boolean;
  loadingWorkspace: boolean;
  lastUndoNotice: UndoActionItem | null;
  undoStack: UndoHistoryEntry[];
  redoStack: UndoHistoryEntry[];

  // Actions
  clearUndoNotice: () => void;
  triggerUndoNotice: () => Promise<void>;
  undoDocument: () => Promise<void>;
  redoDocument: () => Promise<void>;
  switchMemberRole: (newRole: WorkspaceRole) => Promise<{ error?: string }>;
  initAuth: () => () => void;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInWithOtp: (email: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: (wipeLocal?: boolean) => Promise<void>;
  createInvite: (role: "editor" | "viewer") => Promise<{ code?: string; error?: string }>;
  joinWorkspaceByCode: (code: string) => Promise<{ workspaceId?: string; error?: string }>;
  setDeviceName: (name: string) => void;
  setSimulatedOffline: (offline: boolean) => void;
  setShowResumeCard: (show: boolean) => void;
  setShowReconstructionReport: (show: boolean) => void;
  setShowContextInspector: (show: boolean) => void;

  loadWorkspacesList: () => Promise<void>;
  createWorkspace: (title: string, workspaceType?: WorkspaceCategory) => Promise<string>;
  loadWorkspace: (workspaceId?: string) => Promise<void>;
  applyResumePlan: () => Promise<void>;
  refreshFromCloud: () => Promise<void>;
  drainSyncQueues: () => Promise<void>;

  // Context layer mutations (never create document revisions)
  setWorkflowStage: (stage: WorkflowStage) => Promise<void>;
  selectWidget: (widgetId: string | null) => Promise<void>;
  setInspectorTab: (tab: "data" | "layout" | "style") => Promise<void>;
  setFilters: (filters: WorkspaceContext["navigation"]["filters"]) => Promise<void>;
  setSearch: (search: string) => Promise<void>;
  setViewportZoom: (zoom: number) => Promise<void>;
  setViewportPan: (centerX: number, centerY: number) => Promise<void>;
  resetViewport: () => Promise<void>;
  reorderWidget: (widgetId: string, direction: "up" | "down") => Promise<void>;
  togglePanel: (panel: string) => Promise<void>;
  updateDraft: (
    widgetId: string,
    patch: WorkspaceContext["drafts"][string]
  ) => Promise<void>;
  discardDraft: (widgetId: string) => Promise<void>;
  updateFormulaScratchpad: (expression: string, inputs: Record<string, number>) => Promise<void>;
  updatePublishWizard: (
    step: 1 | 2 | 3 | 4,
    answers?: Partial<NonNullable<WorkspaceContext["publishWizard"]>["answers"]>
  ) => Promise<void>;

  // Document layer mutations (create local txn + outbox operation)
  updateAdapterContext: (patch: Record<string, unknown>) => Promise<void>;
  commitUniversalDocument: (nextDoc: WorkspaceDocument, changeSummary: string) => Promise<void>;
  commitDraftsToDocument: (widgetId?: string) => Promise<void>;
  addWidget: (type: DashboardWidget["type"]) => Promise<void>;
  moveResizeWidget: (widgetId: string, x: number, y: number, w: number, h: number) => Promise<void>;
  duplicateWidget: (widgetId: string) => Promise<void>;
  deleteWidget: (widgetId: string) => Promise<void>;
  publishWorkspaceDemo: () => Promise<void>;

  // Conflict & Recovery
  resolveConflict: (conflictId: string, resolvedDoc: WorkspaceDocument) => Promise<void>;
  restoreRevision: (doc: WorkspaceDocument, fromRevision: number) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const initialIdentity = getOrCreateDeviceIdentity();
let contextSyncTimer: ReturnType<typeof setTimeout> | null = null;
let syncRetryTimer: ReturnType<typeof setTimeout> | null = null;
let realtimeChannel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let bcChannel: BroadcastChannel | null = null;

function notifyOtherTabs(workspaceId: string) {
  if (typeof BroadcastChannel === "undefined") return;
  if (!bcChannel) bcChannel = new BroadcastChannel("syncwave-tabs");
  bcChannel.postMessage({ type: "syncwave-updated", workspaceId, at: Date.now() });
}

export const useSyncWaveStore = create<SyncWaveState>((set, get) => ({
  deviceId: initialIdentity.deviceId,
  deviceName: initialIdentity.deviceName,
  user: null,
  authChecked: !isSupabaseConfigured,
  authExpiredOffline: false,

  workspaceId: DEMO_WORKSPACE_ID,
  document: createSeededDocument(DEMO_WORKSPACE_ID),
  context: createDefaultContext(
    DEMO_WORKSPACE_ID,
    initialIdentity.deviceId,
    initialIdentity.deviceName
  ),
  localRevision: 1,
  serverRevision: isSupabaseConfigured ? 0 : 1,
  role: "owner",

  syncState: "idle",
  simulatedOffline: false,
  browserOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
  realtimeStatus: "disconnected",
  lastWriteLatencyMs: null,
  lastSyncError: null,
  lastReachabilityOk: null,
  nextRetryAt: null,
  storagePersisted: null,
  availableWorkspaces: [],

  outbox: [],
  contextSync: null,
  conflicts: [],
  snapshots: [],
  remoteDevices: [],

  resumePlan: null,
  showResumeCard: false,
  showReconstructionReport: false,
  showContextInspector: false,
  loadingWorkspace: false,
  lastUndoNotice: null,
  undoStack: [],
  redoStack: [],

  clearUndoNotice: () => set({ lastUndoNotice: null }),

  undoDocument: async () => {
    const { undoStack, workspaceId, localRevision, serverRevision, deviceId, role, document } = get();
    if (role === "viewer" || undoStack.length === 0) return;
    const entry = undoStack[undoStack.length - 1];
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const summary = `Undo: ${entry.summary}`;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: entry.beforeDoc,
      changeSummary: summary,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: entry.beforeDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    const nextCtx: WorkspaceContext = {
      ...get().context,
      undoSummary: summary,
      seq: get().context.seq + 1,
    };
    const { meta } = await commitContextLocally(db, nextCtx);
    set({
      document: entry.beforeDoc,
      context: { ...nextCtx, seq: meta.contextSeq },
      contextSync: meta,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: undoStack.slice(0, -1),
      redoStack: [...get().redoStack, entry].slice(-15),
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    notifyOtherTabs(workspaceId);
    void get().drainSyncQueues();
  },

  redoDocument: async () => {
    const { redoStack, workspaceId, localRevision, serverRevision, deviceId, role, document } = get();
    if (role === "viewer" || redoStack.length === 0) return;
    const entry = redoStack[redoStack.length - 1];
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const summary = `Redo: ${entry.summary}`;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: entry.afterDoc,
      changeSummary: summary,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: entry.afterDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    const nextCtx: WorkspaceContext = {
      ...get().context,
      undoSummary: summary,
      seq: get().context.seq + 1,
    };
    const { meta } = await commitContextLocally(db, nextCtx);
    set({
      document: entry.afterDoc,
      context: { ...nextCtx, seq: meta.contextSeq },
      contextSync: meta,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, entry].slice(-15),
      redoStack: redoStack.slice(0, -1),
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    notifyOtherTabs(workspaceId);
    void get().drainSyncQueues();
  },

  triggerUndoNotice: async () => {
    const notice = get().lastUndoNotice;
    if (!notice) return;
    set({ lastUndoNotice: null });

    if (notice.kind === "delete_widget" && notice.snapshotDoc) {
      const { workspaceId, localRevision, serverRevision, deviceId, document } = get();
      const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
      const op = await enqueueOrCoalesceOutbox(db, {
        workspaceId,
        expectedRevision: expectedRev,
        baseState: document,
        desiredState: notice.snapshotDoc,
        changeSummary: "Restored deleted widget via Undo",
        deviceId,
      });
      const { latencyMs } = await saveDocumentCommitTransaction(db, {
        workspaceId,
        document: notice.snapshotDoc,
        localRevision: localRevision + 1,
        serverRevision,
        checkpointReason: op.changeSummary,
        deviceId,
      });
      const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
      const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
      set({
        document: notice.snapshotDoc,
        localRevision: localRevision + 1,
        outbox,
        snapshots,
        lastWriteLatencyMs: latencyMs,
        syncState: get().simulatedOffline ? "offline" : "pending",
      });
      void get().drainSyncQueues();
    } else if (notice.kind === "discard_draft" && notice.widgetId && notice.prevDraft) {
      await get().updateDraft(notice.widgetId, notice.prevDraft);
    }
  },

  switchMemberRole: async (newRole) => {
    const { workspaceId, user, simulatedOffline, browserOnline } = get();
    if (isSupabaseConfigured && user && !simulatedOffline && browserOnline) {
      const res = await setWorkspaceMemberRole(workspaceId, user.id, newRole);
      if (!res.ok) return { error: res.error };
      set({ role: newRole });
      await get().refreshFromCloud();
      return {};
    }
    set({ role: newRole });
    return {};
  },

  initAuth: () => {
    const onOnline = () => {
      set({ browserOnline: true });
      if (!get().simulatedOffline) {
        void get().drainSyncQueues();
      }
    };
    const onOffline = () => set({ browserOnline: false, syncState: "offline" });

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        void commitContextLocally(db, get().context);
      } else if (isSupabaseConfigured && get().user && !get().simulatedOffline) {
        void (async () => {
          const probe = await probeCloudReachability();
          if (probe.reachable) {
            if (get().lastReachabilityOk === false || get().syncState === "offline") {
              set({ lastReachabilityOk: true, lastSyncError: null });
              void get().drainSyncQueues();
              void get().refreshFromCloud();
            }
          } else {
            set({
              lastReachabilityOk: false,
              syncState: "offline",
              lastSyncError: probe.error ?? "Network connection lost — buffering locally",
            });
          }
        })();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Continuous background network reachability sensor (every 12s)
    const reachabilityInterval = window.setInterval(() => {
      if (!isSupabaseConfigured || !get().user || get().simulatedOffline || document.visibilityState === "hidden") {
        return;
      }
      void (async () => {
        const probe = await probeCloudReachability();
        if (!probe.reachable) {
          if (get().lastReachabilityOk !== false || get().syncState !== "offline") {
            set({
              lastReachabilityOk: false,
              syncState: "offline",
              lastSyncError: probe.error ?? "Network connection lost — queued locally",
            });
          }
        } else if (get().lastReachabilityOk === false || get().syncState === "offline") {
          set({ lastReachabilityOk: true, lastSyncError: null });
          void get().drainSyncQueues();
          void get().refreshFromCloud();
        } else {
          set({ lastReachabilityOk: true });
        }
      })();
    }, 12_000);

    let tabChannel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      tabChannel = new BroadcastChannel("syncwave-tabs");
      tabChannel.onmessage = (evt) => {
        const msg = evt.data as { workspaceId?: string } | undefined;
        if (msg?.workspaceId && msg.workspaceId === get().workspaceId) {
          void get().loadWorkspace(msg.workspaceId);
        }
      };
    }

    let sub: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.getSession().then(({ data }) => {
        set({ user: data.session?.user ?? null, authChecked: true });
      });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        const prevUser = get().user;
        set({
          user: session?.user ?? null,
          authChecked: true,
          authExpiredOffline: Boolean(prevUser && !session?.user && !navigator.onLine),
        });
        if (session?.user && !get().simulatedOffline) {
          void get().refreshFromCloud();
        }
      });
      sub = data.subscription;
    } else {
      set({ authChecked: true });
    }

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(reachabilityInterval);
      tabChannel?.close();
      sub?.unsubscribe();
    };
  },

  signIn: async (email, password) => {
    if (!supabase) return { error: "Supabase is not configured in .env." };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    set({ authExpiredOffline: false, lastReachabilityOk: true });
    return {};
  },

  signInWithOtp: async (email) => {
    if (!supabase) return { error: "Supabase is not configured in .env." };
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/app` : undefined;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) return { error: error.message };
    return {};
  },

  createInvite: async (inviteRole) => {
    const { workspaceId, user } = get();
    if (!user) return { error: "Sign in to invite collaborators." };
    const res = await createCloudInvite(workspaceId, inviteRole);
    if (!res.ok) return { error: res.error };
    return { code: res.code };
  },

  joinWorkspaceByCode: async (code) => {
    const { user } = get();
    if (!user) return { error: "Sign in before redeeming an invite code." };
    const res = await redeemCloudInvite(code);
    if (!res.ok) return { error: res.error };
    await get().loadWorkspacesList();
    return { workspaceId: res.workspaceId };
  },

  signUp: async (email, password) => {
    if (!supabase) return { error: "Supabase is not configured in .env." };
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    return {};
  },

  signOut: async (wipeLocal = false) => {
    if (supabase) await supabase.auth.signOut();
    if (wipeLocal) {
      await db.transaction(
        "rw",
        [db.workspaces, db.snapshots, db.outbox, db.conflicts, db.contexts, db.contextSync],
        async () => {
          await db.workspaces.clear();
          await db.snapshots.clear();
          await db.outbox.clear();
          await db.conflicts.clear();
          await db.contexts.clear();
          await db.contextSync.clear();
        }
      );
    }
    set({ user: null, authExpiredOffline: false });
  },

  setDeviceName: (name) => {
    const clean = name.trim() || "Browser";
    window.localStorage.setItem("syncwave_device_name", clean);
    set((s) => ({
      deviceName: clean,
      context: { ...s.context, deviceName: clean },
    }));
  },

  setSimulatedOffline: (offline) => {
    const { workspaceId, deviceId, user, outbox } = get();
    set({ simulatedOffline: offline });
    if (offline) {
      set({ syncState: "offline", realtimeStatus: "polling_fallback" });
      void recordContinuityEvent(db, {
        workspaceId,
        deviceId,
        userId: user?.id,
        eventType: "NETWORK_INTERRUPTED",
        riskLevel: outbox.length > 0 ? "high" : "medium",
        summary: `Network disconnected locally (${outbox.length} queued commit(s)).`,
      });
    } else {
      const hasPending = outbox.length > 0;
      set({ syncState: hasPending ? "pending" : "idle" });
      void recordContinuityEvent(db, {
        workspaceId,
        deviceId,
        userId: user?.id,
        eventType: "NETWORK_RECONNECTED",
        riskLevel: "low",
        summary: "Connectivity restored; resuming cloud outbox drain.",
      });
      void get().drainSyncQueues();
      void get().refreshFromCloud();
    }
  },

  setShowResumeCard: (show) => set({ showResumeCard: show }),
  setShowReconstructionReport: (show) => set({ showReconstructionReport: show }),
  setShowContextInspector: (show) => set({ showContextInspector: show }),

  loadWorkspacesList: async () => {
    const localRows = await db.workspaces.toArray();
    const map = new Map<string, WorkspaceListItem>();
    for (const r of localRows) {
      map.set(r.workspaceId, {
        id: r.workspaceId,
        title: r.document.title,
        workspaceType: r.document.workspaceType ?? "analytics",
        localRevision: r.localRevision,
        serverRevision: r.serverRevision,
        updatedAt: r.updatedAt,
      });
    }
    if (isSupabaseConfigured && get().user && !get().simulatedOffline && get().browserOnline) {
      const cloudRows = await listCloudWorkspaces();
      for (const c of cloudRows) {
        const existing = map.get(c.id);
        map.set(c.id, {
          id: c.id,
          title: c.title,
          workspaceType: existing?.workspaceType ?? "analytics",
          localRevision: existing?.localRevision ?? c.current_revision,
          serverRevision: c.current_revision,
          updatedAt: Math.max(existing?.updatedAt ?? 0, Date.parse(c.updated_at) || 0),
        });
      }
    }
    const sorted = Array.from(map.values()).sort((a, b) => b.updatedAt - a.updatedAt);
    set({ availableWorkspaces: sorted });
  },

  createWorkspace: async (rawTitle, workspaceType = "analytics") => {
    const cleanTitle = rawTitle.trim() || "Untitled Workspace";
    const id = crypto.randomUUID();
    const { deviceId, deviceName, user, simulatedOffline, browserOnline } = get();
    const doc = createWorkspaceByType(workspaceType, id, cleanTitle);

    // Local-first write with bounded timeout so a locked background tab never stalls UI
    await Promise.race([
      saveDocumentCommitTransaction(db, {
        workspaceId: id,
        document: doc,
        localRevision: 1,
        serverRevision: isSupabaseConfigured ? 0 : 1,
        checkpointReason: `Created ${cleanTitle}`,
        deviceId,
        cloudAcknowledged: !isSupabaseConfigured,
      }),
      new Promise<void>((_resolve, reject) =>
        window.setTimeout(
          () =>
            reject(
              new Error(
                "Local storage is busy in another SyncWave tab. Close duplicate tabs or refresh and try again."
              )
            ),
          3500
        )
      ),
    ]);

    // Sync new workspace to Supabase asynchronously without blocking navigation
    if (isSupabaseConfigured && user && !simulatedOffline && browserOnline) {
      void ensureCloudSeededWorkspace(id, doc, deviceId, deviceName).then(() =>
        get().loadWorkspacesList()
      );
    } else {
      void get().loadWorkspacesList();
    }
    return id;
  },

  loadWorkspace: async (requestedWorkspaceId = DEMO_WORKSPACE_ID) => {
    const { deviceId, deviceName, user, simulatedOffline, browserOnline } = get();
    let workspaceId = requestedWorkspaceId;
    if (
      workspaceId === DEMO_WORKSPACE_ID &&
      isSupabaseConfigured &&
      user &&
      !simulatedOffline &&
      browserOnline
    ) {
      const resolved = await resolveOrCreatePrimaryCloudWorkspace(
        createSeededDocument(DEMO_WORKSPACE_ID),
        deviceId,
        deviceName
      );
      if (resolved.ok) {
        workspaceId = resolved.workspaceId;
      }
    }
    set({ loadingWorkspace: true, workspaceId });

    // 1. Fast local Dexie paint
    let localRow = await loadValidatedWorkspace(db, workspaceId);
    if (!localRow) {
      const seedDoc = createSeededDocument(workspaceId);
      await saveDocumentCommitTransaction(db, {
        workspaceId,
        document: seedDoc,
        localRevision: 1,
        serverRevision: isSupabaseConfigured ? 0 : 1,
        checkpointReason: "Seeded Q4 Revenue Overview",
        deviceId,
        cloudAcknowledged: !isSupabaseConfigured,
      });
      localRow = await loadValidatedWorkspace(db, workspaceId);
    }

    const localCtx = await loadValidatedContext(db, workspaceId, deviceId);
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const conflicts = await db.conflicts
      .where("workspaceId")
      .equals(workspaceId)
      .filter((c) => !c.resolved)
      .toArray();
    const snapshots = await db.snapshots
      .where("workspaceId")
      .equals(workspaceId)
      .reverse()
      .sortBy("createdAt");
    const ctxSync = (await db.contextSync.get(workspaceId)) ?? null;

    const doc = localRow?.document ?? createSeededDocument(workspaceId);
    const baseCtx = localCtx ?? createDefaultContext(workspaceId, deviceId, deviceName);

    const localResume = computeResumePlan({
      document: doc,
      currentDeviceId: deviceId,
      localContext: localCtx,
      localContextAckSeq: ctxSync?.lastAcknowledgedContextSeq ?? 0,
      cloudContexts: [],
      remoteDevices: [],
      environment: {
        viewportClass: detectViewportClass(window.innerWidth),
        authoritativeRole: get().role,
      },
    });

    const hasMeaningfulPriorContext = Boolean(
      localCtx &&
        (localCtx.seq > 0 ||
          localCtx.workflowStage !== "Data" ||
          localCtx.selection.widgetIds.length > 0 ||
          Object.keys(localCtx.drafts).length > 0 ||
          (localCtx.publishWizard?.step ?? 1) > 1)
    );

    set({
      document: doc,
      context: baseCtx,
      localRevision: localRow?.localRevision ?? 1,
      serverRevision: localRow?.serverRevision ?? 0,
      lastWriteLatencyMs: localRow?.lastWriteLatencyMs ?? null,
      outbox,
      conflicts,
      snapshots,
      contextSync: ctxSync,
      resumePlan: localResume.plan,
      showResumeCard: hasMeaningfulPriorContext,
      syncState:
        conflicts.length > 0
          ? "conflict"
          : get().simulatedOffline || !get().browserOnline
          ? "offline"
          : outbox.length > 0
          ? "pending"
          : "idle",
      loadingWorkspace: false,
    });

    void requestPersistentStorage().then((res) => set({ storagePersisted: res.persisted }));

    // 2. Authoritative cloud fetch if configured & authenticated
    if (isSupabaseConfigured && get().user && !get().simulatedOffline) {
      await get().refreshFromCloud();
    }

    // 3. Setup Realtime + bounded polling fallback
    if (isSupabaseConfigured && supabase && get().user) {
      if (realtimeChannel) {
        void supabase.removeChannel(realtimeChannel);
      }
      realtimeChannel = supabase
        .channel(`syncwave-${workspaceId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "workspaces",
            filter: `id=eq.${workspaceId}`,
          },
          (payload) => {
            const newRow = payload.new as { updated_by_device?: string } | undefined;
            if (newRow?.updated_by_device === get().deviceId) return; // Ignore own echo
            if (!get().simulatedOffline) void get().refreshFromCloud();
          }
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "workspace_contexts",
            filter: `workspace_id=eq.${workspaceId}`,
          },
          (payload) => {
            const newRow = payload.new as { device_id?: string } | undefined;
            if (newRow?.device_id === get().deviceId) return;
            if (!get().simulatedOffline) void get().refreshFromCloud();
          }
        )
        .subscribe((status) => {
          set({
            realtimeStatus:
              status === "SUBSCRIBED" ? "subscribed" : "polling_fallback",
          });
        });

      if (pollTimer) clearInterval(pollTimer);
      pollTimer = setInterval(() => {
        if (!get().simulatedOffline && get().realtimeStatus !== "subscribed") {
          void get().refreshFromCloud();
        }
      }, 15_000);
    }
  },

  refreshFromCloud: async () => {
    const { workspaceId, user, deviceId, deviceName, simulatedOffline, outbox } = get();
    if (!isSupabaseConfigured || !user || simulatedOffline) return;

    if (workspaceId === DEMO_WORKSPACE_ID) {
      const resolved = await resolveOrCreatePrimaryCloudWorkspace(
        get().document,
        deviceId,
        deviceName
      );
      if (resolved.ok && resolved.workspaceId !== DEMO_WORKSPACE_ID) {
        await get().loadWorkspace(resolved.workspaceId);
        return;
      }
    } else {
      await ensureCloudSeededWorkspace(
        workspaceId,
        createSeededDocument(workspaceId),
        deviceId,
        deviceName
      );
    }

    const fetched = await fetchAuthoritativeWorkspace(workspaceId, user.id);
    if (!fetched.ok) {
      set({ lastSyncError: fetched.error });
      return;
    }

    const snap = fetched.data;
    const localCtx = await loadValidatedContext(db, workspaceId, deviceId);
    const ctxSync = (await db.contextSync.get(workspaceId)) ?? null;

    // Protect local pending outbox work: never blindly overwrite if outbox non-empty
    let activeDoc = get().document;
    let activeLocalRev = get().localRevision;
    if (outbox.length === 0) {
      activeDoc = snap.document;
      activeLocalRev = snap.revision;
      await db.workspaces.put({
        workspaceId,
        document: snap.document,
        localRevision: snap.revision,
        serverRevision: snap.revision,
        updatedAt: Date.now(),
        lastWriteLatencyMs: get().lastWriteLatencyMs ?? undefined,
      });
    } else {
      await db.workspaces.update(workspaceId, { serverRevision: snap.revision });
    }

    const resume = computeResumePlan({
      document: activeDoc,
      currentDeviceId: deviceId,
      localContext: localCtx,
      localContextAckSeq: ctxSync?.lastAcknowledgedContextSeq ?? 0,
      cloudContexts: snap.contexts,
      remoteDevices: snap.devices,
      environment: {
        viewportClass: detectViewportClass(window.innerWidth),
        authoritativeRole: snap.role,
      },
    });

    const hasRemoteOrLocalContext =
      Boolean(resume.resolvedContext) &&
      (snap.contexts.some((c) => c.deviceId !== deviceId) ||
        (localCtx?.seq ?? 0) > 0);

    set({
      document: activeDoc,
      localRevision: activeLocalRev,
      serverRevision: snap.revision,
      role: snap.role,
      remoteDevices: snap.devices,
      resumePlan: resume.plan,
      showResumeCard: hasRemoteOrLocalContext && get().showResumeCard !== false ? true : get().showResumeCard,
      lastSyncError: null,
    });
  },

  applyResumePlan: async () => {
    const { workspaceId, deviceId, document, remoteDevices, user, role } = get();
    const localCtx = await loadValidatedContext(db, workspaceId, deviceId);
    const ctxSync = (await db.contextSync.get(workspaceId)) ?? null;
    let cloudContexts: CloudContextSnapshot[] = [];
    let devices = remoteDevices;
    let authRole = role;

    if (isSupabaseConfigured && user && !get().simulatedOffline) {
      const fetched = await fetchAuthoritativeWorkspace(workspaceId, user.id);
      if (fetched.ok) {
        cloudContexts = fetched.data.contexts;
        devices = fetched.data.devices;
        authRole = fetched.data.role;
      }
    }

    const result = computeResumePlan({
      document,
      currentDeviceId: deviceId,
      localContext: localCtx,
      localContextAckSeq: ctxSync?.lastAcknowledgedContextSeq ?? 0,
      cloudContexts,
      remoteDevices: devices,
      environment: {
        viewportClass: detectViewportClass(window.innerWidth),
        authoritativeRole: authRole,
      },
    });

    if (result.resolvedContext) {
      const adapted: WorkspaceContext = {
        ...result.resolvedContext,
        deviceId,
        deviceName: get().deviceName,
      };
      set({
        context: adapted,
        resumePlan: result.plan,
        showResumeCard: false,
        showReconstructionReport: true,
        role: authRole,
      });
    } else {
      set({
        resumePlan: result.plan,
        showResumeCard: false,
        showReconstructionReport: true,
      });
    }
  },

  drainSyncQueues: async () => {
    const { workspaceId, user, simulatedOffline, browserOnline, deviceId, deviceName } = get();
    if (!isSupabaseConfigured || !user || simulatedOffline || !browserOnline) {
      if (simulatedOffline || !browserOnline) set({ syncState: "offline" });
      return;
    }

    await withSyncLeaderLock(workspaceId, async () => {
      // 0. Real network reachability probe before attempting mutation sync
      const probe = await probeCloudReachability();
      if (!probe.reachable) {
        const retryAt = Date.now() + 8000;
        set({
          lastReachabilityOk: false,
          nextRetryAt: retryAt,
          syncState: "offline",
          lastSyncError: probe.error ?? "Cloud endpoint unreachable",
        });
        if (syncRetryTimer) clearTimeout(syncRetryTimer);
        syncRetryTimer = setTimeout(() => void get().drainSyncQueues(), 8000);
        return;
      }
      set({ lastReachabilityOk: true, nextRetryAt: null });

      // 1. Drain Document Outbox FIFO (one in-flight operation at a time)
      const pendingOps = await db.outbox
        .where("workspaceId")
        .equals(workspaceId)
        .sortBy("logicalOrder");

      for (const op of pendingOps) {
        if (op.status === "conflict" || op.status === "error") break;

        set((s) => ({
          syncState:
            s.syncState === "pending" || s.syncState === "offline" || s.syncState === "error"
              ? transitionSyncState(
                  s.syncState === "offline"
                    ? transitionSyncState("offline", "PROBE_ONLINE")
                    : s.syncState === "error"
                    ? transitionSyncState("error", "USER_RETRY")
                    : s.syncState,
                  "START_SYNC"
                )
              : "syncing",
        }));

        // Freeze operation as sending before network call
        await db.outbox.update(op.operationId, { status: "sending" });
        const result = await commitOperationToCloud(op);

        if (result.status === "saved") {
          await db.outbox.delete(op.operationId);
          await db.workspaces.update(workspaceId, {
            localRevision: result.newRevision,
            serverRevision: result.newRevision,
          });
          await db.snapshots.put({
            id: crypto.randomUUID(),
            workspaceId,
            kind: "cloud_revision",
            revision: result.newRevision,
            deviceId,
            reason: op.changeSummary,
            cloudAcknowledged: true,
            document: op.desiredState,
            createdAt: Date.now(),
          });
          const remaining = await db.outbox.where("workspaceId").equals(workspaceId).toArray();
          const snapshots = await db.snapshots
            .where("workspaceId")
            .equals(workspaceId)
            .reverse()
            .sortBy("createdAt");
          set({
            localRevision: result.newRevision,
            serverRevision: result.newRevision,
            outbox: remaining,
            snapshots,
            syncState: remaining.length === 0 ? "synced" : "pending",
            lastSyncError: null,
          });
          notifyOtherTabs(workspaceId);
        } else if (result.status === "conflict") {
          const mergeRes = mergeDocument(op.baseState, op.desiredState, result.remoteState);
          const conflictRecord: ConflictRecord = {
            id: crypto.randomUUID(),
            workspaceId,
            operationId: op.operationId,
            baseRevision: op.expectedRevision,
            remoteRevision: result.currentRevision,
            remoteDeviceId: result.remoteDeviceId,
            remoteUpdatedAt: result.remoteUpdatedAt,
            base: op.baseState,
            local: op.desiredState,
            remote: result.remoteState,
            conflicts: mergeRes.conflicts,
            autoMerged: mergeRes.merged,
            resolved: false,
            createdAt: Date.now(),
          };
          await db.outbox.update(op.operationId, {
            status: "conflict",
            lastError: `Stale revision ${op.expectedRevision}; server at ${result.currentRevision}.`,
          });
          await db.conflicts.put(conflictRecord);
          const allConflicts = await db.conflicts
            .where("workspaceId")
            .equals(workspaceId)
            .filter((c) => !c.resolved)
            .toArray();
          const remaining = await db.outbox.where("workspaceId").equals(workspaceId).toArray();
          set({
            conflicts: allConflicts,
            outbox: remaining,
            serverRevision: result.currentRevision,
            syncState: "conflict",
            lastSyncError: "Revision conflict requires resolution.",
          });
          break;
        } else {
          // Network or permission error
          if (result.code === "forbidden" || result.code === "idempotency_key_reuse") {
            await db.outbox.update(op.operationId, {
              status: "error",
              lastError: result.message,
            });
            set({ syncState: "error", lastSyncError: result.message });
          } else {
            const attempts = op.attempts + 1;
            const waitMs = computeBackoffMs(attempts);
            await db.outbox.update(op.operationId, {
              status: "retry_wait",
              attempts,
              nextRetryAt: Date.now() + waitMs,
              lastError: result.message,
            });
            set({ syncState: "offline", lastSyncError: result.message });
            if (syncRetryTimer) clearTimeout(syncRetryTimer);
            syncRetryTimer = setTimeout(() => void get().drainSyncQueues(), waitMs);
          }
          break;
        }
      }

      // 2. Push dirty context snapshot separately (never creates a document revision)
      const ctxMeta = await db.contextSync.get(workspaceId);
      if (ctxMeta?.contextDirty) {
        const currentCtx = await loadValidatedContext(db, workspaceId, deviceId);
        if (currentCtx) {
          const pushed = await pushContextToCloud(currentCtx);
          if (pushed.ok) {
            const updatedMeta: ContextSyncMeta = {
              ...ctxMeta,
              lastAcknowledgedContextSeq: currentCtx.seq,
              contextDirty: false,
              lastSyncedAt: pushed.receivedAt ?? new Date().toISOString(),
              lastError: null,
            };
            await db.contextSync.put(updatedMeta);
            set({ contextSync: updatedMeta });
          } else {
            const errMeta: ContextSyncMeta = {
              ...ctxMeta,
              lastError: pushed.error ?? "Context sync failed",
            };
            await db.contextSync.put(errMeta);
            set({ contextSync: errMeta });
          }
        }
      }

      // 3. Report heartbeat with honest pending counts
      const finalOutbox = await db.outbox.where("workspaceId").equals(workspaceId).count();
      const finalCtxMeta = await db.contextSync.get(workspaceId);
      await sendDeviceHeartbeat({
        deviceId,
        deviceName,
        pendingDocs: finalOutbox,
        contextSeq: finalCtxMeta?.contextSeq ?? get().context.seq,
        contextDirty: finalCtxMeta?.contextDirty ?? false,
      });
    });
  },

  // --- Context Layer Mutations ---
  setWorkflowStage: async (stage) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      workflowStage: stage,
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    void get().drainSyncQueues();
  },

  selectWidget: async (widgetId) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      selection: {
        ...get().context.selection,
        widgetIds: widgetId ? [widgetId] : [],
      },
      viewport: {
        ...get().context.viewport,
        semanticAnchorWidgetId: widgetId ?? undefined,
      },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 350);
  },

  setInspectorTab: async (tab) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      selection: { ...get().context.selection, inspectorTab: tab },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    void get().drainSyncQueues();
  },

  setFilters: async (filters) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      navigation: { ...get().context.navigation, filters },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    void get().drainSyncQueues();
  },

  setSearch: async (search) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      navigation: { ...get().context.navigation, search },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 400);
  },

  setViewportZoom: async (zoom) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      viewport: { ...get().context.viewport, zoom },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 400);
  },

  setViewportPan: async (centerX, centerY) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      viewport: { ...get().context.viewport, centerX, centerY },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 450);
  },

  resetViewport: async () => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      viewport: { ...get().context.viewport, zoom: 1, centerX: 0, centerY: 0 },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    void get().drainSyncQueues();
  },

  reorderWidget: async (widgetId, direction) => {
    const { document, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const idx = document.widgets.findIndex((w) => w.id === widgetId);
    if (idx < 0) return;
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= document.widgets.length) return;
    const nextWidgets = [...document.widgets];
    const [item] = nextWidgets.splice(idx, 1);
    nextWidgets.splice(targetIdx, 0, item);
    const nextDoc: WorkspaceDocument = { ...document, widgets: nextWidgets };
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Reordered "${item.title}" ${direction}`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, { summary: op.changeSummary, beforeDoc: document, afterDoc: nextDoc }].slice(-15),
      redoStack: [],
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    notifyOtherTabs(workspaceId);
    void get().drainSyncQueues();
  },

  togglePanel: async (panel) => {
    const expanded = get().context.panels.expanded;
    const nextExpanded = expanded.includes(panel)
      ? expanded.filter((p) => p !== panel)
      : [...expanded, panel];
    const nextCtx: WorkspaceContext = {
      ...get().context,
      panels: { ...get().context.panels, expanded: nextExpanded },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    void get().drainSyncQueues();
  },

  updateDraft: async (widgetId, patch) => {
    const prevDraft = get().context.drafts[widgetId] ?? {};
    const nextCtx: WorkspaceContext = {
      ...get().context,
      drafts: {
        ...get().context.drafts,
        [widgetId]: { ...prevDraft, ...patch },
      },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 450);
  },

  discardDraft: async (widgetId) => {
    const prevDraft = get().context.drafts[widgetId];
    const nextDrafts = { ...get().context.drafts };
    delete nextDrafts[widgetId];
    const nextCtx: WorkspaceContext = {
      ...get().context,
      drafts: nextDrafts,
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({
      context: { ...nextCtx, seq: meta.contextSeq },
      contextSync: meta,
      lastWriteLatencyMs: latencyMs,
      lastUndoNotice: prevDraft
        ? {
            id: crypto.randomUUID(),
            message: "Discarded inspector draft",
            kind: "discard_draft",
            widgetId,
            prevDraft,
          }
        : get().lastUndoNotice,
    });
    void get().drainSyncQueues();
  },

  updateFormulaScratchpad: async (expression, inputs) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      formulaScratchpad: { expression, inputs },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 450);
  },

  updatePublishWizard: async (step, answers) => {
    const prevAnswers = get().context.publishWizard?.answers ?? {};
    const nextCtx: WorkspaceContext = {
      ...get().context,
      publishWizard: {
        step,
        answers: { ...prevAnswers, ...answers },
      },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    void recordPublishStepProgress(
      db,
      get().workspaceId,
      get().deviceId,
      step,
      get().user?.id
    );
    void get().drainSyncQueues();
  },

  updateAdapterContext: async (patch) => {
    const nextCtx: WorkspaceContext = {
      ...get().context,
      adapterState: { ...(get().context.adapterState ?? {}), ...patch },
      seq: get().context.seq + 1,
    };
    const { latencyMs, meta } = await commitContextLocally(db, nextCtx);
    set({ context: { ...nextCtx, seq: meta.contextSeq }, contextSync: meta, lastWriteLatencyMs: latencyMs });
    if (contextSyncTimer) clearTimeout(contextSyncTimer);
    contextSyncTimer = setTimeout(() => void get().drainSyncQueues(), 450);
  },

  commitUniversalDocument: async (nextDoc, changeSummary) => {
    const { document, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).sortBy("createdAt");
    set((s) => ({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      snapshots: snapshots.reverse(),
      lastWriteLatencyMs: latencyMs,
      syncState: s.simulatedOffline ? "offline" : "pending",
      undoStack: [...s.undoStack.slice(-14), { summary: changeSummary, beforeDoc: document, afterDoc: nextDoc }],
      redoStack: [],
    }));
    void get().drainSyncQueues();
  },

  // --- Document Layer Mutations ---
  commitDraftsToDocument: async (widgetId) => {
    const { document, context, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;

    const targetIds = widgetId ? [widgetId] : Object.keys(context.drafts);
    if (targetIds.length === 0) return;

    const nextDoc: WorkspaceDocument = {
      ...document,
      widgets: document.widgets.map((w) => {
        if (!targetIds.includes(w.id)) return w;
        const d = context.drafts[w.id];
        if (!d) return w;
        return {
          ...w,
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.datasetId !== undefined ? { datasetId: d.datasetId } : {}),
          ...(d.metric !== undefined ? { metric: d.metric } : {}),
          ...(d.groupBy !== undefined ? { groupBy: d.groupBy } : {}),
          ...(d.type !== undefined ? { type: d.type } : {}),
          ...(d.noteText !== undefined ? { noteText: d.noteText } : {}),
          ...(d.accentColor !== undefined ? { accentColor: d.accentColor } : {}),
        };
      }),
    };

    const nextDrafts = { ...context.drafts };
    for (const id of targetIds) delete nextDrafts[id];

    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Committed inspector draft(s) for ${targetIds.length} widget(s)`,
      deviceId,
    });

    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });

    const nextCtx: WorkspaceContext = { ...context, drafts: nextDrafts, seq: context.seq + 1 };
    const { meta } = await commitContextLocally(db, nextCtx);

    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");

    set({
      document: nextDoc,
      context: { ...nextCtx, seq: meta.contextSeq },
      contextSync: meta,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, { summary: op.changeSummary, beforeDoc: document, afterDoc: nextDoc }].slice(-15),
      redoStack: [],
      syncState: get().simulatedOffline ? "offline" : "pending",
    });

    void get().drainSyncQueues();
  },

  addWidget: async (type) => {
    const { document, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const maxY = document.widgets.reduce((m, w) => Math.max(m, w.y + w.h), 0);
    const newWidget: DashboardWidget = {
      id: crypto.randomUUID(),
      type,
      title:
        type === "kpi"
          ? "New KPI Metric"
          : type === "bar_chart"
          ? "New Bar Breakdown"
          : type === "line_chart"
          ? "New Trend Line"
          : type === "table"
          ? "New Data Table"
          : "Ops Note",
      datasetId: type === "note" ? undefined : "q4_sales",
      metric: type === "note" ? undefined : "revenue",
      groupBy: type === "note" ? undefined : "region",
      noteText: type === "note" ? "Documented working note." : undefined,
      x: 0,
      y: maxY,
      w: type === "kpi" || type === "note" ? 4 : 6,
      h: type === "kpi" || type === "note" ? 2 : 3,
    };
    const nextDoc: WorkspaceDocument = {
      ...document,
      widgets: [...document.widgets, newWidget],
    };
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Added ${newWidget.title}`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, { summary: op.changeSummary, beforeDoc: document, afterDoc: nextDoc }].slice(-15),
      redoStack: [],
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    await get().selectWidget(newWidget.id);
    void get().drainSyncQueues();
  },

  moveResizeWidget: async (widgetId, x, y, w, h) => {
    const { document, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const clampedX = Math.max(0, Math.min(11, x));
    const clampedW = Math.max(1, Math.min(12 - clampedX, w));
    const nextDoc: WorkspaceDocument = {
      ...document,
      widgets: document.widgets.map((widget) =>
        widget.id === widgetId
          ? { ...widget, x: clampedX, y: Math.max(0, y), w: clampedW, h: Math.max(1, Math.min(12, h)) }
          : widget
      ),
    };
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Moved/resized widget`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, { summary: op.changeSummary, beforeDoc: document, afterDoc: nextDoc }].slice(-15),
      redoStack: [],
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    void get().drainSyncQueues();
  },

  duplicateWidget: async (widgetId) => {
    const { document, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const src = document.widgets.find((w) => w.id === widgetId);
    if (!src) return;
    const maxY = document.widgets.reduce((m, w) => Math.max(m, w.y + w.h), 0);
    const copy: DashboardWidget = {
      ...src,
      id: crypto.randomUUID(),
      title: `${src.title} (Copy)`,
      x: 0,
      y: maxY,
    };
    const nextDoc: WorkspaceDocument = {
      ...document,
      widgets: [...document.widgets, copy],
    };
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Duplicated ${src.title}`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, { summary: op.changeSummary, beforeDoc: document, afterDoc: nextDoc }].slice(-15),
      redoStack: [],
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    void get().drainSyncQueues();
  },

  deleteWidget: async (widgetId) => {
    const { document, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const target = document.widgets.find((w) => w.id === widgetId);
    if (!target) return;
    const nextDoc: WorkspaceDocument = {
      ...document,
      widgets: document.widgets.filter((w) => w.id !== widgetId),
    };
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Deleted ${target.title}`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      undoStack: [...get().undoStack, { summary: op.changeSummary, beforeDoc: document, afterDoc: nextDoc }].slice(-15),
      redoStack: [],
      syncState: get().simulatedOffline ? "offline" : "pending",
      lastUndoNotice: {
        id: crypto.randomUUID(),
        message: `Removed "${target.title}"`,
        kind: "delete_widget",
        snapshotDoc: document,
        widgetId,
      },
    });
    if (get().context.selection.widgetIds.includes(widgetId)) {
      await get().selectWidget(null);
    }
    void get().drainSyncQueues();
  },

  publishWorkspaceDemo: async () => {
    const { document, context, workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const accessLevel = context.publishWizard?.answers.accessLevel ?? "workspace";
    const nextDoc: WorkspaceDocument = {
      ...document,
      publishState: {
        status: "published",
        publishedAt: new Date().toISOString(),
        mode: "production",
        accessLevel,
      },
    };
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: document,
      desiredState: nextDoc,
      changeSummary: `Published snapshot (${accessLevel})`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: nextDoc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    set({
      document: nextDoc,
      localRevision: localRevision + 1,
      outbox,
      lastWriteLatencyMs: latencyMs,
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    await get().updatePublishWizard(4, { acknowledgedDemo: true });
    const offlineNow = get().simulatedOffline || !get().browserOnline;
    await recordPublishSubmissionOutcome(
      db,
      workspaceId,
      deviceId,
      offlineNow ? "unknown" : "completed",
      offlineNow ? "Queued locally offline — verify cloud confirmation before retrying." : undefined,
      get().user?.id
    );
    void get().drainSyncQueues();
  },

  resolveConflict: async (conflictId, resolvedDoc) => {
    const conflict = get().conflicts.find((c) => c.id === conflictId);
    if (!conflict) return;
    const { workspaceId, deviceId } = get();

    // Remove the stale conflicted outbox item and enqueue a fresh operation against remoteRevision
    await db.outbox.delete(conflict.operationId);
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: conflict.remoteRevision,
      baseState: conflict.remote,
      desiredState: resolvedDoc,
      changeSummary: `Resolved conflict against rev ${conflict.remoteRevision}`,
      deviceId,
    });

    await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: resolvedDoc,
      localRevision: conflict.remoteRevision + 1,
      serverRevision: conflict.remoteRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });

    await db.conflicts.update(conflictId, { resolved: true });
    const remainingConflicts = await db.conflicts
      .where("workspaceId")
      .equals(workspaceId)
      .filter((c) => !c.resolved)
      .toArray();
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");

    set({
      document: resolvedDoc,
      localRevision: conflict.remoteRevision + 1,
      conflicts: remainingConflicts,
      outbox,
      syncState: get().simulatedOffline ? "offline" : "pending",
    });

    void get().drainSyncQueues();
  },

  restoreRevision: async (doc, fromRevision) => {
    const { workspaceId, localRevision, serverRevision, deviceId, role } = get();
    if (role === "viewer") return;
    const expectedRev = serverRevision > 0 ? serverRevision : localRevision;
    const op = await enqueueOrCoalesceOutbox(db, {
      workspaceId,
      expectedRevision: expectedRev,
      baseState: get().document,
      desiredState: doc,
      changeSummary: `Restored from revision #${fromRevision} as new revision`,
      deviceId,
    });
    const { latencyMs } = await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: doc,
      localRevision: localRevision + 1,
      serverRevision,
      checkpointReason: op.changeSummary,
      deviceId,
    });
    const outbox = await db.outbox.where("workspaceId").equals(workspaceId).sortBy("logicalOrder");
    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: doc,
      localRevision: localRevision + 1,
      outbox,
      snapshots,
      lastWriteLatencyMs: latencyMs,
      syncState: get().simulatedOffline ? "offline" : "pending",
    });
    void get().drainSyncQueues();
  },

  resetDemoData: async () => {
    const { workspaceId, deviceId, deviceName } = get();
    const seedDoc = createSeededDocument(workspaceId);
    const defaultCtx = createDefaultContext(workspaceId, deviceId, deviceName);

    await db.transaction(
      "rw",
      [db.workspaces, db.snapshots, db.outbox, db.conflicts, db.contexts, db.contextSync],
      async () => {
        await db.outbox.where("workspaceId").equals(workspaceId).delete();
        await db.conflicts.where("workspaceId").equals(workspaceId).delete();
        await db.snapshots.where("workspaceId").equals(workspaceId).delete();
        await db.contexts.where("workspaceId").equals(workspaceId).delete();
        await db.contextSync.delete(workspaceId);
      }
    );

    await saveDocumentCommitTransaction(db, {
      workspaceId,
      document: seedDoc,
      localRevision: 1,
      serverRevision: isSupabaseConfigured ? get().serverRevision : 1,
      checkpointReason: "Demo data reset",
      deviceId,
      cloudAcknowledged: !isSupabaseConfigured,
    });
    const { meta } = await commitContextLocally(db, defaultCtx);

    const snapshots = await db.snapshots.where("workspaceId").equals(workspaceId).reverse().sortBy("createdAt");
    set({
      document: seedDoc,
      context: { ...defaultCtx, seq: meta.contextSeq },
      contextSync: meta,
      localRevision: 1,
      outbox: [],
      conflicts: [],
      snapshots,
      resumePlan: null,
      showResumeCard: false,
      showReconstructionReport: false,
      syncState: get().simulatedOffline ? "offline" : "idle",
    });
  },
}));
