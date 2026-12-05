import type { SyncMachineState } from "@/types/continuity";

export type SyncMachineEvent =
  | "QUEUE_COMMIT"
  | "START_SYNC"
  | "PROBE_OFFLINE"
  | "PROBE_ONLINE"
  | "ACK_EMPTY"
  | "ACK_MORE"
  | "SERVER_CONFLICT"
  | "NETWORK_ERROR"
  | "FATAL_ERROR"
  | "QUEUE_RESOLUTION"
  | "USER_RETRY";

const LEGAL_TRANSITIONS: Record<
  SyncMachineState,
  Partial<Record<SyncMachineEvent, SyncMachineState>>
> = {
  idle: {
    QUEUE_COMMIT: "pending",
  },
  pending: {
    START_SYNC: "syncing",
    PROBE_OFFLINE: "offline",
  },
  syncing: {
    ACK_EMPTY: "synced",
    ACK_MORE: "pending",
    SERVER_CONFLICT: "conflict",
    NETWORK_ERROR: "offline",
    FATAL_ERROR: "error",
  },
  synced: {
    QUEUE_COMMIT: "pending",
  },
  offline: {
    PROBE_ONLINE: "pending",
  },
  conflict: {
    QUEUE_RESOLUTION: "pending",
  },
  error: {
    USER_RETRY: "pending",
  },
};

export function canTransitionSyncState(
  from: SyncMachineState,
  event: SyncMachineEvent
): boolean {
  return Boolean(LEGAL_TRANSITIONS[from]?.[event]);
}

export function transitionSyncState(
  from: SyncMachineState,
  event: SyncMachineEvent
): SyncMachineState {
  const next = LEGAL_TRANSITIONS[from]?.[event];
  if (!next) {
    throw new Error(`Illegal sync state transition: ${from} -> (${event})`);
  }
  return next;
}

export const MAX_SYNC_BACKOFF_MS = 60_000;

export function computeBackoffMs(
  attempts: number,
  baseMs = 1000,
  jitterRatio = 0.2,
  randomFn: () => number = Math.random
): number {
  const safeAttempts = Math.max(0, attempts);
  const exp = Math.min(MAX_SYNC_BACKOFF_MS, baseMs * Math.pow(2, safeAttempts));
  const jitterSpan = exp * jitterRatio;
  const offset = (randomFn() * 2 - 1) * jitterSpan;
  return Math.max(250, Math.min(MAX_SYNC_BACKOFF_MS, Math.round(exp + offset)));
}
