/**
 * Rollout helper for migration 011 (public access lockdown).
 *
 * The public pages call new database functions. If the site is deployed before the
 * migration has been run in Supabase, those functions don't exist yet, so the pages
 * fall back to the old direct table access. Once the migration is applied, the
 * functions exist and the fallback never runs (and the old access is revoked anyway).
 *
 * TODO: remove the fallbacks after migration 011 is confirmed applied in production.
 */
export function isMissingFunction(err: { code?: string } | null | undefined): boolean {
  // PGRST202 = PostgREST "function not found in schema cache"; 42883 = Postgres undefined_function
  return !!err && (err.code === 'PGRST202' || err.code === '42883');
}
