# Design

## Context

The current application is a React/Vite scaffold with Supabase client configuration but no database migration or persisted catalog model. See `proposal.md` for the motivation and `specs/unit-catalog/spec.md` for the behavior contract.

## Goals / Non-Goals

**Goals:**

- Provide a normalized PostgreSQL schema for games, sources, units, optional taxonomy nodes, and labels.
- Keep taxonomy flexible enough for games with no factions and for future node types.
- Preserve source provenance and prevent cross-game relationships.
- Make many-to-many associations safe to import repeatedly.

**Non-Goals:**

- Building the import pipeline or unit-management UI.
- Defining game-specific rules, army-building validation, points, profiles, or datasheet fields.
- Adding authentication, Row Level Security policies, or public sharing behavior.

## Decisions

### Use normalized tables and explicit join tables

Create `games`, `sources`, `faction_nodes`, `units`, `labels`, `loadouts`, `unit_faction_nodes`, `unit_labels`, and `node_labels`. Explicit joins preserve relationship metadata such as category, model limits, relation type, and label position, while `loadouts` stores unit-specific configuration trees. A JSON-only model was rejected because it would make uniqueness, referential integrity, and cross-game queries harder to validate.

### Make taxonomy optional and typed

`faction_nodes.parent_id` is nullable, so top-level nodes and games without nodes are valid. `node_type` remains text rather than a PostgreSQL enum so new concepts such as future detachments or compositions do not require a database type migration. Import validation will accept the documented values and can add new values deliberately.

### Scope names and slugs by game

`games` owns all catalog content. `faction_nodes` uses `UNIQUE (game_id, slug)`, while `labels` uses `UNIQUE (game_id, slug, label_type)`. This allows the same term to exist in different games or label categories without global collisions.

### Preserve source references on source-bearing records

`sources` belongs to a game and contains name, URL, version, and retrieval timestamp. Nodes and units reference an optional `source_id`. The migration should add the necessary composite uniqueness/foreign-key support or equivalent database validation so a node or unit cannot reference a source from another game.

### Use text identifiers supplied by the application

All primary keys and external identifiers remain text to support stable importer IDs and source-native identifiers. The schema will not assume UUID generation or expose source-specific ID formats as database types.

### Enforce association uniqueness at the database boundary

The join tables use composite primary keys. `unit_faction_nodes` is keyed by `(unit_id, faction_node_id)`, `unit_labels` by `(unit_id, label_id)`, and `node_labels` by `(faction_node_id, label_id)`. Importers can therefore use upsert/idempotent writes without allowing duplicate edges.

### Model loadouts as a unit-owned hierarchy

`loadouts` references both `game_id` and `unit_id`, with nullable `parent_id` for top-level configuration choices. `kind` remains text so games can add new option categories beyond the documented base, weapon, armor, mount, option, command, and magic_item values. Same-unit composite integrity must be enforced for parent relationships so a loadout cannot inherit from an option belonging to another unit.

## Risks / Trade-offs

- [Risk] Free-form text node and relation types can contain spelling variants. → Mitigation: centralize importer validation and document accepted values; keep the database flexible for new games.
- [Risk] A simple foreign key on `source_id` does not prove that source and unit/node share a game. → Mitigation: use composite foreign-key enforcement or a database trigger in the migration, covered by cross-game integrity tests.
- [Risk] Text IDs require callers to generate collision-free identifiers. → Mitigation: document ID ownership and enforce primary-key uniqueness; allow source-native `external_id` separately.
- [Risk] No cascade policy is specified for deleting catalog records. → Mitigation: choose explicit restrictive foreign keys for the initial migration and defer deletion/archive workflows to a later change.
- [Risk] Loadout rules such as exclusivity and quantity ranges can vary by game. → Mitigation: store the declared constraints without embedding game-specific list-building logic in the schema; validate semantics in a later rules layer.

## Migration Plan

1. Add a Supabase/PostgreSQL migration creating the nine tables in dependency order, including `loadouts` after `units`.
2. Add primary keys, required fields, unique constraints, foreign keys, composite integrity checks, and indexes for parent and join-table lookups.
3. Run schema validation and representative fixtures for Infinity, MESBG, Old World, 40K, and Shatterpoint.
4. Roll back by applying the migration down/rollback procedure before any production data is loaded; no existing persisted schema is expected in this scaffold.

## Open Questions

- The exact migration directory and naming convention can follow the Supabase project setup when the apply phase begins; this does not change the model or requirements.
