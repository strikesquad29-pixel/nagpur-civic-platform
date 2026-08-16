# API_CONTRACT.md — Interfaces Between Frontend, Supabase, AI, and Government Dashboard

Status: **planning document only** — nothing here is implemented yet.
This defines the shape of each operation so all developers can build
against the same contract in parallel. If an implementation needs to
diverge from this, update this file in the same PR.

Conventions:
- "Frontend" calls go through `src/services/*` using the Supabase JS
  client (auth) or `supabase.functions.invoke()` (edge functions) —
  never raw `fetch` to third-party AI APIs from the browser.
- Auth requirement = must the caller be logged in.
- Authorization requirement = which role(s), enforced via RLS and/or
  Edge Function checks — never trusted from client input alone.

---

## CREATE ISSUE

- **Input**: `title`, `description`, `category`, `latitude`, `longitude`,
  `address_text?`, `media_url`, `media_type`
- **Output**: created `issues` row (status defaults to `reported`)
- **Path**: Frontend → Supabase Storage (upload media first) → Supabase
  `insert` into `issues` → triggers/queues call to `ANALYZE ISSUE`
- **Auth**: required (any logged-in user)
- **Authorization**: `citizen` (or any authenticated role) may create;
  `reporter_id` must equal `auth.uid()`, enforced by RLS

---

## ANALYZE ISSUE

- **Input**: `issue_id` (Edge Function loads the row itself, or receives
  `title`/`description`/`category`/`media_url` directly — finalize with
  Developer 4)
- **Output**: `ai_category`, `ai_severity`, `ai_urgency`, `ai_impact`,
  `ai_summary`, `ai_reasoning`, written back to the `issues` row; also
  triggers/updates `priority_score` via the Civic Priority Engine
- **Path**: Supabase Edge Function (`analyze-issue`) → Gemini API →
  structured JSON → `update` on `issues`
- **Auth**: service-role only (never called directly from the browser
  with a user token; invoked server-side, e.g. via DB trigger/webhook or
  immediately after `CREATE ISSUE` from a trusted context)
- **Authorization**: system-level; no end-user role calls this directly

---

## LIKE ISSUE

- **Input**: `issue_id`
- **Output**: created `likes` row; updated like count feeds
  `priority_score`
- **Auth**: required
- **Authorization**: any authenticated user; `user_id` must equal
  `auth.uid()`; unique `(issue_id, user_id)` prevents double-likes

---

## UNLIKE ISSUE

- **Input**: `issue_id`
- **Output**: deletes the caller's `likes` row for that issue
- **Auth**: required
- **Authorization**: caller may only delete their own like row (RLS
  `user_id = auth.uid()`)

---

## COMMENT

- **Input**: `issue_id`, `body`
- **Output**: created `comments` row
- **Auth**: required
- **Authorization**: any authenticated user; `user_id` must equal
  `auth.uid()`

---

## PIN

- **Input**: `issue_id`
- **Output**: created `pins` row (or deleted, for unpin — same endpoint
  pattern as LIKE/UNLIKE)
- **Auth**: required
- **Authorization**: any authenticated user; `user_id` must equal
  `auth.uid()`; unique `(issue_id, user_id)`

---

## OFFICIAL STATUS UPDATE

- **Input**: `issue_id`, `new_status` (`verified`\|`in_progress`\|
  `resolved`\|`rejected`), `rejected_reason?` (required if `rejected`)
- **Output**: updates `issues.status` (+ `verified_by`/`resolved_by` as
  applicable), inserts an `official_updates` row with
  `update_type = status_change`
- **Auth**: required
- **Authorization**: `official` or `admin` only, enforced by RLS on
  `issues` update and `official_updates` insert

---

## OFFICIAL RESPONSE

- **Input**: `issue_id`, `message`
- **Output**: created `official_updates` row with
  `update_type = response`; triggers a `notifications` row for the
  original reporter
- **Auth**: required
- **Authorization**: `official` or `admin` only

---

## RESOLUTION

- **Input**: `issue_id`, `proof_media_url`, `message?`
- **Output**: created `official_updates` row with
  `update_type = resolution_proof`; sets `issues.status = resolved` and
  `resolved_by`; triggers a `notifications` row for the reporter
- **Auth**: required
- **Authorization**: `official` or `admin` only

---

## Notes

- All mutations described above are expected to go through Supabase's
  standard client (`insert`/`update`/`delete`) protected by RLS, **except**
  `ANALYZE ISSUE`, which is the only operation that talks to an external
  AI provider and therefore must run server-side in the `analyze-issue`
  Edge Function.
- The exact `priority_score` formula (weights for severity/urgency/impact
  vs. engagement vs. time persistence) is owned by Developer 4 and must be
  added to this file once implemented.
