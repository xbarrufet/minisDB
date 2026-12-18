begin;

-- The 40K importer may already have created the `40k` game. Keep the
-- verification fixture runnable against a database containing imported data.
insert into public.games (id, name) values
  ('infinity', 'Infinity'),
  ('mesbg', 'Middle-earth Strategy Battle Game'),
  ('old-world', 'Warhammer: The Old World'),
  ('40k', 'Warhammer 40,000'),
  ('shatterpoint', 'Star Wars: Shatterpoint')
on conflict (id) do nothing;

insert into public.sources (id, game_id, name, version) values
  ('infinity-rules', 'infinity', 'Infinity rules', 'fixture'),
  ('mesbg-rules', 'mesbg', 'MESBG rules', 'fixture'),
  ('old-world-rules', 'old-world', 'Old World rules', 'fixture'),
  ('40k-rules', '40k', '40K rules', 'fixture'),
  ('shatterpoint-rules', 'shatterpoint', 'Shatterpoint rules', 'fixture');

insert into public.faction_nodes (id, game_id, source_id, name, slug, node_type) values
  ('panoceania', 'infinity', 'infinity-rules', 'PanOceania', 'panoceania', 'faction'),
  ('gondor', 'mesbg', 'mesbg-rules', 'Gondor', 'gondor', 'origin'),
  ('nuln', 'old-world', 'old-world-rules', 'City-State of Nuln', 'city-state-of-nuln', 'composition');

insert into public.faction_nodes (id, game_id, parent_id, source_id, name, slug, node_type) values
  ('military-orders', 'infinity', 'panoceania', 'infinity-rules', 'Military Orders', 'military-orders', 'subfaction'),
  ('minas-tirith', 'mesbg', 'gondor', 'mesbg-rules', 'Army of Minas Tirith', 'army-of-minas-tirith', 'army_list');

insert into public.units (id, game_id, source_id, name, profile_type) values
  ('infinity-knight', 'infinity', 'infinity-rules', 'Knight of Justice', 'unit'),
  ('mesbg-captain', 'mesbg', 'mesbg-rules', 'Captain of Minas Tirith', 'character'),
  ('old-world-cannon', 'old-world', 'old-world-rules', 'Great Cannon', 'war_machine'),
  ('shatterpoint-anakin', 'shatterpoint', 'shatterpoint-rules', 'Anakin Skywalker', 'character');

insert into public.labels (id, game_id, name, slug, label_type) values
  ('label-501st', 'shatterpoint', '501st', '501st', 'affiliation'),
  ('label-jedi', 'shatterpoint', 'Jedi', 'jedi', 'role'),
  ('label-clone-wars', 'shatterpoint', 'Clone Wars', 'clone-wars', 'era'),
  ('fixture-label-keyword-character', '40k', 'Fixture Character', 'fixture-character', 'keyword');

insert into public.unit_labels (unit_id, label_id, position) values
  ('shatterpoint-anakin', 'label-501st', 1),
  ('shatterpoint-anakin', 'label-jedi', 2),
  ('shatterpoint-anakin', 'label-clone-wars', 3);

insert into public.loadouts (id, game_id, unit_id, name, kind, points, is_default) values
  ('knight-base', 'infinity', 'infinity-knight', 'Base loadout', 'base', 23, true);

insert into public.loadouts (
  id, game_id, unit_id, parent_id, name, kind, points, points_per_model,
  min_quantity, max_quantity, exclusive_group
) values (
  'knight-combi-rifle', 'infinity', 'infinity-knight', 'knight-base',
  'Combi Rifle', 'weapon', 0, false, 1, 1, 'primary-weapon'
);

insert into public.unit_faction_nodes (unit_id, faction_node_id, relation_type, category, min_models, max_models)
values ('infinity-knight', 'military-orders', 'available_in', 'special', 1, 1);

do $$
begin
  begin
    insert into public.units (id, game_id, source_id, name)
    values ('invalid-cross-game-source', 'infinity', 'shatterpoint-rules', 'Invalid unit');
    raise exception 'cross-game source reference was accepted';
  exception when foreign_key_violation then
    null;
  end;

  begin
    insert into public.faction_nodes (id, game_id, parent_id, name, slug, node_type)
    values ('invalid-cross-game-parent', 'infinity', 'gondor', 'Invalid node', 'invalid-node', 'subfaction');
    raise exception 'cross-game parent reference was accepted';
  exception when foreign_key_violation then
    null;
  end;

  begin
    insert into public.loadouts (id, game_id, unit_id, parent_id, name, kind)
    values ('invalid-cross-unit-parent', 'infinity', 'infinity-knight', 'mesbg-captain', 'Invalid option', 'option');
    raise exception 'cross-unit loadout parent reference was accepted';
  exception when foreign_key_violation then
    null;
  end;
end;
$$;

rollback;
