# Electrical engineer portfolio

A portfolio and lead-generation site for an independent electrical engineer, built with Next.js 16 (App Router, Cache Components) and Supabase.

Visitors can browse services and full case studies, request an estimate (a short one-page form with optional file uploads), or use the **Contact** page to share an idea and get a free feasibility check.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

The site runs straight away on the placeholder content in `src/content/`. Until Supabase is connected, the forms validate and show a "preview mode" note but do not store anything.

## Connect Supabase

1. Create a Supabase project.
2. In the SQL editor, run [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). It creates the tables, the Row Level Security policies and a private `submissions` storage bucket.
3. Copy `.env.example` to `.env.local` and fill in the URL, anon key and service-role key (Project settings → API).
4. Optional: `npm run seed` copies the placeholder services and case studies into the database, so they can be edited there.

| Table               | Holds                                    | Public access            |
| ------------------- | ---------------------------------------- | ------------------------ |
| `services`          | Services, deliverables, starting prices  | Read, published rows only |
| `projects`          | Case studies, diagrams, results, quotes  | Read, published rows only |
| `estimate_requests` | Estimate form submissions                | None (server writes)     |
| `idea_submissions`  | Contact page submissions                 | None (server writes)     |

Form submissions are written by server actions with the service-role key, which never reaches the browser. Attachments are uploaded straight from the browser to the private bucket through short-lived signed upload URLs, so large drawings do not hit the host's request-size limit. Read submissions in the Supabase table editor; attachment paths are in the `attachments` column.

Content is cached for an hour. After editing content in Supabase, it shows up within the hour or on the next deploy.

## Replace the placeholders

Everything personal is placeholder text, marked as such in the files:

- `src/content/site.ts`: name, credentials, contact details, booking link, stats, about page, timeline
- `src/content/services.ts`: services and starting prices
- `src/content/projects.ts`: case studies. These are fictional examples; replace them with real projects. Add photos by setting `gallery[].src`.
- `src/content/faq.ts`: FAQ answers

Each case study has a block diagram defined as data (`diagram.nodes` and `diagram.edges` on a 600 × 300 canvas), drawn by `src/components/Diagram.tsx`.

## Structure

```
src/app/                  routes: /, /services, /services/[slug], /case-studies, /case-studies/[slug],
                          /estimate, /contact, /about, sitemap, robots, 404
src/app/actions.ts        server actions: validation, signed uploads, inserts
src/components/           header, footer, section blocks, diagram, forms
src/content/              placeholder content (fallback when Supabase is empty)
src/lib/content.ts        cached reads from Supabase with placeholder fallback
src/lib/forms.ts          form options and zod schemas shared by client and server
supabase/migrations/      database schema
scripts/seed.ts           copies placeholder content into Supabase
```

## Design

Ivory engineering-grid paper, electric-blue circuit traces, condensed headings (Arial Narrow / Roboto Condensed), Georgia for reading text and monospace annotations. All tokens are at the top of `src/app/globals.css`.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```
