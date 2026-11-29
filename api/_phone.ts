import type { SupabaseClient } from '@supabase/supabase-js';

export function last10(n: string) {
  return n.replace(/\D/g, '').slice(-10);
}

export function toE164(n: string) {
  const d = n.replace(/\D/g, '');
  return d.length === 10 ? `+1${d}` : `+${d}`;
}

export function isUsNumber(e164: string) {
  return /^\+1[2-9]\d{9}$/.test(e164);
}

export interface ClientMatch {
  client: { id: string; name: string };
  booking: { id: string; status: string; event_type: string | null; event_date: string | null } | null;
  smsOptIn: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function findClientByPhone(supabase: SupabaseClient<any, any, any>, number: string): Promise<ClientMatch | null> {
  const target = last10(number);
  if (target.length !== 10) return null;

  const { data: clients } = await supabase.from('clients').select('id, name, phone');
  const client = (clients ?? []).find((c: { phone: string | null }) => c.phone && last10(c.phone) === target) as
    | { id: string; name: string }
    | undefined;
  if (!client) return null;

  const { data: bookings } = await supabase
    .from('bookings')
    .select('id, status, event_type, event_date, sms_opt_in')
    .eq('client_id', client.id)
    .order('created_at', { ascending: false });
  const list = (bookings ?? []) as (NonNullable<ClientMatch['booking']> & { sms_opt_in: boolean | null })[];
  const active = list.find((b) => !['cancelled', 'completed'].includes(b.status)) ?? list[0] ?? null;

  return {
    client,
    booking: active ? { id: active.id, status: active.status, event_type: active.event_type, event_date: active.event_date } : null,
    smsOptIn: list.some((b) => b.sms_opt_in),
  };
}
