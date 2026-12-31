-- =====================================================================
-- Electrical engineer portfolio: content + lead capture
-- Run in the Supabase SQL editor, or with `supabase db push`.
-- =====================================================================

-- ------------------------------------------------------------ content
create table if not exists public.services (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  code           text not null,
  title          text not null,
  icon           text not null default 'bolt',
  summary        text not null,
  description    text not null,
  deliverables   text[] not null default '{}',
  ideal_for      text[] not null default '{}',
  tools          text[] not null default '{}',
  starting_price integer,
  price_note     text not null default '',
  turnaround     text not null default '',
  sort_order     integer not null default 0,
  published      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.projects (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  code          text not null,
  title         text not null,
  client        text not null,
  industry      text not null,
  category      text not null check (category in ('Power systems', 'Electronics', 'Renewables', 'Controls & automation')),
  service_slugs text[] not null default '{}',
  year          text not null,
  duration      text not null,
  role          text not null,
  location      text not null,
  summary       text not null,
  challenge     text not null,
  constraints   text[] not null default '{}',
  approach      jsonb not null default '[]',  -- [{ title, body }]
  results       jsonb not null default '[]',  -- [{ value, label }]
  outcome       text not null default '',
  specs         jsonb not null default '[]',  -- [{ label, value }]
  tools         text[] not null default '{}',
  diagram       jsonb not null,               -- { title, caption, nodes[], edges[] } on a 600 x 300 canvas
  gallery       jsonb not null default '[]',  -- [{ src, caption }]
  testimonial   jsonb,                        -- { quote, name, role, company }
  featured      boolean not null default false,
  sort_order    integer not null default 0,
  published     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ------------------------------------------------------------ leads
create table if not exists public.estimate_requests (
  id          uuid primary key default gen_random_uuid(),
  reference   text not null unique,
  status      text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'won', 'lost', 'spam')),
  name        text not null,
  email       text not null,
  phone       text not null default '',
  service     text not null default 'not-sure',
  budget      text not null default 'not-sure',
  description text not null,
  attachments text[] not null default '{}',  -- storage paths in the "submissions" bucket
  notes       text not null default '',      -- private notes for the engineer
  created_at  timestamptz not null default now()
);

create table if not exists public.idea_submissions (
  id          uuid primary key default gen_random_uuid(),
  reference   text not null unique,
  status      text not null default 'new' check (status in ('new', 'reviewing', 'replied', 'converted', 'declined', 'spam')),
  name        text not null,
  email       text not null,
  idea        text not null,
  attachments text[] not null default '{}',
  notes       text not null default '',
  created_at  timestamptz not null default now()
);

create index if not exists estimate_requests_created_idx on public.estimate_requests (created_at desc);
create index if not exists idea_submissions_created_idx on public.idea_submissions (created_at desc);

-- keep updated_at fresh on content edits
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists services_touch on public.services;
create trigger services_touch before update on public.services for each row execute function public.touch_updated_at();
drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

-- ------------------------------------------------------------ row level security
-- Visitors (anon key) may only READ published content. Leads are written by the
-- server with the service-role key, which bypasses RLS, so no public insert policy exists.
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.estimate_requests enable row level security;
alter table public.idea_submissions enable row level security;

drop policy if exists "published services are public" on public.services;
create policy "published services are public" on public.services for select to anon, authenticated using (published);

drop policy if exists "published projects are public" on public.projects;
create policy "published projects are public" on public.projects for select to anon, authenticated using (published);

-- ------------------------------------------------------------ storage
-- Private bucket for attachments. Uploads use short-lived signed upload URLs created by the
-- server, so the bucket needs no public policies.
insert into storage.buckets (id, name, public, file_size_limit)
values ('submissions', 'submissions', false, 10485760)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;
