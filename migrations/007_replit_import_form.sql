create table if not exists replit_import_form_checks (
  user_id text not null,
  data_sha256 text not null,
  clean boolean not null,
  checked_at timestamptz not null default now(),
  primary key (user_id, data_sha256)
);

create table if not exists replit_import_form_results (
  id text primary key,
  user_id text not null,
  created_at timestamptz not null default now(),
  payload jsonb not null
);
