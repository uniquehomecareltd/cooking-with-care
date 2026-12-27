alter table clients add column if not exists kitchen_notes text not null default '';
alter table clients add column if not exists hydration_notes text not null default '';
alter table clients add column if not exists eating_mode text not null default '';
alter table clients add column if not exists archived_at timestamptz;

alter table clients alter column is_sample set default false;

delete from clients
where id in (
  'sample-margaret-hale',
  'sample-arthur-bennett',
  'sample-patricia-quinn',
  'sample-james-whitaker',
  'sample-helen-cartwright',
  'sample-dorothy-ellis'
)
or share_token in (
  'samplemargarethale',
  'samplearthurbennett',
  'samplepatriciaquinn',
  'samplejameswhitaker',
  'samplehelencartwright',
  'sampledorothyellis'
)
or (is_sample = true and id like 'sample-%');

create table if not exists nourishment_logs (
  id text primary key,
  client_id text not null references clients(id) on delete cascade,
  logged_on date not null default current_date,
  meal_slot text not null default '',
  texture_notes text not null default '',
  amount_eaten text not null default '',
  drinks_notes text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists hall_of_fame (
  id text primary key,
  recipe_id text references recipes(id) on delete set null,
  title text not null,
  cook_name text not null default '',
  story text not null default '',
  image_path text,
  image_credit text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists nourishment_logs_client_idx
  on nourishment_logs (client_id, logged_on desc);
