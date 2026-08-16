# Nagpur Civic Platform

## Purpose

A civic social platform for Nagpur where citizens can report civic and
social issues (potholes, garbage, water, electricity, drainage, streetlights,
traffic, public safety, environment, and more) using images or video and a
map location. The community can like, comment on, and pin issues to signal
importance. AI analyzes every reported issue and a Civic Priority Engine
ranks issues so government officials can act on what matters most.
Officials verify, work, and resolve issues with photo proof, and citizens
see the full lifecycle through to resolution.

## Major Features

**Citizens**
- Create issue reports with image/video and location
- Like, comment, and pin issues
- Track issue status (reported → verified → in_progress → resolved / rejected)
- See official responses and resolution proof

**AI Analysis (per issue)**
- Category, severity, urgency, impact
- Summary and reasoning

**Civic Priority Engine**
- Combines AI severity, urgency, impact with community engagement and
  time persistence into a single priority score

**Government Dashboard**
- Prioritized issue queue with filters
- Issue detail inspection and verification
- Status management (verify / in progress / resolve)
- Official responses and resolution proof upload
- Analytics

## Technology Stack

| Layer | Choice |
|---|---|
| Frontend | React + Vite |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Icons | Lucide React |
| Backend | Supabase |
| Database | PostgreSQL (via Supabase) |
| Auth | Supabase Auth |
| Authorization | PostgreSQL Row Level Security (RLS) |
| Storage | Supabase Storage |
| Server-side logic | Supabase Edge Functions |
| AI | Gemini API |
| Maps | Leaflet + OpenStreetMap |
| Charts | Recharts |
| Deployment | Vercel |
| Version Control | GitHub |

No custom Node/Express backend, no MongoDB, no Firebase, no Redux, no
Docker/Kubernetes, no microservices — see `PROJECT_CONTRACT.md` for the
full list of constraints.

## Local Development

```bash
# install dependencies
npm install

# copy env template and fill in your own Supabase project values
cp .env.example .env.local

# run the dev server
npm run dev

# type-check + build (run before every PR)
npm run build

# Supabase (local CLI, optional but recommended)
supabase start
supabase db reset
supabase functions serve analyze-issue
```

## Deployment Concept

- **Frontend**: deployed on Vercel, built from the `main` branch via GitHub
  integration. Preview deployments are generated automatically for pull
  requests.
- **Backend**: fully managed by Supabase (Postgres, Auth, Storage, Edge
  Functions) — no separate server to deploy.
- **Secrets**: Supabase project URL and publishable/anon key are safe for
  the frontend bundle. The Supabase service-role key and the Gemini API key
  live only in Supabase Edge Function secrets and are never shipped to the
  client. See `docs/SECURITY.md`.

## Where to Start

Read these in order before writing any code:

1. `PROJECT_CONTRACT.md` — the source of truth for scope, roles, rules
2. `DATABASE.md` — planned schema
3. `API_CONTRACT.md` — interfaces between frontend, Supabase, and AI
4. `DEVELOPMENT_WORKFLOW.md` — Git workflow
5. `HANDOFF.md` — who is doing what, right now
