# SyncWave — Testing & Verification Report

**Date:** 2026-12-05  
**Scope:** Local pure-TypeScript engine, Supabase PostgreSQL schema & RPCs, Swiss Graphite UI system, production bundle, and live browser QA (`http://localhost:5173`).

## 1. Automated, Backend & Browser Checks

| Check | Command / Flow | Observed Result | Status |
|---|---|---|---|
| TypeScript Strict | `npm run typecheck` (`tsc --noEmit`) | 0 errors | `passed` |
| Unit & Fault-Injection Suite | `npm test` (`vitest run`) | 5 test files, 17/17 tests passed (`formula-parser`, `state-machine`, `merge`, `resume-validator`, `persistence-and-outbox`) | `passed` |
| Production Bundle | `npm run build` (`tsc -b && vite build`) | Built `dist/` cleanly | `passed` |
| Secret & Env Hygiene | `git ls-files .env*` | Only `.env.example` tracked; real `.env` excluded | `passed` |
| Supabase Migrations & RLS | Applied `202612050001_syncwave_core.sql` + `202612050002_revoke_anon_tables.sql` to `cpursbfaeyviqxxkaazn` | All 7 tables RLS-enabled, `anon` SELECT revoked, `get_advisors(security)` 0 errors | `passed` |
| Live Supabase RPC Verification | Real Auth session (`signInWithPassword`), `get_or_create_primary_workspace`, `upsert_workspace_context` (`seq=2` ok, `seq=1` stale), `commit_workspace_revision` (rev 2, idempotent replay rev 2, stale conflict detected), `set_workspace_member_role` (`viewer` blocks commit with `forbidden`) | Verified against live PostgreSQL instance (temporary test user deleted afterward) | `passed` |
| Browser E2E: Swiss Graphite UI & Controls | Landing specimen tabs (`1. Laptop A` / `2. Offline` / `3. Tablet B`), decluttered `ContinuityRail`, Continuity Telemetry popover, Demo Tools drawer, `UndoNotice` widget restore, `/app/w/:id/conflicts`, `/app/devices` | 0 console errors | `passed` |
| Browser E2E: Offline & Reload Resume | `Go Offline` -> Publish stage, `Europe` filter, draft `"Q4 Gross Revenue (EU Draft)"`, formula `8.5031`, `Simulate Restart` -> `ResumeCard` -> `ReconstructionReport` | 0 console errors, full operational state restored | `passed` |

## 2. Known Operational Notes

- **Email Confirmation on New Sign-ups:** The configured Supabase project currently has Auth email confirmation enabled, so new self-service sign-ups via `/signup` require confirming the inbox link before a session token is issued unless email confirmation is disabled in the Supabase Auth dashboard for hackathon judging.
- **Last-Edit Note:** Minor toolbar `<select>` wrap prevention, `+ Add` menu layering, and specimen tab exit-lock removal (`LandingPage.tsx`, `StudioPage.tsx`) were applied after the latest browser walkthrough; `npm run typecheck`, `npm test`, and `npm run build` passed on those final edits.
