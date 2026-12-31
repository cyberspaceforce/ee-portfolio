import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { projects as placeholderProjects } from '@/content/projects';
import { services as placeholderServices } from '@/content/services';
import { publicClient } from '@/lib/supabase';
import type { Project, Service } from '@/lib/types';

/* Rows come from Supabase in snake_case; the app uses camelCase. */
type Row = Record<string, unknown>;

function toService(r: Row): Service {
  return {
    slug: r.slug as string,
    code: r.code as string,
    title: r.title as string,
    icon: r.icon as Service['icon'],
    summary: r.summary as string,
    description: r.description as string,
    deliverables: (r.deliverables as string[]) ?? [],
    idealFor: (r.ideal_for as string[]) ?? [],
    tools: (r.tools as string[]) ?? [],
    startingPrice: (r.starting_price as number | null) ?? null,
    priceNote: (r.price_note as string) ?? '',
    turnaround: (r.turnaround as string) ?? '',
    sortOrder: (r.sort_order as number) ?? 0,
  };
}

function toProject(r: Row): Project {
  return {
    slug: r.slug as string,
    code: r.code as string,
    title: r.title as string,
    client: r.client as string,
    industry: r.industry as string,
    category: r.category as Project['category'],
    serviceSlugs: (r.service_slugs as string[]) ?? [],
    year: r.year as string,
    duration: r.duration as string,
    role: r.role as string,
    location: r.location as string,
    summary: r.summary as string,
    challenge: r.challenge as string,
    constraints: (r.constraints as string[]) ?? [],
    approach: (r.approach as Project['approach']) ?? [],
    results: (r.results as Project['results']) ?? [],
    outcome: (r.outcome as string) ?? '',
    specs: (r.specs as Project['specs']) ?? [],
    tools: (r.tools as string[]) ?? [],
    diagram: r.diagram as Project['diagram'],
    gallery: (r.gallery as Project['gallery']) ?? [],
    testimonial: (r.testimonial as Project['testimonial']) ?? null,
    featured: Boolean(r.featured),
    sortOrder: (r.sort_order as number) ?? 0,
  };
}

export async function getServices(): Promise<Service[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('services');
  const db = publicClient();
  if (!db) return placeholderServices;
  const { data, error } = await db.from('services').select('*').eq('published', true).order('sort_order');
  if (error) {
    console.error('[content] services:', error.message);
    return placeholderServices;
  }
  return data.length ? data.map(toService) : placeholderServices;
}

export async function getProjects(): Promise<Project[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('projects');
  const db = publicClient();
  if (!db) return placeholderProjects;
  const { data, error } = await db.from('projects').select('*').eq('published', true).order('sort_order');
  if (error) {
    console.error('[content] projects:', error.message);
    return placeholderProjects;
  }
  return data.length ? data.map(toProject) : placeholderProjects;
}

export async function getService(slug: string) {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}
