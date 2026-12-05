# SyncWave — Architecture

## 1. Boundary Rules
- **`src/engine/`**: Pure TypeScript continuity engine (`local-persistence`, `sync-engine`, `conflict-resolver`, `context-validator`, `resume-engine`, `workspace-adapter`). Zero React imports.
- **`src/integrations/supabase/`**: Authenticated Supabase PostgreSQL, Auth, Realtime, and atomic RPC transport.
- **`src/stores/syncwave-store.ts`**: Zustand state coordinator connecting React UI to `src/engine/` and Supabase transport.
- **`src/app/` & `src/components/`**: SyncWave Studio, Continuity Rail, Resume Card, Reconstruction Report, Context Inspector, Conflict Resolver, and Recovery Centre.

## 2. Three-Layer State Model
```text
User Action
  ├── Draft / Selection / Stage / Filter / Formula / Wizard
  │     └──► Context Layer (Dexie `contexts` + `contextSync`)
  │            └──► `upsert_workspace_context` (monotonic seq, server `received_at`)
  │                 (Never creates a document revision)
  └── Committed Widget / Layout / Publish Change
        └──► Document Layer + Outbox (`workspaces` + `snapshots` + `outbox`)
               └──► `commit_workspace_revision` (atomic RPC, `expected_revision`, `operation_id`)
```
