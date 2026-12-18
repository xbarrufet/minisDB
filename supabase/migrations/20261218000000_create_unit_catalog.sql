create table public.games (
  id text primary key,
  name text not null
);

create table public.sources (
  id text primary key,
  game_id text not null references public.games(id),
  name text not null,
  url text,
  version text,
  retrieved_at text,
  unique (game_id, id)
);

create table public.faction_nodes (
  id text primary key,
  game_id text not null references public.games(id),
  parent_id text references public.faction_nodes(id),
  source_id text references public.sources(id),
  name text not null,
  slug text not null,
  node_type text not null,
  alignment text,
  unique (game_id, id),
  unique (game_id, slug),
  foreign key (game_id, parent_id)
    references public.faction_nodes(game_id, id),
  foreign key (game_id, source_id)
    references public.sources(game_id, id)
);

create table public.units (
  id text primary key,
  game_id text not null references public.games(id),
  source_id text references public.sources(id),
  external_id text,
  name text not null,
  profile_type text,
  unique (game_id, id),
  foreign key (game_id, source_id)
    references public.sources(game_id, id)
);

create table public.labels (
  id text primary key,
  game_id text not null references public.games(id),
  name text not null,
  slug text not null,
  label_type text not null,
  unique (game_id, id),
  unique (game_id, slug, label_type)
);

create table public.loadouts (
  id text primary key,
  game_id text not null references public.games(id),
  unit_id text not null references public.units(id),
  parent_id text references public.loadouts(id),
  name text not null,
  kind text not null,
  description text,
  points integer,
  points_per_model boolean not null default false,
  is_default boolean not null default false,
  min_quantity integer,
  max_quantity integer,
  exclusive_group text,
  unique (game_id, id),
  unique (game_id, id, unit_id),
  foreign key (game_id, unit_id)
    references public.units(game_id, id),
  foreign key (game_id, parent_id, unit_id)
    references public.loadouts(game_id, id, unit_id),
  check (points is null or points >= 0),
  check (min_quantity is null or min_quantity >= 0),
  check (max_quantity is null or max_quantity >= 0),
  check (min_quantity is null or max_quantity is null or min_quantity <= max_quantity)
);

create table public.unit_faction_nodes (
  unit_id text not null references public.units(id),
  faction_node_id text not null references public.faction_nodes(id),
  relation_type text not null,
  category text,
  min_models integer,
  max_models integer,
  notes text,
  primary key (unit_id, faction_node_id),
  check (min_models is null or min_models >= 0),
  check (max_models is null or max_models >= 0),
  check (min_models is null or max_models is null or min_models <= max_models)
);

create table public.unit_labels (
  unit_id text not null references public.units(id),
  label_id text not null references public.labels(id),
  position integer,
  primary key (unit_id, label_id),
  check (position is null or position >= 0)
);

create table public.node_labels (
  faction_node_id text not null references public.faction_nodes(id),
  label_id text not null references public.labels(id),
  primary key (faction_node_id, label_id)
);

create index faction_nodes_parent_id_idx on public.faction_nodes(parent_id);
create index faction_nodes_game_id_idx on public.faction_nodes(game_id);
create index units_game_id_idx on public.units(game_id);
create index loadouts_unit_id_idx on public.loadouts(unit_id);
create index loadouts_parent_id_idx on public.loadouts(parent_id);
create index unit_faction_nodes_faction_node_id_idx on public.unit_faction_nodes(faction_node_id);
create index unit_labels_label_id_idx on public.unit_labels(label_id);
create index node_labels_label_id_idx on public.node_labels(label_id);
