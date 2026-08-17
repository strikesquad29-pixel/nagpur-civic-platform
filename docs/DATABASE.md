# DATABASE.md — Nagpur Civic Platform

Owner: Developer 1 (backend/architecture). This is the source of truth for
the schema — per PROJECT_CONTRACT.md, any schema change must be reflected
here in the same PR.

## Setup

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase db push          # applies everything in supabase/migrations/
```

Local dev with Supabase running in Docker:

```bash
supabase start
supabase db reset         # migrations + seed.sql
```

## Roles

`profiles.role`: `citizen` | `official` | `admin`. Every `auth.users` row
gets a `profiles` row automatically (trigger `trg_on_auth_user_created`),
defaulting to `citizen`. To promote someone to `official`/`admin`, an admin
must update `profiles.role` — clients cannot self-promote (enforced by
`trg_profiles_protect_role`).

## Tables

### profiles
1:1 with `auth.users`. `id`, `full_name`, `avatar_url`, `phone`, `ward`,
`role`, `is_active`, `created_at`, `updated_at`.

### issues
| column | notes |
|---|---|
| id, user_id, title, description | citizen-supplied |
| category | enum: `road, garbage, water, electricity, traffic, streetlight, drainage, public_safety, environment, other` |
| latitude, longitude, location_text | citizen-supplied (Leaflet picker) |
| media_url, media_type | media_type enum: `image, video, none` |
| severity | citizen sets on **create**; after that, AI/admin only |
| urgency, impact | smallint 1-5, AI-only (never citizen-writable) |
| ai_score, priority_score, engagement_score | numeric, AI/system-only |
| ai_summary, ai_reason | text, AI-only |
| status | enum: `reported, verified, in_progress, resolved, rejected`. Citizen: read-only. Official/admin: can transition. |
| created_at, updated_at | auto |

`engagement_score` is recomputed automatically by triggers whenever a like
or comment is added/removed (1 pt/like, 2 pts/comment) — nobody should write
it directly from the client.

**Civic priority formula** (per PROJECT_CONTRACT.md: "AI severity + urgency +
community engagement + geographic impact + time persistence") is intended to
combine `ai_score`, `engagement_score`, `urgency`, `impact`, and issue age
into `priority_score`. This aggregation currently has no fixed formula in
SQL — the AI developer's Edge Function should compute and write
`priority_score` directly (service role bypasses the protection trigger). If
you want it as a reusable SQL function instead, coordinate with Dev 1 first.

### likes
`(id, issue_id, user_id, created_at)`, unique per `(issue_id, user_id)`.

### comments
`(id, issue_id, user_id, content, created_at, updated_at)`.

### pins
**Citizen bookmark/save feature** — `(id, issue_id, user_id, created_at)`,
unique per `(issue_id, user_id)`. This is *not* the official verification
step; that's `issues.status`. Rows are private to their owner (RLS: select
own only) — use this for a "My Saved Issues" screen.

### official_updates
Official/government responses. `(id, issue_id, official_id, update_text,
new_status, proof_media_url, proof_media_type, created_at)`. Inserting a row
with `new_status` set automatically applies that status to the parent issue
(trigger `trg_official_updates_apply_status`) — you do not need a separate
update to `issues.status`.

### notifications
`(id, user_id, type, title, body, related_issue_id, is_read, created_at)`.
Written by the service role only (Edge Functions / triggers) — no client
INSERT policy exists. Client can SELECT / UPDATE(`is_read`) / DELETE its own
rows.

## Row Level Security — summary

| Table | Read | Write |
|---|---|---|
| profiles | everyone | own row (not `role`); admin can edit any row incl. `role` |
| issues | everyone | citizen: own row, not `status`/AI fields/`severity` after create. official/admin: any row's `status`. admin: AI fields too. Delete: owner while `status = reported`, or admin. |
| likes | everyone | own rows only |
| comments | everyone | own rows only (create/update/delete); admin can delete any |
| pins | **owner only** | own rows only |
| official_updates | everyone | official/admin, must be the author (`official_id = auth.uid()`) |
| notifications | **owner only** | owner may update `is_read`/delete; insert is service-role only |

Row-level rules live in `supabase/migrations/..._rls_policies.sql`.
**Column**-level rules (e.g. "citizen can update their issue but not its
`status`") live in `supabase/migrations/..._column_protection_triggers.sql`
as `BEFORE UPDATE` triggers — Postgres RLS alone can't do column-level
checks, so don't "fix" this by only editing the RLS policy file.

## Storage buckets

- `issue-media` — public read, 25MB limit, images + mp4/mov. Upload path
  must be `{auth.uid()}/{filename}` (enforced by policy).
- `avatars` — public read, 5MB limit, images only. Same path rule.

## Service role / AI pipeline

`public.is_service_role()` returns true only when a request is made with the
Supabase `service_role` key (Edge Functions). That's the **only** way to
write `ai_score`, `urgency`, `impact`, `ai_summary`, `ai_reason`,
`priority_score`, or change `severity`/`status` outside the official-update
path. Never ship the service_role key to the frontend — see `.env.example`.

## What NOT to do (per PROJECT_CONTRACT.md)

- Don't add new tables/columns without updating this file in the same PR.
- Don't rename any of the above columns/tables without updating
  `src/types/database.ts`, `src/types/index.ts`, and `PROJECT_CONTRACT.md`.
- Don't add a citizen-facing input for `status`, `ai_score`, `priority_score`,
  `engagement_score`, `urgency`, `impact` — the DB will reject the write
  anyway, but don't build UI that implies it's possible.
