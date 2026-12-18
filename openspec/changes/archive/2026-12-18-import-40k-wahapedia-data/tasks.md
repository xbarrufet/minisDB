# Tasks

## 1. Control tables

- [x] 1.1 Add a Supabase migration creating `import_records` (PK `game_id, entity, external_id`; `content_hash`, `updated_at`) and `import_runs` (id, game_id, started_at, finished_at, source_version, status, counts jsonb); verify it applies after the catalog migration.

## 2. Shared engine foundations

- [x] 2.1 Scaffold `scripts/import/` with `tsx`, an `npm run import -- <game>` script, env loading for `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, a game registry, and a git-ignored `datasources/cache/` directory.
- [x] 2.2 Define the `CatalogBundle` types (rows per catalog table with deterministic ids) and the `GameAdapter` interface (`download`, `map`) in `scripts/import/core/`.

## 3. Step 1 — 40K adapter (download and map)

- [x] 3.1 Implement the downloader and `|` CSV parser (BOM, trailing delimiter, literal quotes inside HTML text, text ids) in `scripts/import/games/40k/` for `Factions`, `Source`, `Datasheets`, `Datasheets_keywords`, `Last_update`; verify with parser unit tests on fixture snippets.
- [x] 3.2 Validate expected headers per file and abort before any write on failure; verify with a test using a malformed header.
- [x] 3.3 Implement the mapper from parsed rows to a `CatalogBundle` (`games`, `sources`, `faction_nodes`, `units`, `labels`, `unit_labels`, `unit_faction_nodes`) with deterministic ids; skip and report rows with unknown faction/source ids; verify with mapper tests.

## 4. Step 2 — game-agnostic sync engine

- [x] 4.1 Implement record normalization and SHA-256 hashing, plus the pure plan function (insert/update/unchanged) with tests that use a non-40K fixture bundle.
- [x] 4.2 Implement the Supabase applier: dependency-ordered batched upserts of changed rows, hashes stored after each successful batch, and `import_runs` recording.
- [x] 4.3 Implement the `Last_update` gate, `--force`, `--dry-run` and `--dump-bundle` options, and the console summary of counts per table.

## 5. Verify and document

- [x] 5.1 Run `--dry-run`, a real import and a second import against a Supabase database; verify the second run reports zero inserts and updates.
- [x] 5.2 Modify one stored hash/row and verify only that record is updated on the next run.
- [x] 5.3 Document usage, env variables, key handling and Wahapedia attribution in `supabase/README.md` or `datasources/`; update the initial `labels.label_type` list in `supabase/README.md` to match `datasources/faction_and_unit_mappings.md` (`battlefield_role`, `faction_keyword`, `troop_type`, `classification`, `skill`, `availability`, `profile_type`, plus the existing values); run `npm run typecheck` and `npm run build`.
