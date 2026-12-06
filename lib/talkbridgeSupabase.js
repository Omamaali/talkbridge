import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_TALKBRIDGE_SUPABASE_URL;
const publicKey = import.meta.env.VITE_TALKBRIDGE_SUPABASE_ANON_KEY;

export const talkBridgeConfigured = Boolean(url && publicKey);

export const talkBridgeSupabase = talkBridgeConfigured
  ? createClient(url, publicKey, {
      auth: {
        storageKey: 'owj-talkbridge-auth',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;