import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDatabase, query, withTransaction } from "../../src/models/database";
import { runMigrations } from "../../src/models/migrations";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const databaseTests = describe.skipIf(!testDatabaseUrl);

databaseTests("PostgreSQL migration and transaction behavior", () => {
  beforeAll(async () => {
    process.env.DATABASE_URL = testDatabaseUrl;
    await runMigrations();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it("runs migrations idempotently and records the initial schema", async () => {
    expect(await runMigrations()).toEqual([]);
    const result = await query<{ migration_name: string }>(
      "SELECT migration_name FROM schema_migrations ORDER BY migration_name",
    );
    expect(result.rows.map((row) => row.migration_name)).toContain("001_initial_schema.sql");

    const constraints = await query<{ table_name: string; constraint_type: string }>(`
      SELECT table_name, constraint_type
      FROM information_schema.table_constraints
      WHERE table_schema = current_schema()
        AND table_name IN ('configurations', 'configuration_revisions', 'reports', 'report_generations')
    `);
    const types = new Set(constraints.rows.map((row) => row.constraint_type));
    expect(types).toEqual(new Set(["PRIMARY KEY", "FOREIGN KEY", "UNIQUE", "CHECK"]));
  });

  it("commits successful transactions and releases clients after rollback", async () => {
    await expect(withTransaction(async (client) => {
      const result = await client.query<{ value: number }>("SELECT 7 AS value");
      return result.rows[0].value;
    })).resolves.toBe(7);

    await expect(withTransaction(async (client) => {
      await client.query("SELECT 1");
      throw new Error("transaction fixture failure");
    })).rejects.toThrow("transaction fixture failure");

    const afterRollback = await query<{ value: number }>("SELECT 11 AS value");
    expect(afterRollback.rows[0].value).toBe(11);
  });

  it("surfaces database query errors without retaining a checked-out client", async () => {
    await expect(withTransaction(async (client) => {
      await client.query("SELECT * FROM table_that_does_not_exist");
    })).rejects.toThrow();

    const result = await query<{ value: number }>("SELECT 13 AS value");
    expect(result.rows[0].value).toBe(13);
  });
});
