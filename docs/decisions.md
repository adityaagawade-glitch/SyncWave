# SyncWave Architecture Decision Records (ADRs)

## ADR-001: Three-Layer State Model (Document, Context, Outbox)
- **Status:** Accepted
- **Context:** Storing UI selections, drafts, and canvas viewport inside the revisioned document blob causes revision spam or loses ephemeral context.
- **Decision:** Separate `WorkspaceDocument` (server-authoritative revisions), `WorkspaceContext` (per-device monotonic `seq`, synced independently without creating document revisions), and `OutboxOperation` (local-first queued commits with immutable `operationId` and `requestHash`).
- **Consequences:** Drafts and workflow stage survive reloads/switches without polluting revision history; document commits remain atomic and auditable.

## ADR-002: Optimistic Concurrency + Three-Way Structured Merge
- **Status:** Accepted
- **Context:** Last-write-wins silently overwrites offline edits; full CRDTs obscure structural delete-vs-edit and layout overlap decisions for a bounded dashboard grid.
- **Decision:** Enforce `expected_revision` + `SELECT ... FOR UPDATE` in PostgreSQL `commit_workspace_revision`, and run deterministic `mergeDocument(base, local, remote)` client-side when a stale revision conflict occurs.
- **Consequences:** Zero silent overwrites; every conflict surfaces base, local, and remote alternatives.

## ADR-003: Pure TypeScript Continuity Engine Boundary (`src/engine/`)
- **Status:** Accepted
- **Context:** Tightly coupling IndexedDB, sync state machine, merge, and resume validation to React components makes fault-injection and unit testing brittle.
- **Decision:** Keep `src/engine/` completely free of React imports; expose a `WorkspaceAdapter` contract for `SyncWave Studio`.
- **Consequences:** All core invariants (state machine transitions, 3-way merge, safe formula evaluation, resume validation) are directly testable in Vitest.

## ADR-004: Honest Offline & Reachability Semantics
- **Status:** Accepted
- **Context:** `navigator.onLine` can report `true` when the backend is unreachable, and an offline device cannot transmit unsynchronized edits to another device.
- **Decision:** Treat browser online/offline events as hints; real authenticated request/probe outcomes drive the sync state machine. Remote devices display only `last seen` and `last reported` pending counts from the server.
- **Consequences:** Zero fabricated sync claims; users always know what is local-only vs. cloud-acknowledged.

## ADR-005: Whitelisted Arithmetic Formula Parser
- **Status:** Accepted
- **Context:** Supporting user formulas in a browser workspace with `eval` or `new Function` creates XSS/code-execution risks.
- **Decision:** Implement a recursive-descent tokenizer/parser supporting only numeric literals, `+ - * / ( )`, and whitelisted dataset identifiers.
- **Consequences:** Deterministic recomputation on resume with zero dynamic code execution.
