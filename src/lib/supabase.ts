import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/**
 * Public (anon / publishable) client only. It can insert into `feedback` and read
 * `public_feedback`; row level security blocks everything else.
 * Null when the env vars are missing, so the page can say so instead of crashing.
 */
export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey, { auth: { persistSession: false } }) : null

export const CONFIG_ERROR =
  'The app is not connected to its database yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env and restart.'
