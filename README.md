# SyncWave

**Tagline:** *Pick up exactly where you left off.*  
**Track:** SNH'26 · Web Development · SNH-WD-01 (StateSync Web: Websites That Resume Themselves)

SyncWave is a local-first workflow continuity engine (`src/engine/`) and browser-based analytics workspace (**SyncWave Studio**) that captures, synchronizes, validates, and reconstructs a user's exact working context across reloads, offline interruptions, and devices.

## Stack
- **Frontend:** React 19, Vite, TypeScript (strict), Tailwind CSS v4, React Router, Zustand, Recharts, Lucide & Phosphor Icons
- **Local Persistence:** Dexie.js (IndexedDB) + Zod validation + corruption quarantine
- **Cloud Sync (Optional for Local Demo, Required for Multi-Device):** Supabase PostgreSQL, Auth, Realtime, RLS, and atomic revision RPCs

## Quick Start
```bash
npm install
cp .env.example .env   # add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for cloud sync
npm run dev
```

## Verification Commands
```bash
npm run typecheck
npm test
npm run build
```

## Documentation
- [Problem Analysis](docs/problem-analysis.md)
- [Architecture](docs/architecture.md)
- [Architecture Decisions (ADRs)](docs/decisions.md)
- [Database & Security Design](docs/database-design.md)
- [Synchronization Design](docs/synchronization-design.md)
- [Demo Script](docs/demo-script.md)
- [Testing Report](docs/testing-report.md)
