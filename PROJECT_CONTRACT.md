# PROJECT CONTRACT — Nagpur Civic Platform

This is the source of truth for the whole team (all 5 developers / 5 Claude
accounts). Every contributor — human or AI — must read this file before
writing any code. If something here conflicts with an assumption in your
head or in a chat history, this file wins.

---

## 1. Product Objective

Give citizens of Nagpur a fast way to report civic/social issues with
photo or video evidence and a location, let the community surface which
issues matter most, and give government officials a prioritized,
actionable dashboard to verify, work, and resolve those issues with proof
— closing the loop back to the citizen who reported it.

---

## 2. Fixed Technology Stack

- Frontend: **React + Vite**
- Language: **TypeScript** (strict mode)
- Styling: **Tailwind CSS**
- UI icons: **Lucide React**
- Backend: **Supabase** (Postgres, Auth, Storage, Edge Functions)
- Database: **PostgreSQL**
- Authorization: **PostgreSQL Row Level Security (RLS)**
- AI: **Gemini API** (called only from a Supabase Edge Function, never
  from the browser)
- Maps: **Leaflet + OpenStreetMap**
- Charts: **Recharts**
- Deployment: **Vercel** (frontend), **Supabase** (backend)
- Version control: **GitHub**

**Explicitly excluded** unless the whole team approves a change in writing
(see Section 13): Express, a custom Node backend server, MongoDB, Firebase,
Redux, Docker, Kubernetes, microservices.

---

## 3. User Roles

| Role | Description |
|---|---|
| `citizen` | Default role. Can create reports, upload media, like, comment, pin, and view status/resolution of any public issue. |
| `official` | Government staff. Can view the prioritized dashboard, inspect issues, verify, update status, post official responses, and upload resolution proof. |
| `admin` | Elevated official. Can additionally manage users/roles and view full platform analytics. |

Role is stored on `profiles.role` and enforced server-side via RLS —
never trust a role flag coming from the client.

---

## 4. Issue Lifecycle

```
reported → verified → in_progress → resolved
              │
              └──────────────────→ rejected
```

- `reported` — citizen submitted, not yet reviewed by an official
- `verified` — an official confirmed the issue is real and actionable
- `in_progress` — an official has started work on it
- `resolved` — work is complete; resolution proof is attached
- `rejected` — an official determined the report is invalid, duplicate,
  or out of scope (with a reason)

Only `official`/`admin` roles can move an issue between statuses.

---

## 5. Issue Categories

```
road
garbage
water
electricity
traffic
streetlight
drainage
public_safety
environment
other
```

Categories are fixed as an enum-like set (see `DATABASE.md`). Do not
invent new category strings in code — if a new category is genuinely
needed, it must be added here first, then to the DB, then to types.

---

## 6. Security Rules

- All tables have RLS enabled — no table is left open by default.
- Citizens can only modify their own rows (own reports, own comments,
  own likes/pins); they can read public issue data.
- Only `official`/`admin` can write to status, official responses, or
  resolution proof.
- The Gemini API key and the Supabase **service-role** key are Edge
  Function secrets only. They must never appear in frontend code, the
  frontend bundle, `.env` files committed to git, or client-side network
  requests.
- Only the Supabase URL and **publishable/anon** key are ever exposed to
  the frontend.
- File uploads (images/video) go through Supabase Storage with bucket
  policies restricting who can write where; see `docs/SECURITY.md`.

---

## 7. Coding Rules

- TypeScript strict mode; no `any` without a comment explaining why.
- Reuse shared types from `src/types/` — do not redefine shapes locally.
- Reuse shared components from `src/components/common/` before creating
  new ones.
- Keep Supabase queries inside `src/services/` — components call services,
  they don't call the Supabase client directly.
- Never hardcode a database column or table name that isn't in
  `DATABASE.md`.
- Tailwind for all styling; no ad-hoc CSS files unless justified.
- Run `npm run build` before opening a PR — it must succeed.

---

## 8. Git Rules

See `DEVELOPMENT_WORKFLOW.md` for the full workflow. Summary:

- Never push directly to `main`.
- Always pull `main` before starting new work.
- Work only on your assigned `feature/*` branch.
- Small, logical commits.
- Open a Pull Request; Developer 1 reviews and merges.
- Never force push.
- Never commit `.env` or any secret.

---

## 9. Team Responsibilities

| Developer | Area |
|---|---|
| Developer 1 | Backend/Auth — Supabase, PostgreSQL, RLS, Storage config, shared types, integration, deployment |
| Developer 2 | Citizen frontend — landing, feed, create issue, issue details, profile, likes, comments, pins |
| Developer 3 | Government dashboard — official auth UI, priority queue, filters, analytics, issue management, official response, resolution workflow |
| Developer 4 | AI/Priority Engine — Gemini integration, AI classification/severity/urgency/impact/summary, Civic Priority Engine, Edge Function |
| Developer 5 | Media/QA — image/video upload, location capture, reusable media components, demo data, testing, integration QA |

Full detail in `HANDOFF.md`.

---

## 10. Shared Naming Conventions

- **Files/components**: `PascalCase.tsx` for components, `camelCase.ts`
  for hooks/services/utils (e.g. `IssueCard.tsx`, `useIssues.ts`,
  `issueService.ts`).
- **Database tables/columns**: `snake_case` (e.g. `issues`,
  `created_at`, `official_id`).
- **TypeScript types**: `PascalCase` (e.g. `Issue`, `IssueStatus`,
  `Profile`), matching DB shape via a mapping layer in `src/types/`.
- **Branches**: `feature/<area>` per `DEVELOPMENT_WORKFLOW.md`.
- **Env vars**: `VITE_*` prefix for anything exposed to the frontend;
  everything else lives only in Edge Function secrets.

---

## 11. AI Responsibilities

For every newly created issue, an Edge Function (`analyze-issue`) sends
the issue text/media context to Gemini and receives back structured JSON:

- `category` (one of the fixed categories)
- `severity` (numeric or enum scale — finalized in `API_CONTRACT.md`)
- `urgency` (numeric or enum scale)
- `impact` (numeric or enum scale)
- `summary` (short human-readable summary)
- `reasoning` (short explanation of the AI's assessment)

This result is written back to the `issues` row. The AI never decides
final status (`verified`/`resolved`/etc.) — that stays a human official
action. AI output is advisory input into the Civic Priority Engine.

---

## 12. Priority Algorithm (Civic Priority Engine)

Combines, per issue:

- AI severity
- AI urgency
- AI impact
- Community engagement (likes, comments, pins)
- Time persistence (how long the issue has remained unresolved)

into a single priority score used to sort the official dashboard queue.
The exact weighting formula is owned by Developer 4 and must be documented
(with the concrete formula and any tuning constants) in `API_CONTRACT.md`
and/or `docs/ARCHITECTURE.md` once implemented — it is intentionally not
finalized in this foundation pass.

---

## 13. Things Developers MUST NOT Do

- Do NOT introduce Express, a custom Node server, MongoDB, Firebase,
  Redux, Docker, Kubernetes, or a microservices split without explicit
  team approval recorded in this file.
- Do NOT push directly to `main`.
- Do NOT force push, ever.
- Do NOT commit `.env`, API keys, or service-role credentials.
- Do NOT call Gemini directly from the frontend.
- Do NOT bypass or disable RLS "temporarily."
- Do NOT invent database columns/tables not documented in `DATABASE.md`.
- Do NOT skip `npm run build` before opening a PR.
- Do NOT start building citizen UI, government UI, auth, database
  migrations, or AI implementation until this foundation is merged and
  each developer has read this contract, `DATABASE.md`, and
  `API_CONTRACT.md`.
