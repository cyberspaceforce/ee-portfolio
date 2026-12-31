import Link from 'next/link';
import { faq as faqItems } from '@/content/faq';
import { site } from '@/content/site';
import type { IconName, Project, Service, Testimonial } from '@/lib/types';
import { DiagramFigure } from './Diagram';
import { Icon } from './Icon';
import { Trace } from './Trace';

/* ------------------------------------------------------------ section frame */
export function CircuitSection({
  id,
  icon,
  kicker,
  title,
  intro,
  link,
  children,
  trace = 0,
  stack = false,
}: {
  id?: string;
  icon: IconName;
  kicker?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  link?: { href: string; label: string };
  children: React.ReactNode;
  trace?: number;
  stack?: boolean;
}) {
  const head = (
    <div className="section-intro">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h2>{title}</h2>
      {intro ? <p>{intro}</p> : null}
      {link ? (
        <Link href={link.href} className="text-btn">
          {link.label} <Icon name="arrow" />
        </Link>
      ) : null}
    </div>
  );
  return (
    <section id={id} className={`circuit-section${stack ? ' circuit-section--stack' : ''}`} data-observe>
      <div className="rail" aria-hidden="true">
        <span>
          <Icon name={icon} />
        </span>
        <i />
      </div>
      {stack ? (
        <div className="section-body">
          {head}
          <div style={{ marginTop: 48 }}>{children}</div>
        </div>
      ) : (
        <>
          {head}
          <div>{children}</div>
        </>
      )}
      <Trace variant={trace} />
    </section>
  );
}

export function PageHead({
  crumbs,
  kicker,
  title,
  lede,
  children,
}: {
  crumbs: { href?: string; label: string }[];
  kicker?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="page-head" data-observe>
      <div>
        <nav className="crumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.label} style={{ display: 'contents' }}>
              {i > 0 ? <span aria-hidden="true">/</span> : null}
              {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        {kicker ? <p className="kicker" style={{ marginTop: 36 }}>{kicker}</p> : null}
        <h1 style={kicker ? undefined : { marginTop: 36 }}>{title}</h1>
      </div>
      <div>
        {lede ? <p className="lede">{lede}</p> : null}
        {children}
      </div>
      <Trace variant={2} />
    </header>
  );
}

/* ------------------------------------------------------------ cards */
export function formatPrice(n: number | null) {
  return n == null ? 'Quoted' : `From $${n.toLocaleString('en-US')}`;
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <Link href={`/services/${s.slug}`} className="sheet service-card">
      <div className="card-top">
        <span className="icon-box">
          <Icon name={s.icon} />
        </span>
      </div>
      <h3>{s.title}</h3>
      <p>{s.summary}</p>
      <div className="card-foot">
        <span className="price">
          <b>{formatPrice(s.startingPrice)}</b>
          <span className="label" style={{ display: 'block', marginTop: 4 }}>{s.turnaround}</span>
        </span>
        <span className="arrow-box">
          <Icon name="arrow" />
        </span>
      </div>
    </Link>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  return (
    <Link href={`/case-studies/${p.slug}`} className="sheet project-card">
      <DiagramFigure diagram={p.diagram} id={`${p.slug}-card`} />
      <div className="project-body">
        <div className="title-row">
          <h3>{p.title}</h3>
          <span className="arrow-box">
            <Icon name="arrow" />
          </span>
        </div>
        <p>{p.summary}</p>
        <dl className="meta">
          <div>
            <dt>Role</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Timeline</dt>
            <dd>{p.duration} · {p.year}</dd>
          </div>
          <div>
            <dt>Industry</dt>
            <dd>{p.industry}</dd>
          </div>
        </dl>
        <div className="chips">
          <span className="chip chip--blue">{p.category}</span>
          {p.tools.slice(0, 3).map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
        <div className="open-bar">
          Read case study
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------ process */
export const PROCESS = [
  {
    n: '01',
    when: 'Day 1',
    title: 'Free intro call',
    body: 'Twenty minutes to understand what you need, what you already have and whether I am the right engineer for it.',
    points: ['No charge, no obligation', 'NDA first if you need one'],
  },
  {
    n: '02',
    when: 'Within 3 days',
    title: 'Scope and fixed quote',
    body: 'A written scope with deliverables, milestones and a fixed price for each phase, so you know the cost before work starts.',
    points: ['Clear assumptions and exclusions', 'Pay per milestone'],
  },
  {
    n: '03',
    when: 'Design phase',
    title: 'Calculations and design',
    body: 'The engineering itself, with short progress notes and a design review at the halfway point so nothing surprises you at the end.',
    points: ['Weekly progress note', 'Mid-point review call'],
  },
  {
    n: '04',
    when: 'Verification',
    title: 'Test and review',
    body: 'Boards are brought up on the bench, panels are checked against a test plan and drawings are checked before they are issued.',
    points: ['Written test results', 'Fixes before handoff'],
  },
  {
    n: '05',
    when: 'Handoff',
    title: 'Delivery and support',
    body: 'Native files, calculations and documentation, plus support through approvals, manufacturing or commissioning.',
    points: ['30 days of support included', 'You own the design'],
  },
];

export function ProcessSteps() {
  return (
    <ol className="steps">
      {PROCESS.map((s) => (
        <li key={s.n} className="step">
          <span className="diamond" aria-hidden="true">
            <span>{s.n}</span>
          </span>
          <div className="step-meta">
            <b>{s.when}</b>
          </div>
          <div>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <ul>
              {s.points.map((pt) => (
                <li key={pt}>
                  <Icon name="check" />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------ testimonials */
export function Testimonials({ items }: { items: { t: Testimonial; project: Project }[] }) {
  return (
    <div className="testimonials">
      {items.map(({ t, project }) => (
        <figure key={project.slug} className="sheet testimonial">
          <blockquote>“{t.quote}”</blockquote>
          <figcaption className="who">
            <b>{t.name}</b>
            <span>
              {t.role}, {t.company} · <Link href={`/case-studies/${project.slug}`}>{project.title}</Link>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ FAQ */
export function Faq() {
  return (
    <div className="faq">
      {faqItems.map((f, i) => (
        <details key={f.q}>
          <summary>
            <b>{String(i + 1).padStart(2, '0')}</b>
            {f.q}
            <i aria-hidden="true">
              <Icon name="plus" />
            </i>
          </summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ call to action */
export function Cta({
  kicker,
  title = (
    <>
      Have a project <em>on the bench?</em>
    </>
  ),
}: {
  kicker?: string;
  title?: React.ReactNode;
}) {
  return (
    <section className="cta" data-observe>
      <div>
        {kicker ? <p className="kicker">{kicker}</p> : null}
        <h2>{title}</h2>
        <p className="lede" style={{ marginTop: 24, maxWidth: 560 }}>
          Tell me what you are building. You get a written scope and a fixed quote, usually within three business days.
        </p>
      </div>
      <div className="cta-side">
        <Link href="/estimate" className="btn btn--blue">
          Request an estimate <Icon name="arrow" />
        </Link>
        <Link href="/idea-lab" className="btn btn--ghost">
          Share an idea first <Icon name="arrow" />
        </Link>
        <div className="cta-contact">
          <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer"><Icon name="calendar" /> Book a 20-minute call</a>
          <a href={`mailto:${site.email}`}><Icon name="mail" /> {site.email}</a>
          <a href={site.phoneHref}><Icon name="phone" /> {site.phone}</a>
        </div>
      </div>
    </section>
  );
}
