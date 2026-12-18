# Design

## Context

The existing 40K adapter already parses `Datasheets.csv`, but it only maps the unit identity, role, faction, source and keywords. The `loadout` column is present in the source export but is currently ignored. The catalog schema already provides `loadouts` rows with a nullable parent, `kind`, name and integer `points`; no migration is needed.

## Goals / Non-Goals

**Goals:**

- Convert every non-empty entry in a datasheet's `loadout` field into a deterministic `loadouts` row.
- Store a cleaned, human-readable entry name and its numeric cost.
- Keep duplicate names as separate rows by source position.
- Make the result idempotent through the existing bundle hashing and upsert engine.

**Non-Goals:**

- Interpreting restrictions, replacement rules, quantities, exclusivity or hierarchy.
- Distinguishing weapons from other loadout text; every parsed loadout entry is stored with `kind = weapon` as requested.
- Adding a new database table or changing the `loadouts` schema.

## Decisions

### Parse the existing HTML field in the adapter

Extend the 40K header contract to require `loadout`, then parse the field while mapping the datasheet. The parser will normalize common HTML separators (`li`, `br`, paragraph blocks), strip remaining tags, decode the small set of HTML entities needed by the export, trim whitespace, and discard empty entries. This keeps source-specific parsing inside the 40K adapter and leaves the shared engine unchanged.

Alternatives considered:

- Store the raw HTML in `description`: rejected because the requested behavior is a simple weapon/cost catalog and the frontend should not need to parse source markup.
- Add a new weapons table: rejected because the existing `loadouts` table already models unit-owned named entries with points.

### Extract one integer cost per entry

Use the first integer followed by the points marker (`pt`/`pts`, case-insensitive) in the cleaned entry. Remove that cost fragment from the stored name. If no numeric cost is present, store `points = 0`, as requested. The parser does not infer restrictions or attempt to interpret other numbers in prose.

Alternatives considered:

- Keep the full text and leave `points` null: rejected because the requested contract treats missing weapon costs as zero.
- Parse every number: rejected because quantities and other numbers are not costs.

### Use position-based deterministic identities

Create each row with `game_id = 40k`, `unit_id`, `kind = weapon`, `parent_id = null`, and an id derived from the deterministic unit id plus the zero-based source position. Keep the position in the normalized source record so duplicate names remain distinct and repeated imports produce the same ids.

### Extend the bundle and tests only where needed

The existing `CatalogBundle` and dependency order already include `loadouts`, so only the 40K mapper and its fixtures need new behavior. Add parser/mapper cases for HTML entries, numeric costs, zero-cost entries and duplicate names; retain existing tests for unknown faction/source references.

## Risks / Trade-offs

- [Risk] Wahapedia may change the HTML layout or cost wording. → Mitigation: isolate parsing in a small adapter helper and test the observed tags and common cost spellings; entries that cannot yield a cost still import with `points = 0`.
- [Risk] Treating every entry as `weapon` may include non-weapon prose. → Mitigation: this is the explicitly requested scope; a later change can add classification without changing the deterministic row identity scheme.
- [Risk] Position-based ids change if Wahapedia reorders entries. → Mitigation: the importer will update the affected rows through hashes; stable semantic ids can be introduced later if the source exposes an item identifier.

## Migration Plan

No database migration is required. Deploy the adapter change, run the normal dry-run, then a forced import to populate `loadouts` for existing 40K units. Rollback is a code rollback; existing loadout rows can be removed with the existing game-scoped cleanup procedure if needed.
