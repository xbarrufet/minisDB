# Spec Delta

## Purpose

Provides a shared, extensible catalog model for units from multiple miniature games, including optional taxonomy, labels, source provenance, and game-specific relationships.

## ADDED Requirements

### Requirement: The catalog SHALL represent games, sources, and units
The catalog SHALL store games, their data sources, and units with stable identifiers and optional external identifiers and profile types.

#### Scenario: A unit is registered with provenance
- **WHEN** a unit is created for a game with an associated source
- **THEN** the unit stores its game, name, source, external identifier when available, and profile type when available

#### Scenario: A unit cannot belong to another game's source
- **WHEN** a unit references a source belonging to a different game
- **THEN** the data operation is rejected by referential integrity validation

### Requirement: The catalog SHALL support optional hierarchical faction nodes
The catalog SHALL allow a game to define nodes with a nullable parent and a node type such as faction, subfaction, army list, composition, or detachment.

#### Scenario: A node has no parent
- **WHEN** a game defines a top-level faction, army, or classification node
- **THEN** the node is stored with no parent and remains a valid catalog entry

#### Scenario: A node has an optional parent
- **WHEN** a game defines a sectorial, army list, composition, or detachment below another node
- **THEN** the node references its parent and both nodes remain associated with the same game

#### Scenario: Node slugs are unique within a game
- **WHEN** a second node in the same game uses an existing slug
- **THEN** the data operation is rejected

### Requirement: The catalog SHALL associate units with faction nodes through typed relationships
The catalog SHALL support available_in, native_to, and restricted_to relationships, with optional category, model limits, and notes.

#### Scenario: A unit is available in a node
- **WHEN** an importer associates a unit with a faction node as available_in
- **THEN** the relationship stores the unit, node, relationship type, and any supplied category or model limits

#### Scenario: A unit has multiple node relationships
- **WHEN** a unit is native to one node and restricted to another
- **THEN** both relationships can be stored independently

#### Scenario: A duplicate unit-node association is submitted
- **WHEN** the same unit and faction node are associated again
- **THEN** the data operation is rejected or treated as an idempotent no-op without creating a duplicate relationship

### Requirement: The catalog SHALL represent hierarchical unit loadouts
The catalog SHALL allow a unit to define optional hierarchical loadouts with a kind, description, points, quantity limits, default status, per-model pricing, and exclusive groups.

#### Scenario: A unit has a base loadout and child option
- **WHEN** a unit receives a base loadout and a weapon or option beneath it
- **THEN** both loadouts are stored, and the child references its parent loadout

#### Scenario: A unit has no loadouts
- **WHEN** a game does not model equipment or configuration options for a unit
- **THEN** the unit remains valid without any loadout records

#### Scenario: A loadout is priced per model
- **WHEN** a loadout is created with points and points_per_model set to true
- **THEN** the stored record indicates that its points value is applied per model

#### Scenario: A loadout constrains quantity or exclusivity
- **WHEN** a loadout defines min_quantity, max_quantity, or exclusive_group
- **THEN** those constraints are preserved for downstream list-building and validation

#### Scenario: A child loadout references another unit
- **WHEN** a loadout's parent belongs to a different unit or game
- **THEN** the data operation is rejected by referential integrity validation

### Requirement: The catalog SHALL classify games, nodes, and units with labels
The catalog SHALL store game-scoped labels with a label type and SHALL support labels on units and faction nodes without treating labels as faction nodes.

#### Scenario: A unit receives multiple labels
- **WHEN** a unit is tagged with keywords, roles, origins, or eras
- **THEN** each label association is stored and optional display position is preserved

#### Scenario: A game uses labels as its primary classification
- **WHEN** a Shatterpoint unit is classified with labels such as 501st, Jedi, or Clone Wars and no faction node
- **THEN** the unit remains valid and queryable through its labels alone

#### Scenario: A node receives a label
- **WHEN** a faction node is associated with an affiliation or era label
- **THEN** the label association is stored independently from unit-label associations

### Requirement: The catalog SHALL preserve uniqueness and referential integrity
The catalog SHALL enforce stable primary keys, required game ownership, valid foreign-key references, and uniqueness for game-scoped slugs and many-to-many associations.

#### Scenario: A referenced game is removed or missing
- **WHEN** a source, unit, label, or faction node references a game that does not exist
- **THEN** the data operation is rejected

#### Scenario: A label is duplicated within its game and type
- **WHEN** a second label uses the same slug and label type in the same game
- **THEN** the data operation is rejected

#### Scenario: A unit-label association is duplicated
- **WHEN** the same unit and label are associated again
- **THEN** the data operation is rejected or treated as an idempotent no-op without creating a duplicate association
