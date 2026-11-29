import { BUSINESS_PHONE, BUSINESS_PHONE_VANITY } from '../../lib/phone';
import {
  BriefcaseIcon, CakeIcon, CapIcon, ChatIcon, CrownIcon, HouseIcon, ListIcon, NoteIcon,
  PenIcon, PhoneIcon, PlusIcon, RingsIcon, SparkleIcon, SpeakerIcon, WaveIcon,
} from './icons';

export function SectionHead({ eyebrow, title, accent, sub }: { eyebrow: string; title: string; accent: string; sub?: string }) {
  return (
    <div className="sec-head reveal">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="sec-title">
        {title} <span className="grad">{accent}</span>
      </h2>
      {sub && <p className="sec-sub">{sub}</p>}
    </div>
  );
}

const EVENTS = [
  { icon: CakeIcon, name: 'Birthday Parties', line: 'Music that fits the crowd, from kids to grown-ups.' },
  { icon: CrownIcon, name: 'Quinceañeras', line: 'Grand entrance, the waltz, and a packed floor after.' },
  { icon: SparkleIcon, name: 'Sweet 16s', line: 'The playlist they will be talking about all year.' },
  { icon: NoteIcon, name: 'School Dances', line: 'Homecoming, prom, socials, and spirit nights.' },
  { icon: RingsIcon, name: 'Weddings', line: 'From the first dance to the last song of the night.' },
  { icon: CapIcon, name: 'Graduation Parties', line: 'Celebrate the grad with the hits of their year.' },
  { icon: BriefcaseIcon, name: 'Corporate Events', line: 'Holiday parties, team nights, and celebrations.' },
  { icon: SpeakerIcon, name: 'Block Parties', line: 'Big sound for the whole neighborhood.' },
  { icon: HouseIcon, name: 'House Parties', line: 'Backyard or living room, the club comes to you.' },
];

export function EventsSection() {
  return (
    <section id="events" className="sec">
      <SectionHead eyebrow="Events We Do" title="Every Party," accent="Turned Up" sub="Whatever you're celebrating, DJ KJ builds the night around your crowd." />
      <div className="event-grid">
        {EVENTS.map(({ icon: Icon, name, line }, i) => (
          <div key={name} className="event-card reveal" style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
            <div className="event-icon"><Icon /></div>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#fff', margin: '0 0 0.35rem', letterSpacing: '0.03em' }}>
              {name}
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.58)', fontSize: '0.98rem', lineHeight: 1.5, margin: 0 }}>{line}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { title: 'Request', text: 'Fill out the quick booking form with your date, venue, and the vibe you want.' },
  { title: 'Sign', text: 'Get your quote and e-sign the agreement online. No printing, no scanning.' },
  { title: 'Lock It In', text: 'Send your deposit through CashApp to reserve your date.' },
  { title: 'Party', text: 'DJ KJ shows up, sets up, and keeps the dance floor moving all night.' },
];

export function HowItWorksSection() {
  return (
    <section id="how" className="sec">
      <SectionHead eyebrow="How Booking Works" title="Booked in" accent="4 Easy Steps" sub="From first message to first song, everything happens online." />
      <div className="steps">
        {STEPS.map((s, i) => (
          <div key={s.title} className="step reveal" style={{ transitionDelay: `${i * 90}ms` }}>
            <div className="step-num">0{i + 1}</div>
            <h3 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, fontSize: '1.05rem', color: '#fff', margin: '0 0 0.4rem' }}>{s.title}</h3>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem', lineHeight: 1.55, margin: 0 }}>{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const PERKS = [
  { icon: WaveIcon, title: 'Mixed live', text: 'Every set is mixed live, so the music follows the crowd.' },
  { icon: ListIcon, title: 'Your music, your way', text: 'Must-play and do-not-play lists are built right into booking.' },
  { icon: PenIcon, title: 'Easy from start to finish', text: 'Quote, e-sign, and deposit, all from your phone.' },
];

export function AboutSection() {
  return (
    <section id="about" className="sec">
      <div className="about">
        <div className="about-photo reveal">
          <img src="/photos/dj-kj-booth.jpg" alt="DJ KJ at his booth during an event" />
        </div>
        <div className="reveal">
          <span className="eyebrow">About DJ KJ</span>
          <h2 className="sec-title" style={{ textAlign: 'left' }}>
            Meet <span className="grad">DJ KJ</span>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '1.12rem', lineHeight: 1.7, margin: '0 0 1rem' }}>
            DJ KJ is a Pflugerville-based DJ bringing real club energy to every event, from backyard birthdays to school
            dances and quinceañeras. He reads the room, mixes live, and builds the night around your crowd and your music.
          </p>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.05rem', lineHeight: 1.7, margin: '0 0 1.5rem' }}>
            Tell him your must-play songs and your do-not-play list, and he handles the rest, so you can actually enjoy
            your own party.
          </p>
          <div>
            {PERKS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="perk">
                <div className="event-icon" style={{ width: 40, height: 40, marginBottom: 0, flexShrink: 0 }}><Icon size={20} /></div>
                <div>
                  <p style={{ fontWeight: 700, color: '#fff', fontSize: '1.05rem', margin: 0 }}>{title}</p>
                  <p style={{ color: 'rgba(255,255,255,0.55)', margin: 0, lineHeight: 1.5 }}>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS: { q: string; a: React.ReactNode }[] = [
  {
    q: 'What areas do you serve?',
    a: 'DJ KJ is based in Pflugerville, TX and plays events around the Austin area. Add your venue to the booking form and we will confirm.',
  },
  {
    q: 'How do I lock in my date?',
    a: 'Submit the booking form, sign the agreement we send you, and pay the deposit (typically 50%) through CashApp. Your date is reserved once both are done.',
  },
  {
    q: 'When is the rest of the payment due?',
    a: 'The remaining balance is due on or before your event day, through CashApp.',
  },
  {
    q: 'Can I request songs?',
    a: 'Yes. Add your must-play songs and a do-not-play list on the booking form, and DJ KJ will build the set around them.',
  },
  {
    q: 'What do you need at the venue?',
    a: 'A standard outlet within 50 feet of the setup spot and a safe, level space for the DJ booth. Let us know about any venue rules or load-in times ahead of time.',
  },
  {
    q: 'Does setup time count toward my hours?',
    a: 'No. Setup and teardown happen outside your booked performance time.',
  },
  {
    q: 'What is your cancellation policy?',
    a: (
      <>
        The deposit is non-refundable, and cancellations within 14 days of the event owe the full booking amount. Full details are in our{' '}
        <a href="/terms" style={{ color: '#a78bfa', textDecoration: 'underline' }}>Terms &amp; Conditions</a>.
      </>
    ),
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="sec">
      <SectionHead eyebrow="FAQ" title="Got" accent="Questions?" sub="Here is what most people ask before they book." />
      <div className="faq">
        {FAQS.map((f) => (
          <details key={f.q} className="reveal">
            <summary>
              {f.q}
              <span className="chev"><PlusIcon size={20} /></span>
            </summary>
            <div className="ans">{f.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CtaBand({ onBook }: { onBook: () => void }) {
  return (
    <section className="sec" style={{ paddingTop: '1rem' }}>
      <div className="cta-band reveal">
        <h2 className="sec-title" style={{ marginTop: 0 }}>
          Ready to <span className="grad">Turn It Up?</span>
        </h2>
        <p className="sec-sub" style={{ marginBottom: '1.8rem' }}>Lock in your date in a few minutes, or reach out with questions first.</p>
        <div className="flex flex-col items-center gap-3">
          <button onClick={onBook} className="btn-glow" style={{ padding: '0.95rem 2rem', fontSize: '1.1rem' }}>Book Your Event →</button>
          <div className="flex gap-2">
            <a href={`tel:${BUSINESS_PHONE}`} className="btn-ghost" style={{ padding: '0.8rem 1.4rem', fontSize: '1.05rem' }}>
              <PhoneIcon size={17} /> Call
            </a>
            <a href={`sms:${BUSINESS_PHONE}`} className="btn-ghost" style={{ padding: '0.8rem 1.4rem', fontSize: '1.05rem' }}>
              <ChatIcon size={17} /> Text
            </a>
          </div>
          <p style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, letterSpacing: '0.08em', color: '#fff', margin: 0 }}>{BUSINESS_PHONE_VANITY}</p>
        </div>
      </div>
    </section>
  );
}
