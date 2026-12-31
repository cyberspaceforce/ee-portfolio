import type { Metadata } from 'next';
import { PageHead } from '@/components/blocks';
import { Icon } from '@/components/Icon';
import { IdeaForm } from '@/components/IdeaForm';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'Contact: share an idea or a question',
  description: 'Have an idea for an electrical product or system but no spec? Describe it and get an honest, free feasibility check within two business days.',
};

const HOW = [
  { n: '01', title: 'Describe it', body: 'Plain words are enough: the problem, who has it and what you imagine. Sketches and photos help but are optional.' },
  { n: '02', title: 'I study it', body: 'I check the physics, the parts that exist, the standards it must meet and where the cost and risk sit.' },
  { n: '03', title: 'You get a straight answer', body: 'Feasible or not, a rough budget range, the biggest risk and the first step I would take. Free, with no obligation.' },
];

export default function ContactPage() {
  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Contact' }]}
        title="Got an idea? Let’s test it."
        lede="You do not need a specification, a drawing or a budget to start. Share the idea and get an honest engineer’s view on whether it can be built, and what it would take."
      />

      <section style={{ padding: '64px 0 40px' }}>
        <div className="idea-steps">
          {HOW.map((h) => (
            <div key={h.n} className="sheet idea-step">
              <span className="n">{h.n}</span>
              <h3>{h.title}</h3>
              <p>{h.body}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="form-layout" style={{ paddingTop: 30 }}>
        <div className="sheet form-card">
          <IdeaForm />
        </div>

        <aside className="aside" aria-label="Promises">
          <div className="sheet">
            <p className="kicker">My promise</p>
            <h3 style={{ marginTop: 12 }}>Your idea stays yours</h3>
            <ul className="promise-list">
              <li><Icon name="check" /> Never shared, reused or built for anyone else.</li>
              <li><Icon name="check" /> Mutual NDA on request, before any details.</li>
              <li><Icon name="check" /> An honest “no” if it will not work, and why.</li>
              <li><Icon name="check" /> No charge for the feasibility note.</li>
            </ul>
          </div>
          <div className="sheet">
            <p className="kicker">Good fits</p>
            <div className="chips" style={{ marginTop: 14 }}>
              {['Connected sensors', 'Battery products', 'Motor control', 'Solar & storage', 'Machine upgrades', 'Test fixtures', 'Smart building', 'EV charging'].map((c) => (
                <span key={c} className="chip">{c}</span>
              ))}
            </div>
          </div>
          <div className="sheet">
            <p className="kicker">Rather talk it through?</p>
            <div className="contact-lines">
              <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer"><Icon name="calendar" /> Book a 20-minute call</a>
              <a href={`mailto:${site.email}`}><Icon name="mail" /> {site.email}</a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
