# Proposal

## Why

Les taules de catàleg ja existeixen a Supabase, però l’aplicació encara no té un contracte d’accés per consultar-les i mantenir-les. L’API REST automàtica de Supabase/PostgREST permet exposar el model sense afegir un servidor backend propi, mantenint filtres, relacions i operacions CRUD prop del model PostgreSQL.

## What Changes

- Definir l’accés REST de Supabase per a jocs, fonts, unitats, nodes de facció, labels, loadouts i taules de relació.
- Documentar les operacions de lectura, creació, actualització i eliminació mitjançant `/rest/v1`.
- Definir filtres, ordenació, paginació i selecció de relacions per a les consultes principals del catàleg.
- Mantenir l’accés simple per a un projecte personal, sense afegir autenticació ni polítiques RLS en aquest change.
- Actualitzar la integració TypeScript perquè utilitzi el client Supabase existent sense introduir una API backend pròpia.
- Documentar variables d’entorn i exemples de peticions REST.

## Capabilities

### New Capabilities

- `catalog-rest-access`: exposar l’accés REST al catàleg de jocs, unitats, taxonomies, labels i loadouts mitjançant Supabase/PostgREST.

### Modified Capabilities

Cap. No hi ha especificacions permanents arxivades al projecte.

## Impact

- Afecta `src/lib/supabase.ts` i la futura capa de consultes TypeScript.
- No crea endpoints custom, Edge Functions ni un servidor API separat.
- Requereix configurar correctament `VITE_SUPABASE_URL` i `VITE_SUPABASE_PUBLISHABLE_KEY`.
- La protecció d’accés, autenticació i RLS queda fora d’aquest change i es podrà abordar més endavant.
