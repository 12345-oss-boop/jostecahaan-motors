-- =============================================================================
-- 0001  Vehicle inventory tables
--
-- Reproduces the existing development database exactly, as inspected:
-- column order, types, nullability, defaults, constraints (with their real
-- names) and indexes. Nothing is added that the live database does not have.
--
-- Not present on purpose (they do not exist live): extra CHECK constraints,
-- an updated_at trigger, deferrable unique constraints, table comments.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- vehicles (26 columns, live order)
-- -----------------------------------------------------------------------------
create table public.vehicles (
  id            uuid        not null default gen_random_uuid(),
  slug          text        not null,
  make          text        not null,
  model         text        not null,
  variant       text,
  year          integer     not null,
  price_ksh     bigint      not null,
  mileage_km    integer     not null,
  engine_cc     integer,
  transmission  text        not null,
  fuel_type     text        not null,
  body_type     text        not null,
  drive         text,
  category      text        not null,
  condition     text        not null,
  status        text        not null default 'available',
  colour        text        not null,
  featured      boolean     not null default false,
  description   text        not null,
  features      text[]      not null default '{}',
  is_demo       boolean     not null default true,
  is_published  boolean     not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  published_at  timestamptz,
  sold_at       timestamptz,
  constraint vehicles_pkey primary key (id),
  constraint vehicles_slug_key unique (slug),
  constraint vehicles_engine_cc_check check (engine_cc > 0),
  constraint vehicles_mileage_km_check check (mileage_km >= 0),
  constraint vehicles_price_ksh_check check (price_ksh >= 0)
);

create index vehicles_published_idx on public.vehicles (is_published);
create index vehicles_slug_idx on public.vehicles (slug);

-- -----------------------------------------------------------------------------
-- vehicle_images (10 columns)
-- -----------------------------------------------------------------------------
create table public.vehicle_images (
  id            uuid        not null default gen_random_uuid(),
  vehicle_id    uuid        not null,
  storage_path  text        not null,
  thumb_path    text,
  alt           text        not null,
  view          text,
  position      integer     not null default 0,
  width         integer,
  height        integer,
  created_at    timestamptz not null default now(),
  constraint vehicle_images_pkey primary key (id),
  constraint vehicle_images_storage_path_key unique (storage_path),
  constraint vehicle_images_vehicle_id_position_key unique (vehicle_id, position),
  constraint vehicle_images_vehicle_id_fkey foreign key (vehicle_id)
    references public.vehicles (id) on delete cascade
);

create index vehicle_images_vehicle_idx on public.vehicle_images (vehicle_id);

-- -----------------------------------------------------------------------------
-- admins (2 columns). Rows are added manually, never by migrations.
-- -----------------------------------------------------------------------------
create table public.admins (
  user_id     uuid        not null,
  created_at  timestamptz not null default now(),
  constraint admins_pkey primary key (user_id),
  constraint admins_user_id_fkey foreign key (user_id)
    references auth.users (id) on delete cascade
);
