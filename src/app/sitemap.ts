import type { MetadataRoute } from 'next';
import { getProjects, getServices } from '@/lib/content';

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

type Entry = MetadataRoute.Sitemap[number];

/** Served at /sitemap.xml. Lists every public page, including each service and case study. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  const page = (path: string, priority: number, changeFrequency: Entry['changeFrequency']): Entry => ({
    url: `${base}${path}`,
    changeFrequency,
    priority,
  });

  return [
    page('', 1, 'weekly'),
    page('/services', 0.9, 'monthly'),
    page('/case-studies', 0.9, 'weekly'),
    page('/estimate', 0.8, 'yearly'),
    page('/contact', 0.8, 'yearly'),
    page('/about', 0.7, 'yearly'),
    ...services.map((s) => page(`/services/${s.slug}`, 0.8, 'monthly')),
    ...projects.map((p) => page(`/case-studies/${p.slug}`, 0.7, 'monthly')),
  ];
}
