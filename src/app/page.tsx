import Link from 'next/link';
import {
  CircuitSection,
  Cta,
  Faq,
  ProcessSteps,
  ProjectCard,
  ServiceCard,
  Testimonials,
} from '@/components/blocks';
import { HeroArt } from '@/components/HeroArt';
import { Icon } from '@/components/Icon';
import { Trace } from '@/components/Trace';
import { site } from '@/content/site';
import { getProjects, getServices } from '@/lib/content';

export default async function Home() {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const testimonials = projects
    .filter((p) => p.testimonial)
    .slice(0, 4)
    .map((p) => ({ t: p.testimonial!, project: p }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.brand,
    founder: { '@type': 'Person', name: site.name, jobTitle: 'Electrical Engineer' },
    description: site.bio,
    email: site.email,
    telephone: site.phone,
    areaServed: 'US',
    makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.summary } })),
  };

  return (
    <div className="board">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ------------------------------------------------ hero */}
      <section className="hero" data-observe>
        <div className="hero-copy">
          <p className="eyebrow">
            <span>{site.location}</span>
          </p>
          <h1>{site.name}</h1>
          <p className="headline">{site.headline}</p>
          <p className="hero-bio">{site.bio}</p>
          <div className="hero-actions">
            <Link href="/estimate" className="btn">
              Request an estimate <Icon name="arrow" />
            </Link>
            <Link href="/case-studies" className="text-btn">
              See the case studies <Icon name="arrow" />
            </Link>
          </div>
        </div>

        <div className="scope">
          <div className="scope-head">
            <span className="status">
              <i /> {site.availability}
            </span>
          </div>
          <HeroArt />
          <div className="scope-stats">
            {site.stats.map((s) => (
              <span key={s.label}>
                <b>{s.value}</b>
                <small>{s.label}</small>
              </span>
            ))}
          </div>
        </div>
        <Trace variant={0} />
      </section>

      {/* ------------------------------------------------ credentials */}
      <div className="proof" aria-label="Credentials">
        {site.credentialsList.map((c) => (
          <div key={c.label} className="proof-item">
            <Icon name="award" />
            <div>
              <b>{c.label}</b>
              <span>{c.detail}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ------------------------------------------------ services */}
      <CircuitSection
        id="services"
        icon="bolt"
        kicker="Services"
        title={<>What I can design for you</>}
        intro="Six ways to work together, from a single drawing set to a product taken all the way to manufacture. Every engagement starts with a fixed quote."
        link={{ href: '/services', label: 'All services and pricing' }}
        trace={1}
      >
        <div className="service-grid">
          {services.map((s) => (
            <ServiceCard key={s.slug} s={s} />
          ))}
        </div>
      </CircuitSection>

      {/* ------------------------------------------------ projects */}
      <CircuitSection
        id="work"
        icon="scope"
        kicker="Case studies"
        title={<>Selected projects</>}
        intro="Real constraints, the decisions behind the design and the measured result. Each case study shows the full story, not just the photo."
        link={{ href: '/case-studies', label: `All ${projects.length} case studies` }}
        trace={2}
      >
        <div className="project-grid project-grid--featured">
          {featured.map((p) => (
            <ProjectCard key={p.slug} p={p} />
          ))}
        </div>
      </CircuitSection>

      {/* ------------------------------------------------ process */}
      <CircuitSection
        id="process"
        icon="workflow"
        kicker="Process"
        title={<>How a project runs</>}
        intro="A simple, written process so you always know what happens next, what it costs and what you will receive."
        trace={0}
      >
        <ProcessSteps />
      </CircuitSection>

      {/* ------------------------------------------------ testimonials */}
      {testimonials.length ? (
        <CircuitSection
          icon="quote"
          kicker="Testimonials"
          title={<>What clients say</>}
          intro="Feedback from owners, founders and operators after the work was handed over."
          trace={1}
        >
          <Testimonials items={testimonials} />
        </CircuitSection>
      ) : null}

      {/* ------------------------------------------------ idea lab */}
      <CircuitSection
        icon="idea"
        kicker="Idea Lab"
        title={<>Only an idea so far?</>}
        intro="You do not need a spec to start. Describe the problem in plain words and get an honest feasibility check, free."
        trace={2}
      >
        <div className="panel-note">
          <p className="kicker">Free feasibility check</p>
          <p>
            Tell me what you want to build and who it is for. Within two business days I will reply with whether it is feasible,
            a rough budget range and the first step I would take.
          </p>
          <div className="hero-actions" style={{ marginTop: 28 }}>
            <Link href="/idea-lab" className="btn">
              Share your idea <Icon name="arrow" />
            </Link>
          </div>
          <p className="panel-foot">
            <Icon name="shield" />
            <span>
              <b>Confidential.</b> Ideas are never shared or reused.
            </span>
          </p>
        </div>
      </CircuitSection>

      {/* ------------------------------------------------ faq */}
      <CircuitSection icon="help" kicker="FAQ" title={<>Questions, answered</>} intro="The things clients usually ask before the first call." trace={0}>
        <Faq />
      </CircuitSection>

      <Cta />
    </div>
  );
}
