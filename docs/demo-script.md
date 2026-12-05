# SyncWave — Live Demo Script (4 Minutes)

## Setup
1. Launch SyncWave (`npm run dev`) and open `/app/workspaces/00000000-0000-4000-8000-000000000001`.
2. Click **Hold to Reset Demo** if prior edits exist.

## Walkthrough
1. **Problem (0:00–0:25):** Show that SyncWave restores *the work*—stage, selection, drafts, filters, formulas, and wizard progress—not just saved JSON.
2. **Capture Context (0:25–1:10):**
   - Switch workflow stage to **Layout**.
   - Click **"Revenue by region"** and edit its title in the Inspector (leave as an **uncommitted draft**).
   - Set **Region filter** to `North America`.
   - Update **Formula Scratchpad** inputs (`revenue: 1350000`).
   - Switch to **Publish** stage and advance **Publish Wizard** to **Step 3 of 4**.
   - Toggle **Context** in the Continuity Rail to inspect live captured JSON (`seq`, `drafts`, `publishWizard`).
3. **Simulate Restart & Resume (1:10–1:45):**
   - Click **Simulate Restart** in the Continuity Rail (executes a real reload).
   - Point out the **Resume Card** ("Continue Q4 Revenue Overview?"), click **Continue where I left off**, and open **Report** to show the deterministic **Reconstruction Report**.
4. **Offline Truth & Recovery (1:45–2:30):**
   - Click **Go Offline** in the Continuity Rail, click **Commit** on the draft or **Add KPI**, and show **Doc Outbox: 1** + local checkpoint in **Recovery Centre**.
   - Reload while offline to prove local work survives; click **Go Online** to drain the outbox.
5. **Cross-Device & Conflict Resolution (2:30–3:40):**
   - With Supabase configured, sign in across two independent browser contexts (e.g., Laptop A + Tablet-width B).
   - Commit conflicting edits from the same base revision to trigger **ConflictResolverModal** and resolve without silent overwrites.
