create table if not exists clients (
  id text primary key,
  share_token text unique not null,
  display_name text not null,
  preferred_name text not null default '',
  town text not null default '',
  allergies jsonb not null default '[]'::jsonb,
  conditions jsonb not null default '[]'::jsonb,
  iddsi_food integer not null default 7,
  iddsi_fluid integer not null default 0,
  salt_notes text not null default '',
  preferences text not null default '',
  care_plan_notes text not null default '',
  is_sample boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists recipes (
  id text primary key,
  title text not null,
  category text not null,
  summary text not null default '',
  prep_minutes integer not null default 0,
  cook_minutes integer not null default 0,
  servings integer not null default 1,
  ingredients jsonb not null default '[]'::jsonb,
  method jsonb not null default '[]'::jsonb,
  allergens jsonb not null default '[]'::jsonb,
  diet_tags jsonb not null default '[]'::jsonb,
  condition_tags jsonb not null default '[]'::jsonb,
  iddsi_food integer,
  iddsi_fluid integer,
  image_path text,
  image_credit text not null default '',
  is_seed boolean not null default false,
  is_favourite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists meal_plan_items (
  id text primary key,
  client_id text not null references clients(id) on delete cascade,
  week_start date not null,
  day_of_week integer not null,
  slot text not null,
  recipe_id text not null references recipes(id),
  unique (client_id, week_start, day_of_week, slot)
);

create table if not exists cupboard_items (
  client_id text not null references clients(id) on delete cascade,
  week_start date not null,
  item_key text not null,
  in_cupboard boolean not null default true,
  primary key (client_id, week_start, item_key)
);

create table if not exists family_picks (
  client_id text not null references clients(id) on delete cascade,
  week_start date not null,
  day_of_week integer not null,
  slot text not null,
  recipe_id text not null references recipes(id),
  primary key (client_id, week_start, day_of_week, slot)
);

create table if not exists family_notes (
  id text primary key,
  client_id text not null references clients(id) on delete cascade,
  week_start date not null,
  note text not null,
  created_at timestamptz not null default now()
);

create index if not exists meal_plan_items_client_week_idx
  on meal_plan_items (client_id, week_start);
create index if not exists family_picks_client_week_idx
  on family_picks (client_id, week_start);
create index if not exists family_notes_client_week_idx
  on family_notes (client_id, week_start);
