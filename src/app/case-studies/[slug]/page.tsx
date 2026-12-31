import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CircuitSection, Cta, PageHead } from '@/components/blocks';
import { DiagramExplorer } from '@/components/DiagramExplorer';
import { Icon } from '@/components/Icon';
import { getProject, getProjects, getServices } from '@/lib/content';

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/case-studies/[slug]'>): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return p ? { title: `${p.title} · Case study`, description: p.summary } : {};
}

export default async function CaseStudyPage({ params }: PageProps<'/case-studies/[slug]'>) {
  const { slug } = await params;
  const [p, all, services] = await Promise.all([getProject(slug), getProjects(), getServices()]);
  if (!p) notFound();

  const i = all.findIndex((x) => x.slug === p.slug);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const usedServices = services.filter((s) => p.serviceSlugs.includes(s.slug));

  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { href: '/case-studies', label: 'Case studies' }, { label: p.title }]}
        kicker={p.category}
        title={p.title}
        lede={p.summary}
      >
        <div className="chips" style={{ marginTop: 22 }}>
          {p.tools.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
      </PageHead>

      {/* overview */}
      <section style={{ padding: '64px 0 0' }}>
        <dl className="case-meta">
          <div><dt>Client</dt><dd>{p.client}</dd></div>
          <div><dt>Industry</dt><dd>{p.industry}</dd></div>
          <div><dt>My role</dt><dd>{p.role}</dd></div>
          <div><dt>Duration</dt><dd>{p.duration}</dd></div>
          <div><dt>Year</dt><dd>{p.year}</dd></div>
          <div><dt>Location</dt><dd>{p.location}</dd></div>
        </dl>
        <div className="metrics" style={{ marginTop: 40 }}>
          {p.results.map((m) => (
            <div key={m.label} className="metric">
              <b>{m.value}</b>
              <span>{m.label}</span>
            </div>
          ))}
        </div>
        <div className="big-figure" style={{ marginTop: 40, marginBottom: 100 }}>
          <DiagramExplorer diagram={p.diagram} id={`${p.slug}-main`} />
        </div>
      </section>

      <CircuitSection icon="clipboard" kicker="The brief" title="The challenge" intro="What the client needed, and what made it hard." trace={0}>
        <div className="prose">
          <p style={{ fontSize: '1.25rem', color: 'var(--ink)' }}>{p.challenge}</p>
        </div>
        <ul className="constraint-list">
          {p.constraints.map((c, j) => (
            <li key={c}>
              <b>{String(j + 1).padStart(2, '0')}</b>
              {c}
            </li>
          ))}
        </ul>
      </CircuitSection>

      <CircuitSection icon="gear" kicker="Approach" title="How it was solved" intro="The decisions that shaped the design, in the order they were made." trace={1}>
        <ol className="steps">
          {p.approach.map((s, j) => (
            <li key={s.title} className="step" style={{ gridTemplateColumns: '38px minmax(0, 1fr)' }}>
              <span className="diamond" aria-hidden="true">
                <span>{String(j + 1).padStart(2, '0')}</span>
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </CircuitSection>

      <CircuitSection icon="check" kicker="Result" title="What changed" intro={p.outcome} trace={2}>
        <div className="split-2">
          <div className="sheet">
            <div className="sheet-head">
              <Icon name="chip" />
              <strong>Spec sheet</strong>
            </div>
            <table className="spec-table">
              <tbody>
                {p.specs.map((s) => (
                  <tr key={s.label}>
                    <th scope="row">{s.label}</th>
                    <td>{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {p.testimonial ? (
            <figure className="panel-note" style={{ margin: 0 }}>
              <p className="kicker">Client note</p>
              <blockquote>“{p.testimonial.quote}”</blockquote>
              <figcaption className="panel-foot">
                <Icon name="quote" />
                <span>
                  <b>{p.testimonial.name}</b> · {p.testimonial.role}, {p.testimonial.company}
                </span>
              </figcaption>
            </figure>
          ) : (
            <div className="sheet">
              <div className="sheet-head">
                <Icon name="bolt" />
                <strong>Services used</strong>
              </div>
              <ul className="rows">
                {usedServices.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`}>{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </CircuitSection>

      {p.gallery.length ? (
        <CircuitSection icon="image" kicker="Evidence" title="From the site and the bench" intro="Photos, measurements and screenshots from the project." trace={0} stack>
          <div className="gallery">
            {p.gallery.map((g) => (
              <figure key={g.caption}>
                <div className="photo-slot">
                  {g.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={g.src} alt={g.caption} loading="lazy" />
                  ) : (
                    <Icon name="image" />
                  )}
                </div>
                <figcaption>{g.caption}</figcaption>
              </figure>
            ))}
          </div>
        </CircuitSection>
      ) : null}

      {p.testimonial && usedServices.length ? (
        <CircuitSection icon="bolt" kicker="Services used" title="Work like this" intro="The services behind this project." trace={1}>
          <div className="sheet">
            <ul className="rows">
              {usedServices.map((s) => (
                <li key={s.slug} style={{ justifyContent: 'space-between' }}>
                  <Link href={`/services/${s.slug}`}>{s.title}</Link>
                  <span className="label">{s.turnaround}</span>
                </li>
              ))}
            </ul>
          </div>
        </CircuitSection>
      ) : null}

      <nav className="case-nav" aria-label="More case studies">
        <Link href={`/case-studies/${prev.slug}`}>
          <span className="label"><Icon name="arrow-left" /> Previous</span>
          <strong>{prev.title}</strong>
        </Link>
        <Link href={`/case-studies/${next.slug}`}>
          <span className="label">Next <Icon name="arrow" /></span>
          <strong>{next.title}</strong>
        </Link>
      </nav>

      <Cta kicker="Similar project?" title={<>Need something <em>like this?</em></>} />
    </div>
  );
}
