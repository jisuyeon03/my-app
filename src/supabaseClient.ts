import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://yjwyyysigzbvedwlzgll.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_DNmk--vMPT_RN5-icAW5Pg_USOZe8Rn';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
