# DATABASE.md — Planned PostgreSQL Schema

Status: **planning document only** — nothing in this file is implemented
yet. Migrations live in `supabase/migrations/` once Developer 1 begins
implementation. Do not use any column here in code until the
corresponding migration actually exists in that folder.

Naming convention: tables and columns are `snake_case`. All tables use
`id uuid primary key default gen_random_uuid()` unless noted. All tables
have RLS enabled.

---

## profiles

Mirrors `auth.users`, one row per user, holds app-specific fields.

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK, FK → `auth.users.id` | User identity, same id as Supabase Auth user |
| role | text (`citizen` \| `official` \| `admin`) | not null, default `citizen` | — | Access level, drives RLS |
| full_name | text | nullable | — | Display name |
| avatar_url | text | nullable | — | Profile picture in Supabase Storage |
| department | text | nullable | — | Official's department (officials/admins only) |
| created_at | timestamptz | not null, default `now()` | — | Account creation time |

---

## issues

Core table — one row per citizen report.

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK | Issue identity |
| reporter_id | uuid | not null | FK → `profiles.id` | Citizen who created the report |
| title | text | not null | — | Short title |
| description | text | not null | — | Citizen's description |
| category | text (enum, Section 5 of contract) | not null | — | Issue category |
| status | text (`reported`\|`verified`\|`in_progress`\|`resolved`\|`rejected`) | not null, default `reported` | — | Lifecycle state |
| latitude | double precision | not null | — | Location |
| longitude | double precision | not null | — | Location |
| address_text | text | nullable | — | Human-readable location, optional |
| media_url | text | nullable | — | Primary image/video in Supabase Storage |
| media_type | text (`image`\|`video`) | nullable | — | Type of primary media |
| ai_category | text | nullable | — | AI-predicted category |
| ai_severity | numeric | nullable | — | AI severity score |
| ai_urgency | numeric | nullable | — | AI urgency score |
| ai_impact | numeric | nullable | — | AI impact score |
| ai_summary | text | nullable | — | AI-generated summary |
| ai_reasoning | text | nullable | — | AI-generated reasoning |
| priority_score | numeric | nullable | — | Civic Priority Engine output, drives official queue order |
| verified_by | uuid | nullable | FK → `profiles.id` | Official who verified |
| resolved_by | uuid | nullable | FK → `profiles.id` | Official who marked resolved |
| rejected_reason | text | nullable | — | Required if status = `rejected` |
| created_at | timestamptz | not null, default `now()` | — | Report time |
| updated_at | timestamptz | not null, default `now()` | — | Last modification time |

---

## likes

Join table: citizen ↔ issue, one like per citizen per issue.

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK | Row identity |
| issue_id | uuid | not null | FK → `issues.id` | Liked issue |
| user_id | uuid | not null | FK → `profiles.id` | Who liked it |
| created_at | timestamptz | not null, default `now()` | — | When |

Unique constraint on `(issue_id, user_id)`.

---

## comments

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK | Comment identity |
| issue_id | uuid | not null | FK → `issues.id` | Issue being commented on |
| user_id | uuid | not null | FK → `profiles.id` | Comment author |
| body | text | not null | — | Comment text |
| created_at | timestamptz | not null, default `now()` | — | When posted |

---

## pins

Join table: citizen "pins/supports" an issue (distinct signal from a
like, used as an engagement input to the priority engine).

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK | Row identity |
| issue_id | uuid | not null | FK → `issues.id` | Pinned issue |
| user_id | uuid | not null | FK → `profiles.id` | Who pinned it |
| created_at | timestamptz | not null, default `now()` | — | When |

Unique constraint on `(issue_id, user_id)`.

---

## official_updates

Timeline of official actions on an issue: status changes, responses,
and resolution proof.

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK | Update identity |
| issue_id | uuid | not null | FK → `issues.id` | Issue being updated |
| official_id | uuid | not null | FK → `profiles.id` | Official who made the update |
| update_type | text (`status_change`\|`response`\|`resolution_proof`) | not null | — | What kind of update this is |
| new_status | text | nullable | — | New status, if `update_type = status_change` |
| message | text | nullable | — | Official's public-facing response text |
| proof_media_url | text | nullable | — | Resolution proof image/video, if applicable |
| created_at | timestamptz | not null, default `now()` | — | When |

---

## notifications

| Column | Type | Null? | Key | Purpose |
|---|---|---|---|---|
| id | uuid | not null | PK | Notification identity |
| user_id | uuid | not null | FK → `profiles.id` | Recipient |
| issue_id | uuid | nullable | FK → `issues.id` | Related issue, if any |
| type | text | not null | — | e.g. `status_change`, `comment_reply`, `official_response` |
| message | text | not null | — | Notification body |
| is_read | boolean | not null, default `false` | — | Read state |
| created_at | timestamptz | not null, default `now()` | — | When created |

---

## Open Questions for Developer 1 (to resolve before/while implementing)

- Whether `ai_severity`/`ai_urgency`/`ai_impact` and `priority_score` are
  0–1 floats, 0–100 scores, or discrete enums — finalize with Developer 4
  and record the decision in `API_CONTRACT.md`.
- Whether `issues` needs a `media` array/table for multiple attachments
  instead of a single `media_url`, or that's a v2 concern.
- Exact RLS policies per table (drafted alongside migrations, summarized
  in `docs/SECURITY.md`).
