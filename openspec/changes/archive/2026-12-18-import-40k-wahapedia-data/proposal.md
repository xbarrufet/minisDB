# Proposal

## Why

El catàleg de Supabase ja té un model de dades comú, però està buit. Warhammer 40,000 és el primer joc a carregar, i Wahapedia publica les dades com a CSV descarregables que s'actualitzen quan canvia la web. Cal un procés repetible que baixi aquestes dades i només escrigui a la base de dades el que ha canviat.

## What Changes

- Afegir un procés d'importació per a 40K (Wahapedia Data Export 11th edition) amb dos passos: **1) descarregar** els CSV de la font i **2) comparar amb l'estat actual i fer insert/update** a Supabase.
- Descarregar els CSV (`|` com a separador, UTF-8, amb BOM i `|` final per fila) i detectar si la font ha canviat via `Last_update.csv` i les capçaleres HTTP (`ETag`/`Last-Modified`).
- Carregar a les taules existents: `games` (`40k`), `sources` (`Source.csv`), `faction_nodes` (`Factions.csv`), `units` (`Datasheets.csv`), `labels`/`unit_labels` (keywords, faction keywords i battlefield role, segons `datasources/faction_and_unit_mappings.md`) i `unit_faction_nodes` (facció de cada datasheet).
- Detectar canvis per registre amb un hash del contingut: inserir els nous, actualitzar els modificats i ometre els idèntics. La càrrega és idempotent.
- Estructurar el codi en un adaptador per joc (`download` + `map` a un `CatalogBundle`, format intermedi amb la forma de les taules del catàleg) i un motor de sincronització compartit i agnòstic del joc, perquè els altres jocs carreguin a les mateixes taules.
- Afegir una taula de control `import_records` (hash per registre) i `import_runs` (resum de cada execució).
- Mode `--dry-run` que informa de quants registres s'inseririen/actualitzarien sense escriure res.

## Capabilities

### New Capabilities

- `wahapedia-40k-import`: descàrrega de les dades de 40K de Wahapedia i sincronització incremental (insert/update) amb el catàleg de Supabase.

### Modified Capabilities

Cap. El model `unit-catalog` (canvi `define-unit-database-schema`) s'utilitza tal com està; només s'hi afegeixen taules de control d'importació.

## Impact

- Nou script d'importació a `scripts/import/` (`core/` + `games/40k/`; Node/TypeScript, executat en local o CI) amb la clau `service_role` de Supabase; no s'exposa al navegador.
- Nova migració per a `import_records` i `import_runs`.
- Depèn que s'apliqui la migració de `define-unit-database-schema`.
- Fora d'abast (canvis posteriors): models/estadístiques, wargear, abilities, costos i `loadouts`, esborrat de registres que desapareixen de la font, sincronització més fina (per camp), programació automàtica, implementar altres jocs (només es construeix el motor reutilitzable), i RLS/autenticació.
