# Supabase catalog schema

The migration in `migrations/20261218000000_create_unit_catalog.sql` creates the shared unit catalog model.

Initial free-form values are:

- `faction_nodes.node_type`: `faction`, `subfaction`, `army_list`, `composition`, `detachment`, and game-specific extensions.
- `unit_faction_nodes.relation_type`: `available_in`, `native_to`, `restricted_to`.
- `labels.label_type`: `keyword`, `affiliation`, `era`, `role`, `origin`, plus those in `datasources/faction_and_unit_mappings.md`: `battlefield_role`, `faction_keyword`, `troop_type`, `classification`, `skill`, `availability`, `profile_type`.
- `loadouts.kind`: `base`, `weapon`, `armor`, `mount`, `option`, `command`, `magic_item`, and game-specific extensions.

`faction_nodes.parent_id` and `loadouts.parent_id` are optional. A game can therefore use a hierarchy, labels only, or both. Loadout parent references are constrained to the same game and unit.

Run the fixture script against a database with the migration applied:

```bash
psql "$DATABASE_URL" -f supabase/tests/unit_catalog.sql
```

## REST API

Supabase exposes these tables at:

```text
${VITE_SUPABASE_URL}/rest/v1/<table>
```

The browser client sends the publishable key in the `apikey` header. The personal-project client does not add authentication or RLS in this phase; PostgreSQL constraints remain active.

Examples:

```http
GET /rest/v1/units?game_id=eq.infinity&order=name.asc&limit=50&offset=0
GET /rest/v1/units?select=*,loadouts!loadouts_game_id_unit_id_fkey(*),unit_labels(position,label:labels(*))&id=eq.infinity-knight
POST /rest/v1/loadouts
Content-Type: application/json
Prefer: return=representation

{"id":"knight-base","game_id":"infinity","unit_id":"infinity-knight","name":"Base loadout","kind":"base"}
```

For application code, use `src/lib/catalog.ts`, which provides typed list, detail, and CRUD helpers and caps page sizes at 250 records.

## Importing catalog data

`scripts/import/` loads source data into the catalog in two steps: (1) a per-game adapter downloads the source and maps it to a `CatalogBundle` (rows shaped like the catalog tables); (2) a shared engine compares each row's SHA-256 hash with `import_records` and inserts/updates only what is new or changed. Runs are logged in `import_runs`. The migration `20261218000100_create_import_tracking.sql` creates both control tables.

```bash
export SUPABASE_URL=...                    # or put these in .env (git-ignored)
export SUPABASE_SERVICE_ROLE_KEY=...       # server-side only; never use a VITE_ variable

npm run import -- 40k --dry-run            # show what would change, write nothing
npm run import -- 40k                      # download, compare, insert/update
npm run import -- 40k --force              # compare even if Last_update is unchanged
npm run import -- 40k --dump-bundle        # also write datasources/cache/40k/bundle.json
```

The service-role key bypasses RLS: keep it out of the browser bundle and out of git. A run is skipped when the source's `Last_update.csv` equals the version of the last successful run. Records removed upstream are not deleted. To re-write everything, delete the game's rows from `import_records`.

Warhammer 40,000 data comes from the [Wahapedia Data Export](https://wahapedia.ru/wh40k11ed/the-rules/data-export/) (powered by Wahapedia); the importer runs on demand, one request per file.
