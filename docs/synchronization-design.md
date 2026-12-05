# SyncWave — Synchronization Design

## State Machine (`src/engine/sync-engine/state-machine.ts`)
States: `idle → pending → syncing → synced | offline | conflict | error`

- **Local-First Protocol:** Every mutation validates with Zod and commits to IndexedDB (Dexie) before any network call.
- **Coalescing & Freezing:** Multiple `queued` edits coalesce while preserving the oldest `expectedRevision` and `baseState`. Once an operation enters `sending`, its `operationId` and `requestHash` freeze so retries are idempotent.
- **Backoff:** Bounded exponential backoff with jitter capped at `60,000 ms`.
- **Realtime + Fallback:** Supabase Realtime notifies of remote updates (ignoring own-device echoes), triggering an authoritative fetch; when Realtime is disconnected, bounded 15s polling + manual Retry keeps state fresh.
- **Multi-Tab Coordination:** Uses Web Locks (`navigator.locks`) to elect one sync leader per workspace and `BroadcastChannel` to notify sibling tabs.
