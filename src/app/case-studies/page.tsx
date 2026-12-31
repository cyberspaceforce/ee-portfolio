import type { Metadata } from 'next';
import { CircuitSection, Cta, PageHead, ProjectCard } from '@/components/blocks';
import { ProjectFilter } from '@/components/ProjectFilter';
import { getProjects } from '@/lib/content';
import { PROJECT_CATEGORIES } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Case studies',
  description: 'Electrical engineering case studies: the brief, the constraints, the design decisions and the measured results.',
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  const categories = PROJECT_CATEGORIES.filter((c) => projects.some((p) => p.category === c));
  const industries = new Set(projects.map((p) => p.industry)).size;

  return (
    <div className="board">
      <PageHead
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Case studies' }]}
        title="Case studies"
        lede="Each case study follows the same path: the brief and its constraints, the approach, and what was measured at the end."
      >
        <div className="scope-stats" style={{ marginTop: 26, paddingLeft: 0 }}>
          <span>
            <b>{projects.length}</b>
            <small>Case studies</small>
          </span>
          <span>
            <b>{categories.length}</b>
            <small>Disciplines</small>
          </span>
          <span>
            <b>{industries}</b>
            <small>Industries</small>
          </span>
        </div>
      </PageHead>

      <CircuitSection
        icon="scope"
        title="All projects"
        intro="Filter by discipline. Open any card for the full story, the block diagram, the spec sheet and the client’s own words."
        trace={1}
      >
        <ProjectFilter
          categories={[...categories]}
          items={projects.map((p) => ({
            key: p.slug,
            category: p.category,
            node: <ProjectCard p={p} />,
          }))}
        />
      </CircuitSection>

      <Cta />
    </div>
  );
}
