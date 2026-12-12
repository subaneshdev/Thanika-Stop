-- Thanika Stop · core schema (§9.1)
create extension if not exists pgcrypto with schema extensions;

create type public.grievance_status as enum ('received','assigned','in_progress','resolved','closed','rejected');
create type public.urgency_level   as enum ('normal','high','emergency');
create type public.staff_role      as enum ('super_admin','coordinator','volunteer');
create type public.media_kind      as enum ('citizen_photo','citizen_voice','resolution_photo');

-- Areas of Kolathur constituency. The office supplies the verified list;
-- rows with verified = false are a starting list awaiting confirmation.
create table public.areas (
  id serial primary key,
  name_ta text not null,
  name_en text not null,
  ward_no text,
  pincode text,
  lat double precision,
  lng double precision,
  sort int not null default 0,
  verified boolean not null default false,
  active boolean not null default true
);

create table public.categories (
  id serial primary key,
  slug text unique not null,
  name_ta text not null,
  name_en text not null,
  icon text not null,
  sla_hours int not null default 168 check (sla_hours > 0),
  sort int not null default 0,
  active boolean not null default true
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  phone text unique,
  preferred_lang text not null default 'ta' check (preferred_lang in ('ta','en')),
  created_at timestamptz not null default now()
);

create table public.staff (
  user_id uuid primary key references auth.users on delete cascade,
  role public.staff_role not null,
  display_name text not null check (char_length(display_name) between 1 and 80),
  phone text,
  area_ids int[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create sequence public.ticket_seq;

create table public.grievances (
  id uuid primary key default gen_random_uuid(),
  ticket_no text unique not null default (
    'KLT-' || to_char(now() at time zone 'Asia/Kolkata','YYYY') || '-' ||
    lpad(nextval('public.ticket_seq')::text, 6, '0')),
  citizen_id uuid not null references auth.users on delete restrict,
  category_id int not null references public.categories,
  area_id int not null references public.areas,
  street text not null check (char_length(street) between 2 and 160),
  landmark text check (char_length(landmark) <= 160),
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  title text not null check (char_length(title) between 5 and 120),
  description text not null check (char_length(description) between 10 and 2000),
  urgency public.urgency_level not null default 'normal',
  status public.grievance_status not null default 'received',
  assigned_to uuid references auth.users,
  duplicate_of uuid references public.grievances,
  due_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  reopened_count smallint not null default 0,
  rating smallint check (rating between 1 and 5),
  feedback text check (char_length(feedback) <= 1000),
  lang text not null default 'ta' check (lang in ('ta','en')),
  consent_at timestamptz not null,
  anonymised_at timestamptz,
  demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.grievances (status, created_at desc);
create index on public.grievances (area_id, category_id);
create index on public.grievances (citizen_id);
create index on public.grievances (assigned_to);
create index on public.grievances (due_at) where status in ('received','assigned','in_progress');

create table public.grievance_updates (
  id bigserial primary key,
  grievance_id uuid not null references public.grievances on delete cascade,
  status public.grievance_status,
  note_ta text check (char_length(note_ta) <= 2000),
  note_en text check (char_length(note_en) <= 2000),
  is_public boolean not null default true,
  created_by uuid references auth.users,
  created_at timestamptz not null default now()
);
create index on public.grievance_updates (grievance_id, created_at);

create table public.media (
  id bigserial primary key,
  grievance_id uuid not null references public.grievances on delete cascade,
  kind public.media_kind not null,
  path text not null,
  uploaded_by uuid references auth.users,
  created_at timestamptz not null default now()
);
create index on public.media (grievance_id);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('meeting','field_visit','welfare','event')),
  title_ta text not null,
  title_en text,
  body_ta text,
  body_en text,
  cover_path text,
  photo_paths text[] not null default '{}',
  happened_on date not null,
  published boolean not null default false,
  demo boolean not null default false,
  created_by uuid references auth.users,
  created_at timestamptz not null default now()
);
create index on public.activities (published, happened_on desc);

create table public.volunteers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (phone ~ '^\+?[0-9]{10,13}$'),
  area_id int references public.areas,
  skills text[] not null default '{}',
  availability text check (char_length(availability) <= 300),
  status text not null default 'new' check (status in ('new','contacted','active','inactive')),
  created_at timestamptz not null default now()
);

create table public.subscribers (
  phone text primary key check (phone ~ '^\+?[0-9]{10,13}$'),
  lang text not null default 'ta' check (lang in ('ta','en')),
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (phone ~ '^\+?[0-9]{10,13}$'),
  purpose text not null check (char_length(purpose) between 5 and 1000),
  preferred_date date,
  status text not null default 'requested' check (status in ('requested','scheduled','done','declined')),
  created_at timestamptz not null default now()
);

create table public.civic_contacts (
  id serial primary key,
  name_ta text not null,
  name_en text not null,
  phone text not null,
  notes_ta text,
  notes_en text,
  sort int not null default 0,
  active boolean not null default true
);

create table public.site_content (
  key text primary key,
  value_ta text not null,
  value_en text not null,
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.data_requests (
  id uuid primary key default gen_random_uuid(),
  phone text not null check (phone ~ '^\+?[0-9]{10,13}$'),
  request_type text not null check (request_type in ('access','correction','deletion')),
  details text check (char_length(details) <= 2000),
  status text not null default 'open' check (status in ('open','in_progress','done','rejected')),
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigserial primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_log (created_at desc);
