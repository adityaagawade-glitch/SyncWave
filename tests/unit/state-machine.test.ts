import { describe, expect, it } from "vitest";
import {
  canTransitionSyncState,
  computeBackoffMs,
  MAX_SYNC_BACKOFF_MS,
  transitionSyncState,
} from "@/engine/sync-engine/state-machine";

describe("sync state machine", () => {
  it("allows every legal transition from spec 4.5", () => {
    expect(transitionSyncState("idle", "QUEUE_COMMIT")).toBe("pending");
    expect(transitionSyncState("pending", "START_SYNC")).toBe("syncing");
    expect(transitionSyncState("pending", "PROBE_OFFLINE")).toBe("offline");
    expect(transitionSyncState("syncing", "ACK_EMPTY")).toBe("synced");
    expect(transitionSyncState("syncing", "ACK_MORE")).toBe("pending");
    expect(transitionSyncState("syncing", "SERVER_CONFLICT")).toBe("conflict");
    expect(transitionSyncState("syncing", "NETWORK_ERROR")).toBe("offline");
    expect(transitionSyncState("syncing", "FATAL_ERROR")).toBe("error");
    expect(transitionSyncState("offline", "PROBE_ONLINE")).toBe("pending");
    expect(transitionSyncState("conflict", "QUEUE_RESOLUTION")).toBe("pending");
    expect(transitionSyncState("error", "USER_RETRY")).toBe("pending");
    expect(transitionSyncState("synced", "QUEUE_COMMIT")).toBe("pending");
  });

  it("rejects illegal transitions", () => {
    expect(canTransitionSyncState("idle", "ACK_EMPTY")).toBe(false);
    expect(() => transitionSyncState("idle", "ACK_EMPTY")).toThrow();
    expect(() => transitionSyncState("offline", "ACK_EMPTY")).toThrow();
    expect(() => transitionSyncState("conflict", "START_SYNC")).toThrow();
  });

  it("bounds exponential backoff with jitter to 60s", () => {
    expect(computeBackoffMs(0, 1000, 0, () => 0.5)).toBe(1000);
    expect(computeBackoffMs(10, 1000, 0, () => 0.5)).toBe(MAX_SYNC_BACKOFF_MS);
    const jittered = computeBackoffMs(10, 1000, 0.2, () => 1);
    expect(jittered).toBeLessThanOrEqual(MAX_SYNC_BACKOFF_MS);
  });
});
