# SyncWave — Problem Analysis (SNH-WD-01)

**Tagline:** *Pick up exactly where you left off.*

## 1. Problem Statement
Modern web applications often save document data, yet discard the surrounding working context whenever a user reloads, loses connectivity, closes a tab, crashes, switches devices, or returns days later. Rebuilding workflow stage, selected widgets, inspector drafts, filters, temporary calculations, and partially completed multi-step actions by hand wastes time and risks overwriting newer cloud edits.

## 2. Root Causes & Design Responses
| ID | Root Cause | SyncWave Response |
|---|---|---|
| R1 | Committed data, ephemeral context, and queued commits have different lifecycles | Separate **Document**, **Context**, and **Outbox** layers |
| R2 | Crash between local write, network send, and server ack | Local Dexie transaction first; immutable `operation_id` + idempotent server RPC |
| R3 | `navigator.onLine` does not prove backend reachability | Browser events are hints; real request/probe outcomes drive the sync state machine |
| R4 | An offline device cannot transmit stranded edits to another device | Show only `last seen` and `last reported` pending status from server |
| R5 | Concurrent edits from the same base revision | Server `SELECT ... FOR UPDATE` + optimistic concurrency + client 3-way merge |
| R6 | Saved context can become stale (deleted widget, changed role, smaller viewport) | Deterministic `ResumeEngine` validates, adapts, or drops each field with reasons |

## 3. Eight Required State Categories
1. **UI Position:** Canvas zoom, semantic widget anchor, expanded panels, and tablet bottom-sheet adaptation.
2. **Unsaved Work:** Controlled inspector drafts stored in Context separately from committed Document revisions.
3. **Workflow Stage:** `Data → Layout → Style → Review → Publish`.
4. **Selected Components:** Selected widget IDs and active inspector tab (`data`, `layout`, `style`).
5. **Temporary Calculations:** Safe whitelisted arithmetic Formula Scratchpad recomputed deterministically on resume.
6. **Navigation State:** Route, region filters, and widget search query.
7. **Permissions:** Informational `permissionSnapshot` revalidated against authoritative server role.
8. **Partially Completed Actions:** 4-step Publish Wizard (`step` 1–4 and `answers`) revalidated on resume.
