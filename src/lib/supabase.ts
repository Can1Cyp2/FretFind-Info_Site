import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, publishableKey as string, {
      auth: {
        flowType: 'pkce',
        // Off so the confirm page can redeem the token itself and report the outcome.
        detectSessionInUrl: false,
        persistSession: true,
        autoRefreshToken: true,
        storageKey: 'fretfind-info-site-auth',
      },
    })
  : null;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'
    );
  }
  return supabase;
}

const GENERIC = 'Something went wrong. Please try again, or contact support if it keeps happening.';

// Some server errors arrive as an object with no usable text, which would otherwise
// reach the user as "{}".
const UNUSABLE = ['', '{}', '[object object]', 'undefined', 'null'];

export function describeError(error: unknown): string {
  const raw = extractMessage(error);

  if (UNUSABLE.includes(raw.toLowerCase())) return GENERIC;

  if (raw === 'Failed to fetch' || raw === 'Load failed') {
    return 'Could not reach the server. Check your connection and try again.';
  }

  if (raw.toLowerCase().includes('error sending')) {
    return 'We could not send that email. Please try again shortly, or contact support if it keeps happening.';
  }

  return raw;
}

function extractMessage(error: unknown): string {
  if (typeof error === 'string') return error.trim();
  if (!error || typeof error !== 'object') return '';

  const record = error as Record<string, unknown>;
  for (const key of ['msg', 'message', 'error_description', 'error']) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}
