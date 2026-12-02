<critical>
- Use Yarn workspaces and keep `yarn.lock` synchronized with dependency changes.
- Use Oxlint and Oxfmt as the only linting and formatting tools. Their root config files extend the `@boringnode/tooling` presets; override rules there instead of adding local plugins.
- Treat `apps/web/.adonisjs/` and `apps/web/types/db.ts` as generated code. Regenerate them through Adonis or `yarn workspace @boilerplate/web db:codegen`.
- Keep delivery dependencies pointing from `apps/web/app` to `apps/web/src`; application modules never import from `app`.
</critical>

## Architecture

Architecture: read [the application architecture](docs/architecture/application.md) before adding or refactoring controllers, Actions, Queries, repositories, domain objects, jobs, or capability boundaries.

Inertia: read [the Inertia conventions](docs/architecture/inertia.md) before changing controllers, pages, props, forms, or the Inertia middleware.

Domain language: read [the glossary](CONTEXT.md) before naming or changing domain concepts.

Use Kysely with Postgres for persistence. Keep database invariants in migrations and persistence mapping inside repositories. Prefer explicit read models for non-trivial reads and domain objects for command paths that enforce business rules.

## Migrations

- Create each migration with `node ace make:migration <name>` from `apps/web`, so its file name starts with the time it was created. To change what a migration does before it is merged, keep the timestamp and rename only the words after it.
- The migrator runs every pending migration in name order, even one older than a migration already applied, so migrations from parallel branches may run in a different order on each database and must not depend on each other.
- Migrations are append-only: once a migration is on `main`, leave it unchanged. Change the schema with a new migration that also brings the existing rows to the new shape.
- A migration runs while the previous release still serves. Keep the schema readable and writable by it: add a table, or a column that is nullable or has a default, and drop what it uses one release later. Rename nothing in place: add the new name, and drop the old one once no running release uses it.

## Design system

Read [the design system guide](docs/agents/design-system.md) before changing `packages/design-system` or extracting UI from an Inertia page.

## Verification

Run `yarn lint`, `yarn format`, `yarn typecheck`, and `yarn test` before committing. Tests run against the `DATABASE_URL` of `apps/web/.env.test`; the runner migrates it, and a test group that writes to it calls `truncateDatabase()` from `#tests/database_test_utils` in `group.each.setup`. Functional tests use the Japa api client, which follows no redirect and sends a CSRF token. Custom lint rules come from `@boringnode/tooling` under the `boringnode/` and `anti-slop/` namespaces; its README lists them. Disable one only at a genuine boundary, locally, with a comment explaining why. Type assertions need a nearby `SAFETY:` comment naming the checked invariant. Use Conventional Commits.
