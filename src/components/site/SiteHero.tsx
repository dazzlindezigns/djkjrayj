import { BUSINESS_PHONE, BUSINESS_PHONE_VANITY } from '../../lib/phone';
import { PhoneIcon } from './icons';

const BARS = Array.from({ length: 40 }, (_, i) => ({
  delay: `${((i * 137) % 100) / 100}s`,
  duration: `${0.7 + ((i * 53) % 60) / 100}s`,
}));

export default function SiteHero({ onBook }: { onBook: () => void }) {
  return (
    <section className="hero" id="top">
      <div className="hero-photo" aria-hidden />
      <div className="hero-shade" aria-hidden />
      <div className="beam beam-a" aria-hidden />
      <div className="beam beam-b" aria-hidden />
      <div className="beam beam-c" aria-hidden />

      <div style={{ position: 'relative', zIndex: 2, maxWidth: 760, margin: '0 auto' }}>
        <div className="hero-logo">
          <img src="/icons/icon-512.png" alt="DJ KJ logo" />
        </div>

        <span className="eyebrow">Pflugerville's Premier Teen DJ</span>

        <h1 className="hero-title" style={{ marginTop: '1.1rem' }}>DJ KJ</h1>

        <p style={{ fontSize: 'clamp(1.15rem, 3.6vw, 1.5rem)', color: 'rgba(255,255,255,0.92)', fontWeight: 600, margin: '0 0 0.5rem' }}>
          Club energy for your party. Your music, mixed live.
        </p>
        <p style={{ fontSize: 'clamp(0.98rem, 2.6vw, 1.1rem)', color: 'rgba(255,255,255,0.6)', margin: '0 0 2.2rem', letterSpacing: '0.04em' }}>
          Birthdays · Quinceañeras · Sweet 16s · School Dances · Weddings &amp; more
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={onBook} className="btn-glow" style={{ padding: '1rem 2.2rem', fontSize: '1.15rem' }}>
            Book Your Event →
          </button>
          <a href={`tel:${BUSINESS_PHONE}`} className="btn-ghost" style={{ padding: '1rem 1.6rem', fontSize: '1.1rem' }}>
            <PhoneIcon size={18} /> Call or Text {BUSINESS_PHONE_VANITY}
          </a>
        </div>
      </div>

      <div className="eq" aria-hidden>
        {BARS.map((b, i) => (
          <span key={i} style={{ animationDelay: b.delay, animationDuration: b.duration }} />
        ))}
      </div>

      <div
        aria-hidden
        style={{ position: 'absolute', bottom: '6.2rem', left: '50%', opacity: 0.45, animation: 'bounce 2s infinite', zIndex: 2 }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </div>
    </section>
  );
}
