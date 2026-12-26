alter table clients add column if not exists axiscare_id text;
alter table clients add column if not exists allergies_verified boolean not null default false;

alter table clients alter column iddsi_food drop not null;
alter table clients alter column iddsi_fluid drop not null;
alter table clients alter column iddsi_food drop default;
alter table clients alter column iddsi_fluid drop default;

create unique index if not exists clients_axiscare_id_uidx
  on clients (axiscare_id)
  where axiscare_id is not null;
