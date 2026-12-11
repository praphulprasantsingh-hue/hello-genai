import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { closeDatabase, getPool, withTransaction } from "./database";
import type { PoolClient } from "pg";

const migrationsDirectory = path.resolve(__dirname, "../../migrations");

export async function applyMigrations(client: Pick<PoolClient, "query">, directory = migrationsDirectory): Promise<string[]> {
  const migrationFiles = (await readdir(directory))
    .filter((file) => /^\d+_[a-z0-9_-]+\.sql$/i.test(file))
    .sort();

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        migration_name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const applied = await client.query<{ migration_name: string }>(
      "SELECT migration_name FROM schema_migrations",
    );
    const appliedNames = new Set(applied.rows.map((row) => row.migration_name));
    const executed: string[] = [];

    for (const file of migrationFiles) {
      if (appliedNames.has(file)) continue;
      const sql = await readFile(path.join(directory, file), "utf8");
      await client.query(sql);
      await client.query(
        "INSERT INTO schema_migrations (migration_name) VALUES ($1)",
        [file],
      );
      executed.push(file);
    }

  return executed;
}

export async function runMigrations(): Promise<string[]> {
  return withTransaction(async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(914235, 3)");
    return applyMigrations(client);
  });
}

async function main(): Promise<void> {
  try {
    const executed = await runMigrations();
    process.stdout.write(
      executed.length > 0
        ? `Applied migrations: ${executed.join(", ")}\n`
        : "Database schema is up to date.\n",
    );
  } finally {
    await closeDatabase();
  }
}

if (require.main === module) {
  void main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Unknown migration error.";
    process.stderr.write(`Database migration failed: ${message}\n`);
    process.exitCode = 1;
  });
}
