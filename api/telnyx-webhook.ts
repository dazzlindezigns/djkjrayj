import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findClientByPhone, toE164 } from './_phone.js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { db: { schema: 'djkj' } }
);

const STOP_WORDS = new Set(['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT']);
const START_WORDS = new Set(['START', 'UNSTOP']);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { data } = req.body ?? {};
  if (!data) return res.status(400).end();

  if (data.event_type === 'message.received') {
    const payload = data.payload;
    const rawFrom: string = payload?.from?.phone_number ?? '';
    const toNumber: string = payload?.to?.[0]?.phone_number ?? '';
    const body: string = payload?.text ?? '';

    if (!rawFrom || !body) return res.status(200).json({ received: true });

    const fromNumber = toE164(rawFrom);
    const match = await findClientByPhone(supabase, fromNumber);

    if (match) {
      const keyword = body.trim().toUpperCase();
      if (STOP_WORDS.has(keyword)) {
        await supabase.from('bookings').update({ sms_opt_in: false }).eq('client_id', match.client.id);
      } else if (START_WORDS.has(keyword)) {
        await supabase
          .from('bookings')
          .update({ sms_opt_in: true, sms_opt_in_at: new Date().toISOString() })
          .eq('client_id', match.client.id);
      }
    }

    await supabase.from('messages').insert({
      booking_id: match?.booking?.id ?? null,
      direction: 'inbound',
      body,
      from_number: fromNumber,
      to_number: toNumber,
      telnyx_message_id: payload?.id,
      status: 'received',
    });

    const host = (req.headers['x-forwarded-host'] as string) ?? req.headers.host;
    await fetch(`https://${host}/api/send-push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: match ? `💬 ${match.client.name}` : '💬 New text · New contact',
        body: body.substring(0, 120),
        url: `/dashboard/inbox/${encodeURIComponent(fromNumber)}`,
      }),
    }).catch(() => {});
  }

  res.status(200).json({ received: true });
}
