import type { SupabaseClient } from '@supabase/supabase-js';

/** Service-role Supabase client for the djkj schema (schema generics left open, as in _phone.ts). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DbClient = SupabaseClient<any, any, any>;
