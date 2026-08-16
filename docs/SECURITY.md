# SECURITY.md

## Authentication

- Supabase Auth handles sign-up/sign-in/session management for all
  users (citizens and officials alike).
- The frontend only ever holds the Supabase **publishable/anon** key,
  which is safe to ship in the client bundle.

## Authorization — Row Level Security (RLS)

- Every table has RLS **enabled**, with no table left open by default.
- Role (`citizen` \| `official` \| `admin`) is read from `profiles.role`
  server-side in policies — never trusted from a client-supplied value.

### Citizen permissions

- Read: public issue data, comments, like/pin counts, official updates
  on any issue.
- Write: create issues (`reporter_id = auth.uid()`), like/unlike,
  pin/unpin, comment — all scoped to their own `user_id`.
- Cannot: change `issues.status`, write `official_updates`, or modify
  another user's rows.

### Official permissions

- Everything a citizen can do, plus:
- Write: update `issues.status`, insert `official_updates`
  (status_change / response / resolution_proof).
- Cannot: manage other users' roles.

### Admin permissions

- Everything an official can do, plus:
- Manage user roles in `profiles`.
- Full analytics access.

## Storage Security

- Media (images/video) is uploaded to Supabase Storage buckets with
  policies mirroring the table RLS: citizens can write to their own
  report's media path; officials can write resolution-proof media;
  read access to already-published issue media is public.
- Bucket layout and exact policies are finalized by Developer 1 during
  implementation and documented here.

## API Key Handling

- **Gemini API key**: Edge Function secret only. Never sent to, or
  readable from, the frontend. Never logged.
- **Supabase service-role key**: Edge Function secret only (used where
  an operation must bypass RLS intentionally, e.g. writing AI results).
  Never used in frontend code.
- **Supabase publishable/anon key + project URL**: safe for the frontend,
  provided via `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`.

## `.env` Handling

- `.env`, `.env.local`, and `.env.*.local` are git-ignored (see
  `.gitignore`) and must never be committed.
- `.env.example` contains placeholder keys only, no real values.
- If a real secret is ever committed by accident: stop, rotate the key
  in the Supabase/Gemini dashboard immediately, then remove it from
  history — don't just delete it in a follow-up commit.
