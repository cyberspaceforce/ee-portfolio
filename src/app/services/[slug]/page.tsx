import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CircuitSection, Cta, formatPrice, PageHead, ProcessSteps, ProjectCard } from '@/components/blocks';
import { Icon } from '@/components/Icon';
import { getProjects, getService, getServices } from '@/lib/content';

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<'/services/[slug]'>): Promise<Metadata> {
  const s = await getService((await params).slug);
  return s ? { title: s.title, description: s.summary } : {};
}

export default async function ServicePage({ params }: PageProps<'/services/[slug]'>) {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) notFound();
  const related = (await getProjects()).filter((p) => p.serviceSlugs.includes(s.slug));

  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { href: '/services', label: 'Services' }, { label: s.title }]}
        kicker="Service"
        title={s.title}
        lede={s.description}
      >
        <div className="chips" style={{ marginTop: 22 }}>
          {s.tools.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
      </PageHead>

      <CircuitSection icon={s.icon} kicker="Deliverables" title="What you receive" intro={s.summary} trace={0}>
        <div className="split-2">
          <div className="sheet">
            <div className="sheet-head">
              <Icon name="file" />
              <strong>Deliverables</strong>
            </div>
            <ul className="rows">
              {s.deliverables.map((d, j) => (
                <li key={d}>
                  <b>{String(j + 1).padStart(2, '0')}</b>
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
            <div className="sheet price-panel">
              <p className="label">Typical starting price</p>
              <p className="big">{formatPrice(s.startingPrice)}</p>
              <dl>
                <div>
                  <dt>Basis</dt>
                  <dd>{s.priceNote}</dd>
                </div>
                <div>
                  <dt>Turnaround</dt>
                  <dd>{s.turnaround}</dd>
                </div>
                <div>
                  <dt>Payment</dt>
                  <dd>Per milestone</dd>
                </div>
              </dl>
              <Link href={`/estimate?service=${s.slug}`} className="btn btn--blue">
                Get a quote for this <Icon name="arrow" />
              </Link>
            </div>
            <div className="sheet">
              <div className="sheet-head">
                <Icon name="check" />
                <strong>Ideal for</strong>
              </div>
              <ul className="rows">
                {s.idealFor.map((d) => (
                  <li key={d}>
                    <Icon name="check" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </CircuitSection>

      {related.length ? (
        <CircuitSection icon="scope" kicker="Case studies" title="Related case studies" intro="Projects where this service did the heavy lifting." trace={1}>
          <div className="project-grid">
            {related.map((p) => (
              <ProjectCard key={p.slug} p={p} />
            ))}
          </div>
        </CircuitSection>
      ) : null}

      <CircuitSection icon="workflow" kicker="Process" title="How it runs" intro="The same five steps for every engagement." trace={2}>
        <ProcessSteps />
      </CircuitSection>

      <Cta />
    </div>
  );
}
