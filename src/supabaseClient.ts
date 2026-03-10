import { createClient } from '@supabase/supabase-js';

// Support both our standard naming and the Netlify integration naming
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_DATABASE_URL || import.meta.env.SUPABASE_DATABASE_URL || import.meta.env.SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || import.meta.env.SUPABASE_KEY;

console.log('Supabase URL exists:', !!supabaseUrl, 'Value:', supabaseUrl ? 'Set' : 'Not Set');
console.log('Supabase Key exists:', !!supabaseAnonKey, 'Value:', supabaseAnonKey ? 'Set' : 'Not Set');

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('CRITICAL: Missing Supabase environment variables! The app will not connect to the database.');
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);
