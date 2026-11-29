import webpush from 'web-push';
import type { DbClient } from './_db.js';

let configured = false;
function configure() {
  if (configured) return;
  webpush.setVapidDetails(
    'mailto:bookings@djkjatx.com',
    process.env.VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
  configured = true;
}

export interface PushMessage {
  title: string;
  body?: string;
  url?: string;
}

/** Sends a push notification to every staff device. `supabase` must be a service-role client. */
export async function notifyStaff(supabase: DbClient, msg: PushMessage): Promise<{ sent: number; error?: string }> {
  configure();
  const { data: subs, error } = await supabase.from('push_subscriptions').select('*');
  if (error) return { sent: 0, error: error.message };
  if (!subs?.length) return { sent: 0 };

  const payload = JSON.stringify({ title: msg.title, body: msg.body ?? '', url: msg.url ?? '/dashboard' });

  const results = await Promise.allSettled(
    subs.map((sub) =>
      webpush
        .sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload)
        .catch(async (err) => {
          // Remove stale subscriptions (410 Gone)
          if (err.statusCode === 410) {
            await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
          }
          throw err;
        })
    )
  );
  return { sent: results.filter((r) => r.status === 'fulfilled').length };
}
