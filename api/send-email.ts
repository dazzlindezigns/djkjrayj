import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isStaff } from './_auth.js';
import { sendBookingEmail } from './_email.js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { db: { schema: 'djkj' } }
);

/**
 * Staff can send any booking email.
 * Anonymous callers (the public booking form) may only trigger the one-time
 * "new inquiry" notice to DJ KJ, right after the client submits the form.
 * Server code should import sendBookingEmail() from ./_email instead of calling this over HTTP.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { type, booking_id, attachment_base64 } = (req.body ?? {}) as {
    type?: string;
    booking_id?: string;
    attachment_base64?: string;
  };
  if (!type || !booking_id) return res.status(400).json({ error: 'type and booking_id are required' });

  if (!(await isStaff(supabase, req))) {
    if (type !== 'inquiry_notify' || attachment_base64) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { data: booking } = await supabase.from('bookings').select('status').eq('id', booking_id).maybeSingle();
    if (!booking || booking.status !== 'inquiry_submitted') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { count } = await supabase
      .from('email_log')
      .select('id', { count: 'exact', head: true })
      .eq('booking_id', booking_id)
      .eq('type', 'inquiry_notify');
    if (count) return res.status(200).json({ success: true, skipped: 'already_sent' });
  }

  const result = await sendBookingEmail(supabase, type, booking_id, attachment_base64);
  if (result.error) return res.status(result.status).json({ error: result.error });
  return res.status(200).json({ success: true });
}
