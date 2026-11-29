import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase';
import MessageThread from '../components/MessageThread';
import CallInterface from '../components/CallInterface';
import AddClientModal from '../components/AddClientModal';
import { formatPhone, last10, toE164 } from '../lib/phone';

interface ContactInfo {
  client: { id: string; name: string; phone: string } | null;
  bookingId: string | null;
  optedIn: boolean;
}

export default function Conversation() {
  const { phone = '' } = useParams<{ phone: string }>();
  const navigate = useNavigate();
  const number = toE164(decodeURIComponent(phone));
  const [info, setInfo] = useState<ContactInfo | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(async () => {
    const { data: clients } = await supabase.from('clients').select('id, name, phone');
    const client = ((clients ?? []) as { id: string; name: string; phone: string | null }[]).find(
      (c) => c.phone && last10(c.phone) === last10(number)
    );
    if (!client) {
      setInfo({ client: null, bookingId: null, optedIn: false });
      return;
    }
    const { data: bookings } = await supabase
      .from('bookings')
      .select('id, status, sms_opt_in')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false });
    const list = (bookings ?? []) as { id: string; status: string; sms_opt_in: boolean | null }[];
    const active = list.find((b) => !['cancelled', 'completed'].includes(b.status)) ?? list[0];
    setInfo({
      client: { id: client.id, name: client.name, phone: client.phone ?? number },
      bookingId: active?.id ?? null,
      optedIn: list.some((b) => b.sms_opt_in),
    });
  }, [number]);

  useEffect(() => { load(); }, [load]);

  const name = info?.client?.name ?? formatPhone(number);

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f', fontFamily: 'Rajdhani, sans-serif' }}>
      <div className="max-w-2xl mx-auto px-4 pb-10">
        <div className="flex items-center gap-3 py-5">
          <button
            onClick={() => navigate('/dashboard/inbox')}
            className="flex items-center gap-2 text-sm font-semibold rounded-xl px-3 py-2"
            style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Inbox
          </button>
        </div>

        <div className="rounded-2xl p-5 mb-4" style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
              style={{ background: info?.client ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.08)', color: '#fff' }}
            >
              {info?.client ? info.client.name.charAt(0).toUpperCase() : '#'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-lg truncate" style={{ color: '#fff' }}>{name}</p>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {formatPhone(number)}
                {info && !info.client && <span className="ml-2 font-semibold" style={{ color: '#a78bfa' }}>New contact</span>}
              </p>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            {info?.bookingId && (
              <button
                onClick={() => navigate(`/dashboard/booking/${info.bookingId}`)}
                className="flex-1 py-2 rounded-xl text-sm font-semibold"
                style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa' }}
              >
                View Booking
              </button>
            )}
            {info && !info.client && (
              <button
                onClick={() => setShowAdd(true)}
                className="flex-1 py-2 rounded-xl text-sm font-semibold"
                style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa' }}
              >
                Add as Client
              </button>
            )}
          </div>

          <CallInterface
            clientPhone={number}
            clientName={info?.client?.name}
            clientId={info?.client?.id}
            bookingId={info?.bookingId}
          />
        </div>

        <div className="rounded-2xl p-5" style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.08)' }}>
          <MessageThread phone={number} bookingId={info?.bookingId} optedIn={info?.optedIn} tall />
        </div>
      </div>

      {showAdd && (
        <AddClientModal initialPhone={formatPhone(number)} onClose={() => setShowAdd(false)} onSuccess={load} />
      )}
    </div>
  );
}
