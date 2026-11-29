import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isSignedIn } from './_auth.js';
import { findClientByPhone, isUsNumber, toE164 } from './_phone.js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { db: { schema: 'djkj' } }
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!(await isSignedIn(supabase, req))) return res.status(401).json({ error: 'Unauthorized' });

  const { bookingId, to: rawTo, body } = (req.body ?? {}) as { bookingId?: string; to?: string; body?: string };
  if (!rawTo || !body?.trim()) return res.status(400).json({ error: 'to and body are required' });

  const to = toE164(rawTo);
  if (!isUsNumber(to)) return res.status(400).json({ error: 'Enter a valid US phone number' });

  const match = await findClientByPhone(supabase, to);

  let optedIn = match?.smsOptIn ?? false;
  if (bookingId) {
    const { data: booking } = await supabase.from('bookings').select('sms_opt_in').eq('id', bookingId).maybeSingle();
    optedIn = optedIn || !!booking?.sms_opt_in;
  }
  if (!optedIn) {
    const { count } = await supabase
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .eq('from_number', to)
      .eq('direction', 'inbound');
    if (!count) {
      return res.status(403).json({
        error: "This client hasn't opted in to texts. They can opt in on the booking form or text the business number first.",
      });
    }
  }

  const from = process.env.TELNYX_PHONE_NUMBER!;

  const telnyxRes = await fetch('https://api.telnyx.com/v2/messages', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.TELNYX_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to, text: body.trim() }),
  });

  const telnyxData = await telnyxRes.json().catch(() => null);
  if (!telnyxRes.ok) {
    const detail = telnyxData?.errors?.[0]?.detail ?? 'Telnyx error';
    return res.status(502).json({ error: detail });
  }

  await supabase.from('messages').insert({
    booking_id: bookingId || match?.booking?.id || null,
    direction: 'outbound',
    body: body.trim(),
    from_number: from,
    to_number: to,
    telnyx_message_id: telnyxData?.data?.id,
    status: 'sent',
  });

  res.json({ success: true });
}
