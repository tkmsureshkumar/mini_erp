// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gsafyjbpucgbhtvvbfue.supabase.co';
const supabaseAnonKey = 'sb_publishable_Ixq1xmRqsLVavcvL-wpguQ_v3JSxlhS';
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase env vars: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required in .env');
}

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;