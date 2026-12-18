# Tasks

## 1. Configure the REST client

- [x] 1.1 Verify the existing catalog tables are visible through Supabase REST and document the configured `/rest/v1` base URL.
- [x] 1.2 Create a typed catalog client for the existing Supabase connection and verify it handles missing environment variables without a privileged fallback.

## 2. Implement the catalog client contract

- [x] 2.1 Create typed catalog query functions for games, sources, faction nodes, units, labels, loadouts, and associations using the existing Supabase client; verify TypeScript compilation and null-client behavior.
- [x] 2.2 Implement list and detail queries with game filters, stable ordering, bounded limit/offset pagination, counts, and relational selection for unit labels, faction nodes, and loadouts; verify returned shapes against representative catalog data.
- [x] 2.3 Implement CRUD functions with consistent error mapping for validation, uniqueness, foreign-key, and not-found failures; verify invalid writes do not create partial records.

## 3. Verify and document the REST API

- [x] 3.1 Add integration checks for listing, filtering, relational selection, creating, updating, and deleting catalog records through Supabase REST; verify constraint failures are returned without partial data.
- [x] 3.2 Document the `/rest/v1` resources, headers, query examples, pagination conventions, relation selects, environment variables, and personal-project access scope in `supabase/README.md` or project documentation; verify every example matches the deployed schema.
- [x] 3.3 Run `npm run typecheck` and `npm run build`, plus the Supabase migration/lint and REST verification commands available in the configured environment; verify the frontend build remains unaffected.
