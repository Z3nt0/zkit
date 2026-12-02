---
paths:
  - "**/*.sql"
  - "**/Migrations/**"
  - "**/migrations/**"
  - "**/Persistence/**"
  - "**/Configurations/**"
  - "**/Entities/**"
  - "**/*DbContext.cs"
  - "**/*.prisma"
  - "**/drizzle/**"
---

# Database

## Schema Design

Prefer normalized relational design unless denormalization has a demonstrated
reason and a stated consistency strategy.

Use foreign keys, unique constraints, check constraints, appropriate indexes, and
explicit nullable semantics. Critical invariants belong in the database, not only
in application validation. The database is the last line that actually holds.

Do not duplicate hierarchy IDs into junction tables merely to avoid joins unless
there is a measured performance requirement and a plan for keeping them consistent.

Naming is snake_case for tables and columns. Map to language conventions at the
persistence boundary.

## Types

- Money: `numeric`, never `float8`. Store the currency code alongside the amount.
- Timestamps: `timestamptz`, stored in UTC.
- Identifiers: be consistent within a schema. Do not mix `uuid` and `bigint`
  primary keys arbitrarily.
- Prefer explicit `NOT NULL` with a default over nullable columns that every query
  has to coalesce.

## Indexes

Add indexes for real access patterns, verified against actual queries. Every
foreign key used in a join or filter needs one. Composite index column order
follows the query's filter order.

An unused index is write cost with no read benefit. Remove it.

## Schema Ownership

Code-first, always. The schema is defined by entities plus their configurations and
evolved through versioned migrations. Never hand-author tables, and never scaffold
entities from an existing database.

A database owned by another team or system is an external contract: read it, map it
at the boundary, and keep it out of this project's model. That is integration, not
database-first development.

## Migrations

Treat a generated migration as a draft, never as a finished artifact.

1. Read every generated migration before it runs anywhere.
2. Check for destructive operations: dropped columns, dropped tables, type changes
   that rebuild a table.
3. Check for locking. On PostgreSQL, a table rewrite takes `ACCESS EXCLUSIVE` and
   will take the API down on a large table.
4. Create indexes on large tables with `CONCURRENTLY`, outside a transaction.
5. Rename columns with expand and contract: add the new column, backfill, switch
   reads, then drop the old one in a later migration.
6. Backfills are their own migration, batched, not a single statement over the
   whole table.

Never use automatic schema synchronization against a shared or production database.
`EnsureCreated`, migrate-on-startup, and `synchronize: true` are for throwaway local
work only; they bypass the review that migrations exist to force.

Never edit a migration that has already been applied to a shared environment. Add a
new one.

Migrations are reviewed with the same seriousness as application code, because they
are the change that cannot be rolled back by redeploying.
