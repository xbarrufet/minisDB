-- Control tables for the catalog importers (see openspec change import-40k-wahapedia-data).

create table public.import_records (
  game_id text not null references public.games(id),
  entity text not null,
  external_id text not null,
  content_hash text not null,
  updated_at timestamptz not null default now(),
  primary key (game_id, entity, external_id)
);

-- No foreign key on game_id: a run is recorded before the game row exists on the first import.
create table public.import_runs (
  id bigint generated always as identity primary key,
  game_id text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  source_version text,
  status text not null default 'running',
  counts jsonb not null default '{}'::jsonb,
  check (status in ('running', 'success', 'failed'))
);

create index import_runs_game_status_idx
  on public.import_runs(game_id, status, started_at desc);
