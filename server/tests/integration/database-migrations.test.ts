import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { closeDatabase, getPool } from "../../src/models/database";
import { applyMigrations, runMigrations } from "../../src/models/migrations";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const migrations = describe.skipIf(!testDatabaseUrl);

migrations("clean and upgrade migration paths", () => {
  afterAll(async () => { await closeDatabase(); });

  it("creates a fresh isolated schema and applies upgrades idempotently", async () => {
    process.env.DATABASE_URL = testDatabaseUrl;
    const client = await getPool().connect();
    const schema = `migration_test_${randomUUID().replace(/-/g, "")}`;
    try {
      await client.query(`CREATE SCHEMA ${schema}`);
      await client.query(`SET search_path TO ${schema}`);
      const cleanRun = await applyMigrations(client);
      expect(cleanRun).toContain("001_initial_schema.sql");
      expect(cleanRun).toContain("004_data_quality_and_scheduler.sql");
      const upgradeRun = await applyMigrations(client);
      expect(upgradeRun).toEqual([]);
      const tables = await client.query<{ table_name: string }>("SELECT table_name FROM information_schema.tables WHERE table_schema=$1", [schema]);
      expect(tables.rows.map((row) => row.table_name)).toContain("data_quality_exceptions");
      expect(tables.rows.map((row) => row.table_name)).toContain("weekly_schedules");
    } finally {
      await client.query("SET search_path TO public");
      await client.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      client.release();
    }
    expect(await runMigrations()).toEqual([]);
  });

  it("rolls back a failed multi-file migration without leaving partial schema state", async () => {
    process.env.DATABASE_URL = testDatabaseUrl;
    const client = await getPool().connect();
    const schema = `migration_rollback_${randomUUID().replace(/-/g, "")}`;
    const directory = await mkdtemp(path.join(tmpdir(), "jira-migration-"));
    try {
      await client.query(`CREATE SCHEMA ${schema}`);
      await client.query(`SET search_path TO ${schema}`);
      await writeFile(path.join(directory, "001_create_fixture.sql"), "CREATE TABLE migration_fixture (id INT PRIMARY KEY);");
      await writeFile(path.join(directory, "002_fail_fixture.sql"), "THIS IS NOT VALID SQL;");
      await client.query("BEGIN");
      let migrationFailed = false;
      try { await applyMigrations(client, directory); await client.query("COMMIT"); }
      catch { migrationFailed = true; await client.query("ROLLBACK"); }
      expect(migrationFailed).toBe(true);
      const tables = await client.query<{ table_name: string }>("SELECT table_name FROM information_schema.tables WHERE table_schema=$1", [schema]);
      expect(tables.rows.map((row) => row.table_name)).not.toContain("migration_fixture");
      expect(tables.rows.map((row) => row.table_name)).not.toContain("schema_migrations");
    } finally {
      await client.query("SET search_path TO public");
      await client.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      client.release();
      await rm(directory, { recursive: true, force: true });
    }
  });
});
