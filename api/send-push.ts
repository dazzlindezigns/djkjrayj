import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isStaff } from './_auth.js';
import { notifyStaff } from './_push.js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { db: { schema: 'djkj' } }
);

// Staff-only. Server code should import notifyStaff() from ./_push instead of calling this over HTTP.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!(await isStaff(supabase, req))) return res.status(401).json({ error: 'Unauthorized' });

  const { title, body, url } = req.body ?? {};
  if (!title) return res.status(400).json({ error: 'title is required' });

  const result = await notifyStaff(supabase, { title, body, url });
  if (result.error) return res.status(500).json({ error: result.error });
  return res.status(200).json({ success: true, sent: result.sent });
}
