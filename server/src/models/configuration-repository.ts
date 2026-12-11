import { randomUUID } from "node:crypto";
import { query, withTransaction } from "./database";

export interface ConfigurationRevision {
  id: string;
  configurationId: string;
  revision: number;
  settings: Record<string, unknown>;
  createdAt: Date;
}

interface ConfigurationRow {
  id: string;
  configuration_id: string;
  revision: number;
  settings: Record<string, unknown>;
  created_at: Date;
}

export class ConfigurationNotFoundError extends Error {
  readonly status = 404;
  readonly code = "CONFIGURATION_NOT_FOUND";
  constructor() {
    super("Configuration was not found.");
    this.name = "ConfigurationNotFoundError";
  }
}

export class ConfigurationConflictError extends Error {
  readonly status = 409;
  readonly code = "CONFIGURATION_VERSION_CONFLICT";
  constructor() {
    super("Configuration changed since it was read.");
    this.name = "ConfigurationConflictError";
  }
}

export interface ConfigurationRepository {
  getActive(): Promise<ConfigurationRevision | null>;
  createInitial(settings: Record<string, unknown>): Promise<ConfigurationRevision>;
  update(expectedRevision: number, settings: Record<string, unknown>): Promise<ConfigurationRevision>;
  delete(configurationId: string): Promise<boolean>;
}

function mapRow(row: ConfigurationRow): ConfigurationRevision {
  return {
    id: row.id,
    configurationId: row.configuration_id,
    revision: row.revision,
    settings: row.settings,
    createdAt: row.created_at,
  };
}

export class PostgresConfigurationRepository implements ConfigurationRepository {
  async getActive(): Promise<ConfigurationRevision | null> {
    const result = await query<ConfigurationRow>(`
      SELECT r.id, r.configuration_id, r.revision, r.settings, r.created_at
      FROM configurations c
      JOIN configuration_revisions r ON r.id = c.current_revision_id
      ORDER BY c.updated_at DESC, c.id
      LIMIT 1
    `);
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }

  async createInitial(settings: Record<string, unknown>): Promise<ConfigurationRevision> {
    return withTransaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(914235, 2)");
      const current = await client.query("SELECT id FROM configurations LIMIT 1 FOR UPDATE");
      if (current.rows.length) throw new ConfigurationConflictError();
      const configurationId = randomUUID();
      const revisionId = randomUUID();
      await client.query(
        "INSERT INTO configurations (id) VALUES ($1)",
        [configurationId],
      );
      const inserted = await client.query<ConfigurationRow>(`
        INSERT INTO configuration_revisions (id, configuration_id, revision, settings)
        VALUES ($1, $2, 1, $3)
        RETURNING id, configuration_id, revision, settings, created_at
      `, [revisionId, configurationId, settings]);
      await client.query(
        "UPDATE configurations SET current_revision_id = $1, updated_at = NOW() WHERE id = $2",
        [revisionId, configurationId],
      );
      return mapRow(inserted.rows[0]);
    });
  }

  async update(
    expectedRevision: number,
    settings: Record<string, unknown>,
  ): Promise<ConfigurationRevision> {
    return withTransaction(async (client) => {
      const current = await client.query<ConfigurationRow>(`
        SELECT r.id, r.configuration_id, r.revision, r.settings, r.created_at
        FROM configurations c
        JOIN configuration_revisions r ON r.id = c.current_revision_id
        ORDER BY c.updated_at DESC, c.id
        LIMIT 1
        FOR UPDATE OF c
      `);
      const active = current.rows[0];
      if (!active) throw new ConfigurationNotFoundError();
      if (active.revision !== expectedRevision) throw new ConfigurationConflictError();

      const revisionId = randomUUID();
      const inserted = await client.query<ConfigurationRow>(`
        INSERT INTO configuration_revisions (id, configuration_id, revision, settings)
        VALUES ($1, $2, $3, $4)
        RETURNING id, configuration_id, revision, settings, created_at
      `, [revisionId, active.configuration_id, active.revision + 1, settings]);
      await client.query(
        "UPDATE configurations SET current_revision_id = $1, updated_at = NOW() WHERE id = $2",
        [revisionId, active.configuration_id],
      );
      return mapRow(inserted.rows[0]);
    });
  }

  async delete(configurationId: string): Promise<boolean> {
    const result = await query(
      "DELETE FROM configurations WHERE id = $1",
      [configurationId],
    );
    return result.rowCount === 1;
  }
}
