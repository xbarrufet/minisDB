# Proposal

## Why

La importació 40K ja carrega unitats, faccions, keywords i battlefield roles, però encara ignora el camp `loadout` de `Datasheets.csv`. Necessitem conservar les armes disponibles i els seus costos per poder mostrar una informació bàsica d’equipament per unitat, sense haver d’implementar encara regles de composició.

## What Changes

- Estendre l’adaptador 40K perquè llegeixi totes les entrades del camp `loadout`.
- Crear registres `loadouts` associats a cada unitat 40K.
- Guardar cada entrada amb `kind = weapon`, el nom net i el cost a `points`.
- Assignar `points = 0` quan l’entrada no contingui un cost numèric.
- Generar identificadors deterministes que mantinguin separades les entrades repetides segons la seva posició.
- Afegir proves amb loadouts amb armes, costos zero, entrades repetides i HTML.
- Mantenir fora d’abast les restriccions, jerarquies, opcions de composició, wargear i interpretació de regles.

## Capabilities

### New Capabilities

Cap.

### Modified Capabilities

- `wahapedia-40k-import`: l’importador també sincronitzarà les entrades d’armes i costos del camp `loadout` a la taula `loadouts`.

## Impact

- Afecta `scripts/import/games/40k/download.ts` i `scripts/import/games/40k/map.ts`.
- Afecta els tipus i la sincronització del `CatalogBundle` perquè el bundle 40K inclogui `loadouts`.
- Afegeix proves al test de l’adaptador 40K.
- Escriu a la taula Supabase `loadouts`; no requereix cap migració nova perquè la taula ja existeix.
