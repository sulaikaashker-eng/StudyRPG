import { createClient } from '@supabase/supabase-js';

// Get URL and ensure it has no trailing slash
const rawUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseUrl = rawUrl.replace(/\/+$/, '');
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Log configuration status for debugging
if (!isSupabaseConfigured) {
  console.warn('Supabase is not configured. Check your .env or .env.local file.');
} else {
  console.log('Supabase configured with URL:', supabaseUrl);
}

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;
