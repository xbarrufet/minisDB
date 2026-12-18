# Proposal

## Why

La base de dades necessita un model comú per conservar unitats de diversos jocs sense assumir que tots comparteixen la mateixa relació `facció → subfacció`. Una taxonomia jeràrquica opcional, combinada amb labels i fonts de procedència, permet representar tant jocs basats en exèrcits com jocs classificats principalment per keywords o afiliacions.

## What Changes

- Crear l’estructura PostgreSQL/Supabase per a jocs, fonts, unitats i perfils bàsics.
- Afegir `faction_nodes` amb `parent_id` nullable i `node_type` extensible per representar faccions, subfaccions, army lists, compositions i detachments.
- Afegir relacions entre unitats i nodes amb tipus de relació, categories, límits de models i notes.
- Afegir `labels`, `unit_labels` i `node_labels` per classificar unitats i nodes sense confondre labels amb faccions.
- Afegir `loadouts` per representar configuracions d’unitat, opcions jeràrquiques, armes, armadures, muntures, comandaments i objectes.
- Aplicar claus primàries, claus foranes, unicitat per joc i slug, i restriccions de nul·labilitat necessàries per mantenir la integritat de les dades.
- Conservar la procedència mitjançant `sources` vinculades a jocs, nodes i unitats.

## Capabilities

### New Capabilities

- `unit-catalog`: modelar unitats de diferents jocs, la seva procedència, la taxonomia opcional de nodes i les classificacions mitjançant labels.

### Modified Capabilities

Cap. No hi ha especificacions existents al projecte.

## Impact

- Afecta l’esquema de dades de Supabase/PostgreSQL i les futures migracions de base de dades.
- Afegeix el contracte de dades que utilitzaran les futures pantalles d’importació, consulta i manteniment d’unitats.
- No modifica encara la UI ni implementa l’autenticació, RLS o els processos d’importació; aquests aspectes es podran afegir en canvis posteriors.
