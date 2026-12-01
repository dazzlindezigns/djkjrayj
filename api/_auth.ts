import type { VercelRequest } from '@vercel/node';
import type { DbClient } from './_db.js';

/** Returns the signed-in user's id from the Bearer token, or null. */
async function userIdFrom(supabase: DbClient, req: VercelRequest): Promise<string | null> {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id;
}

/**
 * True when the request comes from a signed-in staff member (row in djkj.staff).
 * `supabase` must be a service-role client.
 */
export async function isStaff(supabase: DbClient, req: VercelRequest): Promise<boolean> {
  const userId = await userIdFrom(supabase, req);
  if (!userId) return false;
  const { data, error } = await supabase.from('staff').select('user_id').eq('user_id', userId).maybeSingle();
  if (error) return false;
  return !!data;
}

/** @deprecated use isStaff — kept so older imports still compile. */
export const isSignedIn = isStaff;
