# Design

## Context

`define-unit-database-schema` creates `games`, `sources`, `faction_nodes`, `units`, `labels`, `unit_labels`, `unit_faction_nodes` and `loadouts` with text primary keys supplied by the caller, and all REST access goes through Supabase. The app is a React/Vite scaffold with no server code. Wahapedia (`https://wahapedia.ru/wh40k11ed/<File>.csv`) serves each file with `ETag` and `Last-Modified`, plus `Last_update.csv` containing a timestamp. Observed format: BOM, `|` delimiter, trailing `|` on every row, HTML inside text fields, zero-padded text ids.

## Goals / Non-Goals

**Goals:** a repeatable two-step import (download, then compare and insert/update) for 40K; idempotent runs; minimal writes; a game-agnostic sync engine that later games reuse.

**Non-Goals:** models/stats, wargear, abilities, costs and loadouts; deleting records removed upstream; per-field diffs; scheduling; implementing other games (only the engine is built reusable); RLS.

## Decisions

### Node/TypeScript CLI script, run locally
A script under `scripts/import/` (run with `npm run import -- 40k`, using `tsx`) with `@supabase/supabase-js` and the `service_role` key from environment variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, never `VITE_`-prefixed). It reuses the project's existing language and client. A Supabase Edge Function was rejected for now: it adds deployment and timeout concerns, and the step boundary (download vs sync) keeps the code movable later.

### Shared `CatalogBundle` as the intermediate format
Other games will load into the same tables, so the boundary between game-specific and shared code is a typed `CatalogBundle`: arrays of rows shaped like the catalog tables (`games`, `sources`, `faction_nodes`, `units`, `labels`, `unit_labels`, `unit_faction_nodes`, `loadouts`, `node_labels`) with deterministic ids already assigned. No separate neutral format was introduced: sources differ too much (CSV, JSON, scraped HTML) and the catalog schema already is the common model. Layout:

- `scripts/import/core/`: game-agnostic sync engine (bundle types, normalization and hashing, plan, dependency-ordered batched upserts, `import_runs`, `--dry-run`, `--force`, CLI summary).
- `scripts/import/games/40k/`: adapter exposing `download()` (fetch and parse CSVs, validate headers, read `Last_update`) and `map()` (parsed tables to `CatalogBundle`).

The engine never imports game code; a game is registered by name in the CLI. Adding a game means writing an adapter only.

### Two explicit steps with a clean boundary
Step 1 is the adapter (`download` then `map`), producing a `CatalogBundle` plus the source version. Step 2 is the engine, which takes the bundle and the DB state and produces a plan (inserts/updates/unchanged), then applies it. The plan is a pure function, so `--dry-run` and tests need no database. Optionally the bundle is dumped to a git-ignored `datasources/cache/<game>/bundle.json` (`--dump-bundle`) for debugging mappings; it is not a stable contract.

### Change detection by per-record hash
`import_records(game_id, entity, external_id, content_hash, updated_at)` (`entity` is the catalog table name; `external_id` the row's catalog id) with primary key `(game_id, entity, external_id)`. Hash = SHA-256 of the record's normalized source row (trimmed, ordered columns). A separate table, rather than hashing live catalog rows, keeps the comparison independent from catalog columns that the app might edit or derive. `Last_update.csv` is a cheap first gate; the hashes are the authoritative comparison, so forced runs and missed timestamps are still correct.

### Deterministic ids
Each adapter assigns deterministic, game-prefixed text ids. For 40K: `40k`, `40k-source-<id>`, `40k-faction-<id>`, `40k-unit-<id>`, `40k-label-<label_type>-<slug>`. `external_id` on units holds the Wahapedia datasheet id. Upserts use `on conflict (id)`.

### Write order and batching
Order: game → sources → faction_nodes → units → labels → unit_labels → unit_faction_nodes, because of foreign keys. Writes are batched (500 rows) upserts of only the changed rows; hashes are written after their batch succeeds, so a failed batch is retried on the next run.

### Mapping details
The general rules come from `datasources/faction_and_unit_mappings.md` (`faction_nodes` = where a unit exists, `unit_faction_nodes` = category and restrictions, `unit_labels` = classification and search). For 40K:
- `Factions.csv` rows become top-level `faction_nodes` (`node_type = faction`). The export has no parent column, so no subfaction hierarchy is invented; subfactions and detachments are out of scope until the source allows it clearly.
- Each datasheet gets an `available_in` row in `unit_faction_nodes` for its `faction_id`.
- The datasheet `role` becomes a `battlefield_role` label. `units.profile_type` also stores the role value.
- `Datasheets_keywords` rows become `keyword` labels, or `faction_keyword` labels when `is_faction_keyword` is true; `position` follows file order. The per-model `model` column is not modelled yet.
- `retrieved_at` on sources is `text` in the schema; the import writes an ISO-8601 string.
- HTML in `legend`/`loadout` is not loaded in this change.

## Risks / Trade-offs

- [Wahapedia changes columns or URLs] → validate headers per file and abort before writing.
- [Removed upstream records stay in the catalog] → accepted for now; report-only follow-up later.
- [Hash table can drift from catalog if rows are edited manually] → `--force` plus reset of `import_records` rewrites everything.
- [Service-role key misuse] → env-only, documented, never bundled by Vite.
- [Terms of use] → keep a Wahapedia attribution ("powered by Wahapedia") in the source record and docs; run on demand, not in a tight loop.

## Migration Plan

1. Add a migration for `import_records` and `import_runs`.
2. Add the script and run `--dry-run` against the empty database, then a real run, then a second run that must report zero changes.
3. Rollback: drop the two control tables and delete rows where `game_id = '40k'`.

## Open Questions

- Whether `Detachments.csv` should become `detachment` nodes is deferred until availability control is needed.
