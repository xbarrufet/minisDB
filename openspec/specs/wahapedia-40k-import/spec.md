# wahapedia-40k-import Specification

## Purpose

Defines how Warhammer 40,000 data is downloaded from the Wahapedia Data Export and synchronized into the Supabase unit catalog.

## Requirements

### Requirement: The import SHALL be split into a game adapter and a game-agnostic sync engine
Each game SHALL be handled by an adapter that downloads its source and maps it to a `CatalogBundle`: typed rows shaped like the catalog tables, with deterministic ids. A shared sync engine SHALL accept any `CatalogBundle` and perform change detection, insert/update, run recording, `--dry-run` and `--force` without game-specific logic.

#### Scenario: The engine receives a bundle from an adapter
- **WHEN** the 40K adapter returns a `CatalogBundle`
- **THEN** the engine synchronizes it using only the bundle contents and the database state, without referencing 40K-specific code

#### Scenario: A bundle from another game
- **WHEN** a bundle for a different game is passed to the engine
- **THEN** it is synchronized with the same rules, scoped by its `game_id`

#### Scenario: Bundle dump for debugging
- **WHEN** the importer is run with `--dump-bundle`
- **THEN** the bundle is written as JSON to `datasources/cache/<game>/bundle.json`, which is git-ignored

### Requirement: The importer SHALL download the 40K export files
The importer SHALL download the required Wahapedia 11th edition CSV files (`Factions`, `Source`, `Datasheets`, `Datasheets_keywords`, `Last_update`) and parse them as UTF-8, `|`-delimited tables, tolerating a leading BOM and a trailing delimiter on each row. All identifiers SHALL be kept as text.

#### Scenario: Files are downloaded and parsed
- **WHEN** the importer runs
- **THEN** each required CSV is fetched and parsed into rows keyed by its header columns, with identifiers such as `000000883` preserving their leading zeros

#### Scenario: A download fails
- **WHEN** any required file cannot be downloaded or has an unexpected header
- **THEN** the importer aborts before writing anything to the database and reports the failing file

### Requirement: The importer SHALL skip unchanged source data
The importer SHALL compare the source's `Last_update.csv` value with that of the last successful run and SHALL finish without database writes when it is unchanged, unless forced.

#### Scenario: The source has not changed
- **WHEN** `Last_update.csv` equals the value stored by the last successful run
- **THEN** the importer reports "no changes" and writes no catalog rows

#### Scenario: A forced run
- **WHEN** the importer is run with the force option
- **THEN** it compares every record regardless of `Last_update.csv`

### Requirement: The importer SHALL insert new and update changed records only
The importer SHALL compute a content hash per source record and compare it with the hash stored in `import_records`. It SHALL insert records not seen before, update records whose hash differs, and leave identical records untouched.

#### Scenario: A new datasheet appears
- **WHEN** a datasheet id is not present in `import_records`
- **THEN** a `units` row is inserted with its source, external id, name and profile type, and its hash is stored

#### Scenario: A datasheet changes
- **WHEN** a datasheet id exists and its content hash differs from the stored one
- **THEN** the matching `units` row is updated and the stored hash is replaced

#### Scenario: A datasheet is identical
- **WHEN** a datasheet's hash equals the stored one
- **THEN** no write is issued for it

#### Scenario: The importer is run twice
- **WHEN** the importer runs twice with the same source data
- **THEN** the second run inserts and updates zero records and creates no duplicates

### Requirement: The importer SHALL map 40K data onto the unit catalog
The importer SHALL write the game `40k`; `Source.csv` rows as `sources` (name, url, version, retrieval time); `Factions.csv` rows as top-level `faction_nodes` of type `faction`; `Datasheets.csv` rows as `units`; datasheet keywords and battlefield role as `labels` (types `keyword`, `faction_keyword` and `battlefield_role`) linked through `unit_labels`; each datasheet's faction as an `available_in` row in `unit_faction_nodes`; and every entry in a datasheet's `loadout` field as a `loadouts` row associated with that unit and with `kind` set to `weapon`. Rows SHALL be written in dependency order.

#### Scenario: A datasheet is loaded with its classification
- **WHEN** a datasheet has faction `AC`, role `Walker` and keywords `Vehicle` and `Walker`
- **THEN** the unit is linked to the `AC` faction node, to a `battlefield_role` label `Walker`, and to `keyword` labels `Vehicle` and `Walker`

#### Scenario: A faction keyword
- **WHEN** a keyword row has `is_faction_keyword` true
- **THEN** the unit is linked to a label of type `faction_keyword`; otherwise to a label of type `keyword`

#### Scenario: No invented hierarchy
- **WHEN** factions are imported from `Factions.csv`
- **THEN** each is a top-level `faction` node with no parent, and no subfaction or detachment nodes are created

#### Scenario: A datasheet references an unknown faction or source
- **WHEN** a datasheet references a faction or source id absent from its CSV
- **THEN** the record is reported as an error and skipped, and the rest of the import continues

#### Scenario: A datasheet has weapon loadout entries
- **WHEN** a datasheet's `loadout` field contains weapon entries
- **THEN** each entry is stored as a `loadouts` row for that unit, with its cleaned name and `kind` equal to `weapon`

#### Scenario: A loadout contains an equipment prefix
- **WHEN** a loadout entry has text before a colon, such as `This model is equipped with: 1 Kustom Choppa; 1 Kustom Shoota.`
- **THEN** the stored loadout name contains only the text after the first colon, preserving semicolon-separated equipment entries

#### Scenario: A weapon has no numeric cost
- **WHEN** a loadout entry has no numeric cost
- **THEN** its `loadouts.points` value is stored as `0`

#### Scenario: A unit repeats a weapon name
- **WHEN** a unit's loadout contains multiple entries with the same weapon name
- **THEN** each entry is stored separately with a deterministic id that includes its position in the source loadout

### Requirement: The importer SHALL record each run
The importer SHALL store an `import_runs` row with start/end time, the source `Last_update` value, per-table counts of inserted, updated, unchanged and failed records, and the run status.

#### Scenario: A run finishes
- **WHEN** an import completes
- **THEN** its run row reports counts per table and a status of success, or failed if any write error occurred

#### Scenario: Dry run
- **WHEN** the importer is run with `--dry-run`
- **THEN** it reports the counts it would produce and writes neither catalog rows nor hashes
