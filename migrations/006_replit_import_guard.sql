create table if not exists replit_import_guard (
  id text primary key,
  real_run_completed_at timestamptz,
  claim_id text,
  claimed_at timestamptz
);

insert into replit_import_guard (id)
values ('replit')
on conflict (id) do nothing;

create table if not exists replit_import_token_failures (
  id bigserial primary key,
  ip text not null,
  created_at timestamptz not null default now()
);

create index if not exists replit_import_token_failures_created_idx
  on replit_import_token_failures (created_at);

create table if not exists replit_import_audit (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  route text not null,
  user_id text,
  user_email text,
  ip text,
  dry_run boolean,
  outcome text not null,
  table_counts jsonb
);
