# Supabase catalog schema

The migration in `migrations/20261218000000_create_unit_catalog.sql` creates the shared unit catalog model.

Initial free-form values are:

- `faction_nodes.node_type`: `faction`, `subfaction`, `army_list`, `composition`, `detachment`, and game-specific extensions.
- `unit_faction_nodes.relation_type`: `available_in`, `native_to`, `restricted_to`.
- `labels.label_type`: `keyword`, `affiliation`, `era`, `role`, `origin`.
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
