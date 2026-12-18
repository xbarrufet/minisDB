# Design

## Context

The catalog tables are already deployed in Supabase and the frontend has a nullable `supabase-js` client in `src/lib/supabase.ts`. There is no custom API server or existing RLS policy model. See `proposal.md` for motivation and `specs/catalog-rest-access/spec.md` for the external contract.

## Goals / Non-Goals

**Goals:**

- Use Supabase's generated `/rest/v1` resources as the catalog API.
- Provide a simple shared catalog for the personal project without adding an application authorization layer.
- Document predictable query patterns for list screens, detail screens, and nested loadouts/labels.
- Keep the browser limited to the publishable key and configured Supabase URL.

**Non-Goals:**

- Creating a custom Express/Fastify API, Edge Function, or separate backend service.
- Adding per-user ownership or tenant isolation; the catalog is initially shared among authorized users.
- Implementing a full import workflow or game-specific list-building rules.

## Decisions

### Use generated PostgREST resources

Expose the existing tables through Supabase's REST endpoint and use `supabase-js` for application calls. This avoids duplicating CRUD logic in a custom API. Database constraints remain the source of truth for relationships and validation.

### Defer authorization

Do not add RLS, authentication, sessions, or role management in this personal-project change. Supabase REST access will rely on the current project configuration and database constraints. Authorization can be introduced later without changing the table-oriented client contract.

### Keep relation queries explicit

Document PostgREST selects for unit details, labels, faction-node relationships, and nested loadouts. List queries use field filters, ordering, `limit`/`offset`, and count preferences. The client layer will wrap these calls so UI code does not depend on raw URL construction.

### Use database errors as API errors

Do not duplicate uniqueness or foreign-key checks in the client. Map Supabase error codes to a small application error type for display and logging, while preserving the original constraint information for diagnostics.

### Keep the REST surface table-oriented

The initial API exposes table resources rather than inventing endpoint names such as `/units/:id/loadouts`. Nested data is retrieved with PostgREST relational selection; custom RPC functions are deferred until a query cannot be expressed safely or efficiently through the generated API.

## Risks / Trade-offs

- [Risk] Without RLS or authentication, anyone who can use the configured public endpoint may be able to read or mutate catalog data. → Mitigation: accept this trade-off for the personal project and create a separate security change before sharing the application broadly.
- [Risk] Generated REST names and relation shapes are coupled to table names and foreign keys. → Mitigation: document the schema as the API contract and add integration queries for the main screens.
- [Risk] Offset pagination can become less stable while imports modify data. → Mitigation: order by stable identifiers and introduce cursor/keyset queries later if the catalog grows substantially.
- [Risk] The catalog is shared and has no per-user ownership. → Mitigation: keep the API scoped to the personal project and defer ownership/roles to a later change.

## Migration Plan

1. Add a small TypeScript catalog client using the existing Supabase client.
2. Verify REST reads, relation selects, inserts, updates, deletes, and constraint errors with the configured Supabase project.
3. Document environment setup and the intentionally unrestricted personal-project scope.
4. Roll back by removing the client layer and its documentation; preserve the already-deployed schema migration.

## Open Questions

None for the initial personal-project API. Authentication, RLS, per-user ownership, and role-specific permissions can be introduced as a separate change if the project becomes shared.
