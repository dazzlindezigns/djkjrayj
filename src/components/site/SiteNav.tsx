import { useEffect, useState } from 'react';
import { BUSINESS_PHONE, BUSINESS_PHONE_VANITY } from '../../lib/phone';
import { CloseIcon, MenuIcon, PhoneIcon } from './icons';

const LINKS = [
  { href: '#events', label: 'Events' },
  { href: '#how', label: 'How It Works' },
  { href: '#packages', label: 'Packages' },
  { href: '#about', label: 'About' },
  { href: '#faq', label: 'FAQ' },
];

export default function SiteNav({ onBook }: { onBook: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`site-nav${scrolled || open ? ' scrolled' : ''}`}>
      <div className="site-nav-inner">
        <a href="#top" className="flex items-center gap-2" style={{ textDecoration: 'none' }} onClick={() => setOpen(false)}>
          <img src="/icons/icon-512.png" alt="" style={{ width: 36, height: 36, borderRadius: '50%', boxShadow: '0 0 14px rgba(139,92,246,0.6)' }} />
          <span style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 900, color: '#fff', letterSpacing: '0.08em', fontSize: '1.05rem' }}>DJ KJ</span>
        </a>

        <div className="site-nav-links">
          {LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </div>

        <div className="flex items-center gap-2" style={{ marginLeft: 'auto' }}>
          <a href={`tel:${BUSINESS_PHONE}`} className="btn-ghost" style={{ padding: '0.5rem 0.8rem', fontSize: '0.95rem' }} aria-label={`Call ${BUSINESS_PHONE_VANITY}`}>
            <PhoneIcon size={16} />
            <span className="site-nav-phone-text">{BUSINESS_PHONE_VANITY}</span>
          </a>
          <button onClick={onBook} className="btn-glow" style={{ padding: '0.55rem 1rem', fontSize: '0.95rem' }}>
            Book Now
          </button>
          <button
            className="site-menu-btn btn-ghost"
            style={{ padding: '0.5rem' }}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="site-menu">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <a href={`sms:${BUSINESS_PHONE}`} onClick={() => setOpen(false)} style={{ color: '#c4b5fd' }}>
            Text {BUSINESS_PHONE_VANITY}
          </a>
        </div>
      )}
    </nav>
  );
}
