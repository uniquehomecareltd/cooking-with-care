alter table recipes add column if not exists replit_source_id text;
alter table recipes add column if not exists youtube_id text;
alter table recipes add column if not exists nutrition_notes text;
alter table recipes add column if not exists calories_per_serving text;
alter table recipes add column if not exists protein_g text;
alter table recipes add column if not exists carbs_g text;
alter table recipes add column if not exists fat_g text;
create unique index if not exists recipes_replit_source_id_uidx
  on recipes (replit_source_id)
  where replit_source_id is not null;

create table if not exists replit_import_map (
  source_table text not null,
  source_id text not null,
  target_table text not null,
  target_id text not null,
  primary key (source_table, source_id)
);

create table if not exists legacy_replit_clients (
  id text primary key,
  replit_source_id text unique not null,
  name text,
  date_of_birth text,
  care_staff_name text,
  health_conditions text,
  allergies text,
  food_preferences text,
  dietary_requirements text,
  notes text,
  daily_calorie_target text,
  daily_protein_target text,
  created_at timestamptz,
  updated_at timestamptz,
  raw jsonb not null default '{}'::jsonb
);

create table if not exists legacy_replit_user_roles (
  user_id text primary key,
  replit_source_id text unique not null,
  role text,
  is_admin boolean,
  created_at timestamptz,
  updated_at timestamptz,
  raw jsonb not null default '{}'::jsonb
);

create table if not exists video_meta (
  youtube_id text primary key,
  replit_source_id text unique not null,
  channel text,
  title text,
  duration_seconds integer,
  fetched_at timestamptz,
  unavailable boolean not null default false
);

create table if not exists meal_plans (
  id text primary key,
  replit_source_id text unique not null,
  client_id text references clients(id),
  legacy_client_id text references legacy_replit_clients(id),
  week_start_date date,
  title text,
  status text,
  reviewed_by text,
  reviewed_at timestamptz,
  share_token text,
  created_at timestamptz,
  updated_at timestamptz
);

create table if not exists meals (
  id text primary key,
  replit_source_id text unique not null,
  plan_id text references meal_plans(id),
  day_of_week text,
  meal_type text,
  name text,
  description text,
  ingredients jsonb,
  calories text,
  protein text,
  carbohydrates text,
  fat text,
  allergen_flags jsonb,
  notes text,
  created_at timestamptz
);

create table if not exists staff_favorites (
  staff_id text not null,
  recipe_id text not null,
  replit_source_id text unique not null,
  created_at timestamptz,
  primary key (staff_id, recipe_id)
);

create table if not exists client_staff_entries (
  id text primary key,
  replit_source_id text unique not null,
  client_id text references clients(id),
  legacy_client_id text references legacy_replit_clients(id),
  category text,
  message text,
  author_user_id text,
  author_name text,
  created_at timestamptz
);
