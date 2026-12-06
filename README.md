# SyncWave

**Your work shouldn't restart when your device does.**

> **Hackathon Track:** SNH — Build. Break. Innovate. · Web Development (`01SNH-WD-01 — StateSync Web`)  
> **Live Deployment:** https://syncwave-ten-chi.vercel.app  
> **Repository:** [`adityaagawade-glitch/SyncWave`](https://github.com/adityaagawade-glitch/SyncWave)

SyncWave is a **local-first cross-device workflow continuity engine** and multi-category studio (`src/engine/`) built with React, TypeScript, Dexie (IndexedDB), Zustand, and Supabase (Auth, PostgreSQL RLS, Atomic RPCs, and Realtime). Instead of only saving final document text, SyncWave captures and reconstructs your entire working session—workflow stage, selected widgets, filters, viewport zoom, formula scratchpad, uncommitted drafts, and multi-step progress—across offline interruptions and device handoffs.

---

## Core Continuity Story

1. **Laptop A loses connection mid-edit** — Unsaved inspector drafts, active stage, widget selection, and formula scratchpad expressions are persisted immediately (`<15ms`) in browser IndexedDB, with document commits queued idempotently inside the local Outbox.
2. **Tablet B opens the workspace** — Independently authenticated via Supabase Auth (`Email/Password` or `Magic Link`), Tablet B pulls synchronized revisions and context sequences (`seq`), adapting the layout cleanly to the new viewport.
3. **SyncWave reconstructs the exact working context** — No blank reload or overwritten work; your stage, focused component, filters, and draft scratchpad resume immediately.
4. **Reconstruction Report explains what happened** — Clearly itemizes what survived the interruption, how many pending outbox commits drained safely, and why zero silent overwrites occurred.

---

## Six Coordinated Engines (`src/`)

| Engine | Responsibility | Location |
| --- | --- | --- |
| **Context Engine** | Tracks workflow stage, widget selection, filters, zoom, uncommitted drafts & formula scratchpad separately from committed documents | `src/engine/context/` |
| **Sync & Outbox Engine** | Immediate IndexedDB writes (`Dexie v2`), locked outbox queue (immune to checkpoint pruning), Supabase atomic RPC drain & Realtime | `src/stores/syncwave-store.ts`, `src/integrations/supabase/sync-transport.ts` |
| **Conflict Engine** | Base vs. local vs. cloud three-way comparison (`Keep Cloud`, `Keep My Local`, `Apply Auto-Merge`) without silent overwrites | `src/engine/merge/`, `src/app/routes/ConflictsPage.tsx` |
| **Continuity Guardian** | Reason-based recovery diagnostics, context completeness breakdown (`7/7` fields + missing signal alerts), and event timeline | `src/modules/continuity-guardian/` |
| **Action Ledger** | Step-by-step progress tracking for multi-step submissions (4-step Release Publisher) with safe interrupted-submission guards | `src/modules/action-ledger/` |
| **Resume Engine** | Cross-device context comparison (`seq`), viewport layout adaptation, and human-readable Reconstruction Report | `src/engine/resume/` |

---

## Universal Workspace Categories

One unified sync, outbox, guardian, and conflict core powers six workspace adapters (`src/engine/workspace-adapter/adapters.ts`):

- **Analytics Dashboard** *(Ready)* — Charts, KPIs, region/quarter filters, formula scratchpad, and 4-step publisher.
- **Forms & Applications** *(Ready)* — Multi-step sections, field state, validation progress, and submission tracking.
- **Project Management** *(Ready)* — Kanban columns, task focus, sprint filters, and board ordering.
- **Documents & Research** *(Ready)* — Active document sections, block drafts, and citation preservation.
- **Spreadsheet** *(Prototype)* — Active cell range, formula draft preservation, and grid state.
- **Development** *(Prototype)* — Open buffers, unsaved edits, and workspace context checkpoints.

---

## Tech Stack

- **Frontend:** React `19.1`, TypeScript `5.8`, Vite `7.3`, Tailwind CSS `4.1`, React Router `7.6`, Zustand `5.0`, Zod `3.25`
- **UI & Visualization:** Recharts `2.15`, Motion `12.12`, `@base-ui/react`, Lucide Icons, QRCode
- **Local Persistence:** Dexie `4.0` (IndexedDB `v2` schema with snapshot retention capped at `30` per workspace & outbox lock protection)
- **Cloud Persistence & Auth:** `@supabase/supabase-js 2.50` — Auth (`Email/Password`, `Magic Link`), PostgreSQL with Row-Level Security (`Owner` / `Editor` / `Viewer`), atomic revision & context RPCs, Realtime channels
- **Testing:** Vitest `3.1`, Testing Library, `fake-indexeddb`, `jsdom`

---

## Local Setup & Environment Configuration

```bash
git clone https://github.com/adityaagawade-glitch/SyncWave.git
cd SyncWave
npm install
cp .env.example .env
```

Set your Supabase public credentials inside `.env` (never commit `.env` or secret/service-role keys):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Apply the database schema and migrations in your Supabase SQL Editor in order:
- `supabase/SYNCWAVE_FULL_SCHEMA.sql` (or chronological files in `supabase/migrations/`)

Run locally:

```bash
npm run dev
```

---

## Verification & Quality Checks

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Vitest unit suite (8 test files, 23 passing tests)
npm run build       # Production Vite bundle -> dist/
```

---

## Security Hygiene

- **No secret keys in client or Git history:** Only `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_PUBLISHABLE_KEY` are read client-side. `.env` and `.vercel` are gitignored (`git ls-files .env*` tracks only `.env.example`).
- **PostgreSQL RLS & Role Isolation:** Authoritative `Owner` / `Editor` / `Viewer` permissions are enforced in Supabase PostgreSQL policies (`workspace_members`); the UI Permission Simulator previews read-only modes locally without modifying server roles.
- **Zero token transfer across devices:** Cross-Device Handoff links/QR codes share only workspace routes; each device signs in with its own independent Supabase session.

---

## Architecture Documentation

- [Problem Analysis](docs/problem-analysis.md)
- [System Architecture](docs/architecture.md)
- [Architecture Decisions (ADRs)](docs/decisions.md)
- [Database & RLS Design](docs/database-design.md)
- [Synchronization Design](docs/synchronization-design.md)
- [Demo Script](docs/demo-script.md)
- [Testing Report](docs/testing-report.md)
