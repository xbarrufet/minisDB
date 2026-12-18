# Spec Delta

## MODIFIED Requirements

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

#### Scenario: A weapon has no numeric cost
- **WHEN** a loadout entry has no numeric cost
- **THEN** its `loadouts.points` value is stored as `0`

#### Scenario: A unit repeats a weapon name
- **WHEN** a unit's loadout contains multiple entries with the same weapon name
- **THEN** each entry is stored separately with a deterministic id that includes its position in the source loadout
