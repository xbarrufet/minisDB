# Spec Delta

## Purpose

Provides simple REST access to the minisDB catalog through Supabase/PostgREST, including CRUD operations, relational queries, and pagination for a personal project.

## ADDED Requirements

### Requirement: The catalog SHALL be accessible through stable REST resources
The API SHALL expose games, sources, faction nodes, units, labels, loadouts, and their association resources using the Supabase REST base path and the table names defined by the database schema.

#### Scenario: A client lists games
- **WHEN** a client with the configured Supabase URL and publishable key sends a GET request to the games resource
- **THEN** the API returns the available games as JSON records

#### Scenario: A client reads a unit
- **WHEN** a client requests a unit by its identifier
- **THEN** the API returns that unit or a not-found response when it does not exist

### Requirement: The API SHALL support catalog CRUD operations
The API SHALL allow clients to create, read, update, and delete catalog records while preserving the database schema's validation and referential integrity rules.

#### Scenario: A client creates a loadout
- **WHEN** a client submits a valid loadout payload
- **THEN** the API creates the loadout and returns its persisted representation

#### Scenario: A client submits invalid relational data
- **WHEN** a client submits a loadout or association referencing a missing or incompatible game, unit, or parent
- **THEN** the API rejects the request with an error and does not create partial data

#### Scenario: A client updates a label
- **WHEN** a client submits a valid update for an existing label
- **THEN** the API persists the update and returns the updated record

### Requirement: The API SHALL support filtering, ordering, pagination, and relational selection
The API SHALL allow clients to filter catalog resources by fields, order results, request bounded pages, and select related records needed for catalog screens.

#### Scenario: A client queries units for a game
- **WHEN** a client filters units by game identifier and requests a page with an explicit limit and offset
- **THEN** the API returns only matching units within the requested bounds and provides a count or pagination metadata when requested

#### Scenario: A client queries a unit with its loadouts and labels
- **WHEN** a client requests a unit with supported related loadouts and labels selected
- **THEN** the API returns the unit and the requested related records in a documented JSON shape

### Requirement: The API SHALL use the configured publishable client connection
The API client SHALL use the Supabase URL and publishable key from the application environment and SHALL not require a custom backend or service-role key.

#### Scenario: The client is configured
- **WHEN** the application has both required Supabase environment variables
- **THEN** catalog requests use the configured Supabase REST endpoint

#### Scenario: The client is not configured
- **WHEN** one or both Supabase environment variables are missing
- **THEN** the application reports the catalog as unavailable without attempting a privileged connection

### Requirement: The API SHALL return predictable errors and preserve transaction boundaries
The API SHALL expose machine-readable errors for validation, uniqueness, foreign-key, and not-found failures, and each mutation SHALL be atomic.

#### Scenario: A duplicate slug is submitted
- **WHEN** a client creates a node or label with a game-scoped slug that already exists
- **THEN** the API returns a conflict or constraint error and leaves the existing record unchanged

#### Scenario: A multi-table mutation fails
- **WHEN** one operation in a supported mutation sequence violates a database constraint
- **THEN** the failed operation does not leave a partial record or orphaned association
