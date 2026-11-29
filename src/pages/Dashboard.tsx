import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import type { Booking, BookingStatus } from '../types';
import BookingCard from '../components/BookingCard';
import AddClientModal from '../components/AddClientModal';
import RecentCalls from '../components/RecentCalls';

interface StatCardProps {
  label: string;
  value: number;
  color: string;
}

function StatCard({ label, value, color }: StatCardProps) {
  return (
    <div
      className="flex-1 rounded-xl p-4"
      style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      <div className="text-2xl font-bold mb-1" style={{ color, fontFamily: 'Orbitron, sans-serif' }}>
        {value}
      </div>
      <div className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.45)' }}>
        {label}
      </div>
    </div>
  );
}

const AWAITING_STATUSES: BookingStatus[] = ['inquiry_sent', 'inquiry_submitted'];
const SIGNATURE_STATUSES: BookingStatus[] = ['confirmed', 'agreement_sent'];
const DEPOSIT_STATUSES: BookingStatus[] = ['signed'];

export default function Dashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addPhone, setAddPhone] = useState('');
  const [filter, setFilter] = useState<'active' | 'completed' | 'cancelled' | 'all'>('active');

  useEffect(() => {
    registerPush();
  }, []);

  async function registerPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      if (existing) return; // already subscribed
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          'BNiZUK3vExOfwHM68sses_j9_yAk5VqMzoXOwQin8lrtEDRDnSXE-F4Pud7RU6Bw-XRqo-7Kus6jDbGNaSEOos4'
        ) as BufferSource,
      });
      const { data: { session } } = await supabase.auth.getSession();
      await fetch('/api/push-subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token ?? ''}`,
        },
        body: JSON.stringify(sub.toJSON()),
      });
    } catch (_err) {
      // non-fatal — push is best-effort
    }
  }

  const loadBookings = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('bookings')
      .select('*, clients(*)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading bookings:', error);
    } else {
      setBookings((data as Booking[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  }

  const totalCount = bookings.length;
  const awaitingCount = bookings.filter((b) => AWAITING_STATUSES.includes(b.status)).length;
  const signatureCount = bookings.filter((b) => SIGNATURE_STATUSES.includes(b.status)).length;
  const depositCount = bookings.filter((b) => DEPOSIT_STATUSES.includes(b.status)).length;

  const filteredBookings = bookings.filter((b) => {
    if (filter === 'active') return !['completed', 'cancelled'].includes(b.status);
    if (filter === 'completed') return b.status === 'completed';
    if (filter === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  return (
    <div
      className="min-h-screen"
      style={{ background: '#0a0a0f', fontFamily: 'Rajdhani, sans-serif' }}
    >
      {/* Background glow */}
      <div
        className="fixed pointer-events-none"
        style={{
          top: '-10%',
          right: '-10%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      <div className="max-w-2xl mx-auto px-4 pb-8">
        {/* Header */}
        <div className="flex items-center justify-between py-5">
          <div className="flex items-center gap-3">
            <img
              src="/icons/icon-512.png"
              alt="DJ KJ"
              style={{ width: '52px', height: '52px', objectFit: 'contain' }}
            />
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Booking Manager
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/dashboard/packages')}
              className="px-3 py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}
              title="Manage Packages"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm"
              style={{
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                color: '#fff',
              }}
            >
              <span className="text-lg leading-none">+</span>
              <span className="hidden sm:inline">Add Client</span>
            </button>
            <button
              onClick={handleSignOut}
              className="px-3 py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}
              title="Sign out"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-6 overflow-x-auto pb-1">
          <StatCard label="Total" value={totalCount} color="#ffffff" />
          <StatCard label="Awaiting" value={awaitingCount} color="#8b5cf6" />
          <StatCard label="Pending Sig" value={signatureCount} color="#60a5fa" />
          <StatCard label="Deposit Due" value={depositCount} color="#a78bfa" />
        </div>

        {/* Quick links */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => navigate('/dashboard/inbox')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold"
            style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            Inbox · Calls &amp; Texts
          </button>
          <button
            onClick={() => navigate('/dashboard/packages')}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold"
            style={{ background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)', color: '#a78bfa' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Manage Packages
          </button>
        </div>

        <RecentCalls key={bookings.length} onAddClient={(phone) => { setAddPhone(phone); setShowAddModal(true); }} />

        {/* Filter tabs */}
        <div
          className="flex gap-1 p-1 rounded-xl mb-5"
          style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          {(['active', 'completed', 'cancelled', 'all'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all"
              style={{
                background: filter === f ? '#1a1a26' : 'transparent',
                color: filter === f ? '#ffffff' : 'rgba(255,255,255,0.4)',
                border: filter === f ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Bookings list */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div
              className="w-8 h-8 rounded-full border-2 animate-spin"
              style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopColor: '#3b82f6' }}
            />
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">🎧</div>
            <p className="font-semibold text-base" style={{ color: 'rgba(255,255,255,0.5)' }}>
              {filter === 'all' ? 'No bookings yet' : `No ${filter} bookings`}
            </p>
            {filter === 'all' && (
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.25)' }}>
                Add a client to get started
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredBookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>

      {showAddModal && (
        <AddClientModal
          initialPhone={addPhone}
          onClose={() => { setShowAddModal(false); setAddPhone(''); }}
          onSuccess={() => {
            loadBookings();
          }}
        />
      )}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}
