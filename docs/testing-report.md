# SyncWave — Testing & Verification Report

**Date:** 2026-12-05  
**Scope:** Local pure-TypeScript engine, Supabase Auth & PostgreSQL schema/RPCs (`cpursbfaeyviqxxkaazn`), Swiss Graphite Studio UI, live `/view/:workspaceId` snapshot route, production bundle, and live browser QA (`http://localhost:5173`).

## 1. Automated, Backend & Browser Checks

| Check | Command / Flow | Observed Result | Status |
|---|---|---|---|
| TypeScript Strict | `npm run typecheck` (`tsc --noEmit`) | 0 errors | `passed` |
| Unit & Fault-Injection Suite | `npm test` (`vitest run`) | 5 test files, 17/17 tests passed (`formula-parser`, `state-machine`, `merge`, `resume-validator` including enriched draft/filter/undo audit assertions, `persistence-and-outbox`) | `passed` |
| Production Bundle | `npm run build` (`tsc -b && vite build`) | Built `dist/` cleanly | `passed` |
| Secret & Env Hygiene | `git ls-files .env*` | Only `.env.example` tracked; real `.env` excluded | `passed` |
| Supabase Migrations & RLS | Applied `202612050001_syncwave_core.sql`, `202612050002_revoke_anon_tables.sql`, `202612050003_invites_and_published_view.sql`, `202612050004_harden_published_view.sql` to `cpursbfaeyviqxxkaazn` | All 8 tables RLS-enabled, `anon` table SELECT revoked, `get_advisors(security)` 0 errors | `passed` |
| Live Supabase RPC Verification | Real Auth session (`signInWithPassword`), `get_or_create_primary_workspace`, `upsert_workspace_context` (`seq=2` ok, `seq=1` stale), `commit_workspace_revision` (rev 2, idempotent replay rev 2, stale conflict detected), `set_workspace_member_role` (`viewer` blocks commit with `forbidden`) | Verified against live PostgreSQL instance (temporary test user deleted afterward) | `passed` |
| Browser E2E: Home, Studio, Telemetry, Recovery & Published View | Verified `<SyncWaveLogo />`, Landing 4-tab Lifecycle Simulator + What We Do section, `/login` Password vs Magic Link tabs, `/app` multi-workspace + `Join via Code` controls, single-line Studio filter selects, atomic Zoom/Pan reset (`110% -> 100%`), `Controls` (`Network & Diagnostics`), `Handoff` (QR + Collaborator Invite tabs), `Release Publisher` Step 4 -> `/view/:id` read-only snapshot, `/app/w/.../conflicts`, `/app/devices`, and `/app/w/.../recovery` diff table + inline restore confirmation | 0 console errors | `passed` |
| Browser E2E: Offline & Reload Resume | `Go Offline` -> Publish stage, `Europe` filter, draft `"Q4 Gross Revenue (EU Draft)"`, formula `8.5031`, `Simulate Restart` -> `ResumeCard` -> `ReconstructionReport` | 0 console errors, full operational state restored | `passed` |

## 2. Known Operational Notes

- **Email Confirmation & Built-in SMTP Rate Limit:** The connected Supabase project `cpursbfaeyviqxxkaazn` enforces email confirmation on new sign-ups and uses Supabase's built-in SMTP rate limit. For live multi-device demos, disabling "Confirm email" under Supabase Auth -> Providers -> Email allows instant sign-up/Magic Link delivery without SMTP limits.
- **Configured CLI Template:** [supabase/config.toml](file:///e:/SNH/SyncWave/supabase/config.toml) configures local Supabase CLI structure pointing to `cpursbfaeyviqxxkaazn`; the `supabase` CLI binary itself is not installed on this Windows host.
- **Last-Edit Note:** Hiding `GripVertical` drag handles when `readOnly` in [WidgetCard.tsx](file:///e:/SNH/SyncWave/src/components/studio/WidgetCard.tsx) was applied after the latest browser walkthrough and verified via `npm run typecheck`, `npm test`, and `npm run build`.
