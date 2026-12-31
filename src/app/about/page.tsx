import type { Metadata } from 'next';
import { CircuitSection, Cta, PageHead } from '@/components/blocks';
import { Icon } from '@/components/Icon';
import { site } from '@/content/site';

export const metadata: Metadata = {
  title: 'About',
  description: `${site.name}: background, credentials and how I work.`,
};

export default function AboutPage() {
  const a = site.about;
  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { label: 'About' }]}
        title={site.name}
        lede={site.bio}
      />

      <CircuitSection icon="bolt" kicker="Background" title="From the meter to the microcontroller" trace={0}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 18 }}>
          <div className="panel-note">
            <p className="kicker">In short</p>
            <p>{a.intro}</p>
            <p className="panel-foot">
              <Icon name="pin" /> {site.location}
            </p>
          </div>
          <figure className="sheet" style={{ maxWidth: 360 }}>
            <div className="photo-slot portrait">
              <Icon name="image" />
            </div>
            <figcaption className="label" style={{ padding: '12px 14px' }}>Portrait (photo placeholder)</figcaption>
          </figure>
        </div>
      </CircuitSection>

      <CircuitSection icon="check" kicker="Principles" title="How I work" intro="Four rules every project follows, whatever its size." trace={1}>
        <div className="principles">
          {a.principles.map((p, i) => (
            <div key={p.title} className="sheet principle">
              <b>{String(i + 1).padStart(2, '0')}</b>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </div>
          ))}
        </div>
      </CircuitSection>

      <CircuitSection icon="workflow" kicker="Career" title="Experience" trace={2}>
        <ol className="steps">
          {a.timeline.map((t, i) => (
            <li key={t.years} className="step">
              <span className="diamond" aria-hidden="true">
                <span>{String(i + 1).padStart(2, '0')}</span>
              </span>
              <div className="step-meta">
                <b>{t.years}</b>
                <span className="label">{t.org}</span>
              </div>
              <div>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </CircuitSection>

      <CircuitSection icon="award" kicker="Qualifications" title="Credentials" trace={0}>
        <div className="split-2">
          <div className="sheet">
            <div className="sheet-head">
              <Icon name="award" />
              <strong>Certifications</strong>
            </div>
            <ul className="rows">
              {site.credentialsList.map((c, i) => (
                <li key={c.label}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  <span>
                    {c.label} <span className="label" style={{ marginLeft: 8 }}>{c.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
            <div className="sheet">
              <div className="sheet-head">
                <Icon name="file" />
                <strong>Education</strong>
              </div>
              <ul className="rows">
                <li>
                  <b>{a.education.years}</b>
                  {a.education.degree}, {a.education.school}
                </li>
              </ul>
            </div>
            <div className="sheet" style={{ padding: 20 }}>
              <p className="kicker">Industries served</p>
              <div className="chips" style={{ marginTop: 14 }}>
                {site.industries.map((i) => (
                  <span key={i} className="chip">{i}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CircuitSection>

      <Cta />
    </div>
  );
}
