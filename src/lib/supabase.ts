// src/lib/supabase.ts
//
// Single shared Supabase client for the whole frontend. Always import this
// instance — never call createClient() again elsewhere in the app.
//
// Uses only the public anon key (RLS-protected). The service_role key must
// NEVER appear in this file or anywhere under src/ — it belongs only in
// Supabase Edge Function secrets (see supabase/functions/*/README.md).

import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill them in.'
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
