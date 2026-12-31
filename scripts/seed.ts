/**
 * Copies the placeholder services and case studies from src/content into Supabase.
 * Usage: npm run seed   (needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local)
 * Re-running is safe: rows are upserted by slug.
 */
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { projects } from '../src/content/projects';
import { services } from '../src/content/services';

config({ path: '.env.local' });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const s = await db.from('services').upsert(
    services.map((x) => ({
      slug: x.slug,
      code: x.code,
      title: x.title,
      icon: x.icon,
      summary: x.summary,
      description: x.description,
      deliverables: x.deliverables,
      ideal_for: x.idealFor,
      tools: x.tools,
      starting_price: x.startingPrice,
      price_note: x.priceNote,
      turnaround: x.turnaround,
      sort_order: x.sortOrder,
    })),
    { onConflict: 'slug' },
  );
  if (s.error) throw s.error;

  const p = await db.from('projects').upsert(
    projects.map((x) => ({
      slug: x.slug,
      code: x.code,
      title: x.title,
      client: x.client,
      industry: x.industry,
      category: x.category,
      service_slugs: x.serviceSlugs,
      year: x.year,
      duration: x.duration,
      role: x.role,
      location: x.location,
      summary: x.summary,
      challenge: x.challenge,
      constraints: x.constraints,
      approach: x.approach,
      results: x.results,
      outcome: x.outcome,
      specs: x.specs,
      tools: x.tools,
      diagram: x.diagram,
      gallery: x.gallery,
      testimonial: x.testimonial,
      featured: x.featured,
      sort_order: x.sortOrder,
    })),
    { onConflict: 'slug' },
  );
  if (p.error) throw p.error;

  console.log(`Seeded ${services.length} services and ${projects.length} projects.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
