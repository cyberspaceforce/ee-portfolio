import type { MetadataRoute } from 'next';
import { getProjects, getServices } from '@/lib/content';

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects] = await Promise.all([getServices(), getProjects()]);
  const pages = ['', '/services', '/case-studies', '/estimate', '/idea-lab', '/about'];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...services.map((s) => ({ url: `${base}/services/${s.slug}` })),
    ...projects.map((p) => ({ url: `${base}/case-studies/${p.slug}` })),
  ];
}
