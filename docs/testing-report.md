# SyncWave — Testing & Verification Report

**Date:** 2026-12-05  
**Scope:** Local pure-TypeScript engine, Supabase PostgreSQL schema & RPCs, production bundle, and live browser QA (`http://localhost:5173`).

## 1. Automated, Backend & Browser Checks

| Check | Command / Flow | Observed Result | Status |
|---|---|---|---|
| TypeScript Strict | `npm run typecheck` (`tsc --noEmit`) | 0 errors | `passed` |
| Unit & Fault-Injection Suite | `npm test` (`vitest run`) | 5 test files, 17/17 tests passed (`formula-parser`, `state-machine`, `merge`, `resume-validator`, `persistence-and-outbox`) | `passed` |
| Production Bundle | `npm run build` (`tsc -b && vite build`) | Built `dist/` cleanly (`1,456.59 kB` JS bundle, `42.65 kB` CSS) | `passed` |
| Supabase Migrations & RLS | Applied `202612050001_syncwave_core.sql` + `202612050002_revoke_anon_tables.sql` to `cpursbfaeyviqxxkaazn` | All 7 tables RLS-enabled, `anon` SELECT revoked, `get_advisors(security)` 0 errors | `passed` |
| Live Supabase RPC Verification | Real Auth session (`signInWithPassword`), `get_or_create_primary_workspace`, `upsert_workspace_context` (`seq=2` ok, `seq=1` stale), `commit_workspace_revision` (rev 2, idempotent replay rev 2, stale conflict detected), `set_workspace_member_role` (`viewer` blocks commit with `forbidden`) | Verified against live PostgreSQL instance (temporary test user removed afterward) | `passed` |
| Browser E2E: Landing, Studio & QR Handoff | Landing specimen tabs (`Laptop A` / `Offline` / `Tablet B`), Studio KPI `AnimatedMetric`, `ChordTabs` inspector, `Handoff` modal QR PNG rendering, `UndoNotice` delete+undo, `/app/settings` role tabs | 0 console errors | `passed` |
| Browser E2E: Offline & Reload Resume | `Go Offline` -> Publish stage, `Europe` filter, draft `"Q4 Gross Revenue (EU Draft)"`, formula `8.5031`, `Simulate Restart` -> `ResumeCard` -> `ReconstructionReport` | 0 console errors, full operational state restored | `passed` |

## 2. Known Operational Notes

- **Email Confirmation on New Sign-ups:** The configured Supabase project currently has Auth email confirmation enabled, so new self-service sign-ups via `/auth/sign-up` require confirming the inbox link before a session token is issued unless email confirmation is disabled in the Supabase Auth dashboard for hackathon judging.
- **2-Device Live Browser Verification:** Server-side multi-device RPC behavior (`verify-laptop-a` vs `verify-tablet-b` revision conflict and monotonic context sequences) was verified directly against PostgreSQL; testing two interactive browser sessions simultaneously requires signing in with a confirmed Supabase account across both browsers (e.g. via the LAN URL in `Handoff`).
