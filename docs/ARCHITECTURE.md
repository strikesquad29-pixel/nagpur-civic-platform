# ARCHITECTURE.md

High-level flow of the three main paths through the system: citizen
reporting, AI analysis, and government action.

## Citizen Path

```
Citizen
  ↓
React (Vite + TypeScript, Tailwind, Lucide icons)
  ↓
Supabase Auth
  ↓
Supabase PostgreSQL
  ↓
Supabase Storage
```

The citizen authenticates via Supabase Auth, submits a report (with
media and a Leaflet/OpenStreetMap-picked location) which is written to
PostgreSQL and Storage through the Supabase JS client, protected end to
end by Row Level Security.

## AI Path

```
Issue
  ↓
Supabase Edge Function (analyze-issue)
  ↓
Gemini
  ↓
Structured JSON
  ↓
PostgreSQL
  ↓
Civic Priority Engine
```

When an issue is created, an Edge Function sends its content to Gemini
and receives structured JSON back (category, severity, urgency, impact,
summary, reasoning). That result is written to the `issues` row in
PostgreSQL. The Civic Priority Engine (also server-side) combines that
AI output with community engagement (likes/comments/pins) and time
persistence into a `priority_score` used to order the official queue.

## Government Path

```
Government user
  ↓
React dashboard
  ↓
Supabase Auth
  ↓
RLS
  ↓
Prioritized issues
  ↓
Official action
  ↓
Resolution
```

Officials authenticate the same way citizens do, but their `profiles.role`
(`official`/`admin`) unlocks additional RLS-gated capabilities: viewing
the full prioritized queue, filtering, verifying, updating status, posting
official responses, and uploading resolution proof — closing the loop
back to the citizen via `notifications`.

## Why this stack, briefly

- **Supabase over a custom backend**: Auth, Postgres, Storage, RLS, and
  Edge Functions cover everything this app needs without standing up and
  operating a separate server — appropriate for a 24-hour, 5-person build.
- **RLS as the authorization layer**: role checks live in the database,
  not scattered across frontend code, so citizen/official/admin
  boundaries hold even if a client is compromised or buggy.
- **Edge Function as the only Gemini caller**: keeps the Gemini API key
  server-side and lets the priority engine run close to the data.
