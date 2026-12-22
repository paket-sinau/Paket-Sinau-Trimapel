import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

export const PRIVATE_STORAGE_BUCKET = 'paket-sinau-materi';

export interface SupabaseBrowserConfig {
  url: string;
  anonKey: string;
  configured: boolean;
  missingVars: string[];
}

export function getSupabaseBrowserConfig(): SupabaseBrowserConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const url = (env.VITE_SUPABASE_URL ?? '').trim();
  const anonKey = (env.VITE_SUPABASE_ANON_KEY ?? '').trim();
  const missingVars: string[] = [];
  if (!url) missingVars.push('VITE_SUPABASE_URL');
  if (!anonKey) missingVars.push('VITE_SUPABASE_ANON_KEY');

  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
    missingVars,
  };
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const { url, anonKey, configured } = getSupabaseBrowserConfig();
  if (!configured) {
    return null;
  }
  if (!browserClient) {
    browserClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return browserClient;
}

export function requireSupabaseBrowserClient(): SupabaseClient {
  const client = getSupabaseBrowserClient();
  if (!client) {
    throw new Error(
      'Konfigurasi Supabase belum lengkap. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sudah diisi.'
    );
  }
  return client;
}

/**
 * Creates a non-persisting secondary Supabase client strictly for creating
 * managed Auth users (by Admin/Guru) without overwriting the caller's active session.
 */
export function createEphemeralSupabaseClient(): SupabaseClient {
  const { url, anonKey, configured } = getSupabaseBrowserConfig();
  if (!configured) {
    throw new Error(
      'Konfigurasi Supabase belum lengkap. Pastikan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY sudah diisi.'
    );
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: `ps-ephemeral-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    },
  });
}
