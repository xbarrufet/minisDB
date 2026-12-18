# Tasks

## 1. Extend the 40K source mapping

- [x] 1.1 Require and preserve the `loadout` column in the 40K `Datasheets.csv` header contract; verify malformed headers still abort before writes.
- [x] 1.2 Implement a 40K loadout parser that splits common HTML entry separators, strips tags, decodes required entities, extracts the first numeric `pt`/`pts` cost, and uses `0` when no numeric cost exists; verify it with representative HTML snippets.
- [x] 1.3 Map every non-empty parsed loadout entry to a `loadouts` row with `game_id = 40k`, the owning unit, `kind = weapon`, `parent_id = null`, cleaned name, extracted points and a position-based deterministic id; verify duplicate names remain distinct and repeated mapping is deterministic.

## 2. Verify importer integration

- [x] 2.1 Extend the 40K mapper fixtures and assertions for weapon entries, numeric costs, zero-cost entries, duplicate names and HTML cleanup; verify existing faction/source error handling remains unchanged.
- [x] 2.2 Run the 40K import in `--dry-run` mode and verify the summary includes `loadouts` without writing rows; run a forced import and verify loadout rows are inserted or updated idempotently.
- [x] 2.3 Run `npm run typecheck`, `npm test` and `npm run build`; verify the frontend and existing import tests remain unaffected.

## Workflow follow-up

- Archive the change after implementation and verification are complete.
