# ai-classify-issue (owned by: AI developer — NOT Developer 1)

This folder is scaffolded by Developer 1 (backend/architecture) so the
Supabase project structure matches PROJECT_CONTRACT.md. The function itself
is **out of scope for Developer 1** ("Do not implement the AI UI" extends to
not owning the AI logic — Dev 1 only guarantees the DB contract it writes to).

## Contract this function must honor

- Runs server-side only, invoked with the `service_role` key (Edge Functions
  have this available as `Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')` — never
  ship it to the frontend).
- Input: an `issues.id`.
- Calls the Gemini API to produce: `category` (confirm/override), `severity`,
  `urgency` (1-5), `impact` (1-5), `ai_summary`, `ai_reason`.
- Writes those fields back to `public.issues` via an `update` using the
  service-role client. Because the request runs as `service_role`,
  `public.is_service_role()` returns true and the column-protection trigger
  (`trg_issues_protect_columns`) lets the write through — no other role can
  write these columns directly.
- After updating `ai_score`/`priority_score`, also consider recomputing
  `priority_score` from `ai_score`, `engagement_score`, `urgency`, `impact`
  per PROJECT_CONTRACT.md's "CIVIC PRIORITY" formula (severity + urgency +
  community engagement + geographic impact + time persistence). This
  aggregation logic belongs here or in a shared SQL function — coordinate
  with Developer 1 before adding a new SQL function so PROJECT_CONTRACT.md /
  docs/DATABASE.md stay accurate.

Env vars this function will need (set via `supabase secrets set`, never in
frontend `.env`):

```
GEMINI_API_KEY=...
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```
