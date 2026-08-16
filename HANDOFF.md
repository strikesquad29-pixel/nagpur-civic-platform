# HANDOFF.md — Shared Team Status

This file is the live handoff board for the hackathon. **Update your
section after any significant work** so the other 4 developers (and their
Claude accounts) always know the real state of the repo without guessing.
Do not rely on chat history — this file and the git history are the
shared memory of the team.

---

## Developer 1 — Backend/Auth

- **Status**: NOT STARTED
- **Current work**: —
- **Completed**: —
- **Files changed**: —
- **Dependencies**: none (this is the foundation everyone else depends on)
- **Known issues**: —
- **Next action**: Read `PROJECT_CONTRACT.md` and `DATABASE.md`, set up
  the Supabase project, write initial migrations for the tables in
  `DATABASE.md`, configure Storage buckets and RLS policies, and publish
  shared types in `src/types/`.

---

## Developer 2 — Citizen Frontend

- **Status**: NOT STARTED
- **Current work**: —
- **Completed**: —
- **Files changed**: —
- **Dependencies**: Supabase client/types from Developer 1;
  media components from Developer 5
- **Known issues**: —
- **Next action**: Read `PROJECT_CONTRACT.md` and `API_CONTRACT.md`, then
  build landing/feed/create-issue/issue-details/profile screens once
  Developer 1's auth and types land.

---

## Developer 3 — Government Dashboard

- **Status**: NOT STARTED
- **Current work**: —
- **Completed**: —
- **Files changed**: —
- **Dependencies**: Supabase client/types from Developer 1;
  priority score from Developer 4
- **Known issues**: —
- **Next action**: Read `PROJECT_CONTRACT.md` and `API_CONTRACT.md`, then
  build official auth UI, priority queue, filters, analytics, and the
  verify/in-progress/resolve/response workflow.

---

## Developer 4 — AI/Priority Engine

- **Status**: NOT STARTED
- **Current work**: —
- **Completed**: —
- **Files changed**: —
- **Dependencies**: `issues` table schema from Developer 1
- **Known issues**: —
- **Next action**: Read `PROJECT_CONTRACT.md` (Sections 11–12) and
  `API_CONTRACT.md`, implement the `analyze-issue` Edge Function calling
  Gemini, and define/implement the Civic Priority Engine scoring formula.

---

## Developer 5 — Media/QA

- **Status**: NOT STARTED
- **Current work**: —
- **Completed**: —
- **Files changed**: —
- **Dependencies**: Storage buckets/policies from Developer 1
- **Known issues**: —
- **Next action**: Read `PROJECT_CONTRACT.md`, build reusable media
  upload + location-capture components in `src/components/media/`,
  prepare demo seed data, and own integration QA across all branches
  before the demo.

---

## Foundation (this pass)

- **Status**: COMPLETE
- **Current work**: —
- **Completed**: Directory structure, all root docs, `docs/*`, `.gitignore`,
  `.env.example`, empty `src/` and `supabase/` scaffolding
- **Files changed**: see commit `docs: establish project architecture and team contracts`
- **Dependencies**: none
- **Known issues**: none
- **Next action**: Each developer reads `PROJECT_CONTRACT.md`,
  `DATABASE.md`, and `API_CONTRACT.md`, then creates their
  `feature/*` branch per `DEVELOPMENT_WORKFLOW.md` and updates their
  section above before starting work.
