import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.PUBLIC_SUPABASE_URL ||
  process.env.REACT_APP_SUPABASE_URL ||
  process.env.PARCEL_PUBLIC_SUPABASE_URL;

const supabaseAnonKey =
  process.env.PUBLIC_SUPABASE_ANON_KEY ||
  process.env.REACT_APP_SUPABASE_ANON_KEY ||
  process.env.REACT_APP_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  process.env.PARCEL_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Set one URL key (PUBLIC_SUPABASE_URL, REACT_APP_SUPABASE_URL, or PARCEL_PUBLIC_SUPABASE_URL) and one key value (PUBLIC_SUPABASE_ANON_KEY, REACT_APP_SUPABASE_ANON_KEY, REACT_APP_SUPABASE_PUBLISHABLE_DEFAULT_KEY, or PARCEL_PUBLIC_SUPABASE_ANON_KEY).',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ProfileRow = {
  id: string;
  phone_number: string;
  full_name: string | null;
  gender: string | null;
  age_range: string | null;
  region: string | null;
  created_at?: string;
};
