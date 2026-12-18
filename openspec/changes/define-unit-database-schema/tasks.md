# Tasks

## 1. Prepare the database migration

- [x] 1.1 Create the Supabase/PostgreSQL migration in the project's chosen migration directory and verify the migration file is discovered by the project tooling.
- [ ] 1.2 Create `games`, `sources`, `faction_nodes`, `units`, and `labels` with the required text identifiers, ownership fields, nullable fields, node hierarchy, source metadata, and game-scoped unique constraints; verify the migration applies successfully to an empty database.
- [ ] 1.3 Create `loadouts` with unit/game ownership, nullable parent hierarchy, kind, descriptions, points, quantity constraints, defaults, per-model pricing, and exclusive groups; verify top-level and nested loadouts apply successfully to an empty database.
- [ ] 1.4 Add `unit_faction_nodes`, `unit_labels`, and `node_labels` with their relationship metadata, foreign keys, composite primary keys, and lookup indexes; verify duplicate associations cannot be inserted.
- [ ] 1.5 Enforce same-game integrity for parent nodes, source references, and loadout parent/unit references using composite foreign keys or an equivalent database constraint; verify cross-game and cross-unit references are rejected.

## 2. Verify representative catalog data

- [ ] 2.1 Add migration-level or database integration fixtures covering Infinity faction/sectorial, MESBG origin/army list, and Old World army/composition hierarchies; verify top-level and nested nodes can coexist.
- [ ] 2.2 Add fixtures covering 40K keywords and Shatterpoint labels without faction nodes; verify units remain queryable through labels alone.
- [ ] 2.3 Add fixtures for base loadouts with nested weapons/options, default selections, per-model points, quantity limits, and exclusive groups; verify loadout trees remain scoped to their unit.
- [ ] 2.4 Verify label uniqueness by game and label type, unit/node label associations, relationship types, categories, model limits, loadout constraints, and source provenance with automated database checks or documented SQL verification.

## 3. Document the schema contract

- [x] 3.1 Document the accepted initial node types, relationship types, and label types alongside the migration or project data-source documentation; verify examples match the implemented columns and constraints.
- [ ] 3.2 Run `npm run typecheck` and `npm run build`, plus the database migration/verification command available in the configured Supabase environment; verify the frontend build remains unaffected.
