import { BUSINESS_PHONE, BUSINESS_PHONE_DISPLAY, BUSINESS_PHONE_VANITY } from '../../lib/phone';
import { ChatIcon, PhoneIcon } from './icons';

const linkStyle: React.CSSProperties = { color: 'rgba(255,255,255,0.55)', textDecoration: 'none', fontWeight: 600 };

export default function SiteFooter() {
  return (
    <footer style={{ borderTop: '1px solid rgba(139,92,246,0.2)', background: 'linear-gradient(180deg, #0a0a0f, #0d0b18)' }}>
      <div
        className="sec"
        style={{ paddingTop: '3.5rem', paddingBottom: '2.5rem', display: 'grid', gap: '2.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))' }}
      >
        <div>
          <div className="flex items-center gap-3 mb-3">
            <img src="/icons/icon-512.png" alt="" style={{ width: 52, height: 52, borderRadius: '50%', boxShadow: '0 0 18px rgba(139,92,246,0.5)' }} />
            <div>
              <p style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 900, color: '#fff', margin: 0, letterSpacing: '0.06em' }}>DJ KJ</p>
              <p style={{ color: 'rgba(255,255,255,0.45)', margin: 0, fontSize: '0.9rem' }}>DJ KJ Sound Lab · Pflugerville, TX</p>
            </div>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, margin: 0 }}>
            Club energy for birthdays, quinceañeras, Sweet 16s, school dances, weddings, and more.
          </p>
        </div>

        <div>
          <p style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.75rem', letterSpacing: '0.2em', color: '#a78bfa', margin: '0 0 0.8rem' }}>CALL OR TEXT</p>
          <a
            href={`tel:${BUSINESS_PHONE}`}
            style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 800, fontSize: '1.35rem', color: '#fff', textDecoration: 'none', display: 'block', textShadow: '0 0 16px rgba(139,92,246,0.6)' }}
          >
            {BUSINESS_PHONE_VANITY}
          </a>
          <p style={{ color: 'rgba(255,255,255,0.45)', margin: '0.2rem 0 1rem' }}>{BUSINESS_PHONE_DISPLAY}</p>
          <div className="flex gap-2">
            <a href={`tel:${BUSINESS_PHONE}`} className="btn-ghost" style={{ padding: '0.55rem 1rem', fontSize: '0.95rem' }}>
              <PhoneIcon size={15} /> Call
            </a>
            <a href={`sms:${BUSINESS_PHONE}`} className="btn-ghost" style={{ padding: '0.55rem 1rem', fontSize: '0.95rem' }}>
              <ChatIcon size={15} /> Text
            </a>
          </div>
        </div>

        <div>
          <p style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.75rem', letterSpacing: '0.2em', color: '#a78bfa', margin: '0 0 0.8rem' }}>EXPLORE</p>
          <div style={{ display: 'grid', gap: '0.55rem' }}>
            <a href="#events" style={linkStyle}>Events</a>
            <a href="#packages" style={linkStyle}>Packages</a>
            <a href="#about" style={linkStyle}>About DJ KJ</a>
            <a href="#faq" style={linkStyle}>FAQ</a>
            <a href="#book" style={linkStyle}>Book Now</a>
          </div>
          <p style={{ color: '#00c805', fontWeight: 700, margin: '1.2rem 0 0' }}>CashApp: $Kjwasington37</p>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '1.25rem 1rem 1.75rem', fontSize: '0.82rem' }}
      >
        <span style={{ color: 'rgba(255,255,255,0.35)' }}>© 2026 DJ KJ Sound Lab. All rights reserved.</span>
        <a href="/privacy" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>Privacy Policy</a>
        <a href="/terms" style={{ color: 'rgba(255,255,255,0.4)', textDecoration: 'none' }}>Terms &amp; Conditions</a>
        <a href="/login" style={{ color: 'rgba(255,255,255,0.22)', textDecoration: 'none' }}>Admin</a>
      </div>
    </footer>
  );
}
