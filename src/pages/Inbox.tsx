import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '../supabase';
import RecentCalls from '../components/RecentCalls';
import AddClientModal from '../components/AddClientModal';
import { formatPhone, last10, toE164 } from '../lib/phone';

interface MessageRow {
  id: string;
  created_at: string;
  direction: 'inbound' | 'outbound';
  body: string;
  from_number: string;
  to_number: string;
}

interface ClientLite {
  id: string;
  name: string;
  phone: string | null;
}

interface Conversation {
  number: string;
  last: MessageRow;
  count: number;
}

type Tab = 'messages' | 'calls';

export default function Inbox() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'calls' ? 'calls' : 'messages';
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [clients, setClients] = useState<ClientLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [addPhone, setAddPhone] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: msgData }, { data: clientData }] = await Promise.all([
      supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('clients').select('id, name, phone'),
    ]);

    const byNumber = new Map<string, Conversation>();
    for (const m of (msgData as MessageRow[]) ?? []) {
      const number = toE164(m.direction === 'inbound' ? m.from_number : m.to_number);
      const existing = byNumber.get(number);
      if (existing) existing.count += 1;
      else byNumber.set(number, { number, last: m, count: 1 });
    }
    setConversations([...byNumber.values()]);
    setClients((clientData as ClientLite[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const channel = supabase
      .channel('inbox')
      .on('postgres_changes', { event: 'INSERT', schema: 'djkj', table: 'messages' }, () => load())
      .subscribe();
    window.addEventListener('focus', load);
    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener('focus', load);
    };
  }, [load]);

  function clientFor(number: string) {
    const target = last10(number);
    return clients.find((c) => c.phone && last10(c.phone) === target);
  }

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f', fontFamily: 'Rajdhani, sans-serif' }}>
      <div className="max-w-2xl mx-auto px-4 pb-10">
        <div className="flex items-center gap-3 py-5">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm font-semibold rounded-xl px-3 py-2"
            style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Dashboard
          </button>
          <h1 className="text-lg font-bold" style={{ color: '#fff', fontFamily: 'Orbitron, sans-serif' }}>Inbox</h1>
        </div>

        <div className="flex gap-1 p-1 rounded-xl mb-5" style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.06)' }}>
          {(['messages', 'calls'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setParams(t === 'calls' ? { tab: 'calls' } : {})}
              className="flex-1 py-2 rounded-lg text-sm font-semibold capitalize"
              style={{
                background: tab === t ? '#1a1a26' : 'transparent',
                color: tab === t ? '#ffffff' : 'rgba(255,255,255,0.4)',
                border: tab === t ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'calls' ? (
          <RecentCalls bare limit={50} days={90} onAddClient={(phone) => setAddPhone(phone)} />
        ) : loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopColor: '#3b82f6' }} />
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-semibold" style={{ color: 'rgba(255,255,255,0.5)' }}>No texts yet</p>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Texts to and from the business number show up here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {conversations.map((c) => {
              const client = clientFor(c.number);
              const name = client?.name ?? formatPhone(c.number);
              const unanswered = c.last.direction === 'inbound';
              return (
                <button
                  key={c.number}
                  onClick={() => navigate(`/dashboard/inbox/${encodeURIComponent(c.number)}`)}
                  className="rounded-xl p-3 flex items-center gap-3 text-left w-full"
                  style={{
                    background: '#12121a',
                    border: unanswered ? '1px solid rgba(139,92,246,0.4)' : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 font-bold"
                    style={{ background: client ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.08)', color: '#fff' }}
                  >
                    {client ? client.name.charAt(0).toUpperCase() : '#'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold truncate" style={{ color: '#fff' }}>
                        {name}
                        {!client && <span className="ml-2 text-xs font-semibold" style={{ color: '#a78bfa' }}>New contact</span>}
                      </p>
                      <span className="text-xs flex-shrink-0" style={{ color: 'rgba(255,255,255,0.35)' }}>
                        {formatDistanceToNow(new Date(c.last.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm truncate" style={{ color: unanswered ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.45)' }}>
                      {c.last.direction === 'outbound' ? 'You: ' : ''}
                      {c.last.body}
                    </p>
                  </div>
                  {unanswered && <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: '#8b5cf6' }} />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {addPhone !== null && (
        <AddClientModal initialPhone={addPhone} onClose={() => setAddPhone(null)} onSuccess={load} />
      )}
    </div>
  );
}
