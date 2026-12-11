import { query, withTransaction } from "./database";

export type GenerationState = "Queued" | "Running" | "Completed" | "Failed" | "Cancelled";

export interface ReportGeneration {
  id: string;
  idempotencyKey: string;
  requestHash: string;
  configurationRevisionId: string;
  state: GenerationState;
  progress: number;
  cancellationRequested: boolean;
  attemptCount: number;
  errorCode: string | null;
  requestId: string | null;
  createdAt: Date;
  updatedAt: Date;
  idempotencyExpiresAt: Date;
  periodStart: string;
  periodEnd: string;
}

export interface NewGeneration {
  id: string;
  idempotencyKey: string;
  requestHash: string;
  configurationRevisionId: string;
  requestId: string | null;
  idempotencyExpiresAt: Date;
  periodStart?: string;
  periodEnd?: string;
}

interface GenerationRow {
  id: string;
  idempotency_key: string;
  request_hash: string;
  configuration_revision_id: string;
  state: GenerationState;
  progress: number;
  cancellation_requested: boolean;
  attempt_count: number;
  error_code: string | null;
  request_id: string | null;
  created_at: Date;
  updated_at: Date;
  idempotency_expires_at: Date;
  period_start: string | null;
  period_end: string | null;
}

export class IdempotencyConflictError extends Error {
  readonly status = 409;
  readonly code = "IDEMPOTENCY_CONFLICT";
  constructor() {
    super("The idempotency key was already used for a different request.");
    this.name = "IdempotencyConflictError";
  }
}

const generationColumns = `id, idempotency_key, request_hash,
  configuration_revision_id, state, progress, cancellation_requested,
  attempt_count, error_code, request_id, created_at, updated_at,
  idempotency_expires_at, period_start, period_end`;

function mapGeneration(row: GenerationRow): ReportGeneration {
  return {
    id: row.id,
    idempotencyKey: row.idempotency_key,
    requestHash: row.request_hash,
    configurationRevisionId: row.configuration_revision_id,
    state: row.state,
    progress: row.progress,
    cancellationRequested: row.cancellation_requested,
    attemptCount: row.attempt_count,
    errorCode: row.error_code,
    requestId: row.request_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    idempotencyExpiresAt: row.idempotency_expires_at,
    periodStart: row.period_start ?? "",
    periodEnd: row.period_end ?? "",
  };
}

export interface GenerationRepository {
  create(input: NewGeneration): Promise<{ generation: ReportGeneration; created: boolean }>;
  findById(id: string): Promise<ReportGeneration | null>;
  transition(id: string, expected: GenerationState[], next: GenerationState, progress?: number): Promise<boolean>;
  requestCancellation(id: string): Promise<boolean>;
  delete(id: string): Promise<boolean>;
}

export class PostgresGenerationRepository implements GenerationRepository {
  async create(input: NewGeneration): Promise<{ generation: ReportGeneration; created: boolean }> {
    if (input.idempotencyKey.length > 200) throw new IdempotencyConflictError();
    return withTransaction(async (client) => {
      await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [input.idempotencyKey]);
      const existing = await client.query<GenerationRow>(`SELECT ${generationColumns} FROM report_generations WHERE idempotency_key=$1 FOR UPDATE`, [input.idempotencyKey]);
      const row = existing.rows[0];
      if (row && row.idempotency_expires_at > new Date()) {
        if (row.request_hash !== input.requestHash) throw new IdempotencyConflictError();
        return { generation: mapGeneration(row), created: false };
      }
      if (row) await client.query("UPDATE report_generations SET idempotency_key=LEFT(idempotency_key,140)||'#expired:'||id::text WHERE id=$1", [row.id]);
      const inserted = await client.query<GenerationRow>(`
        INSERT INTO report_generations (id,idempotency_key,request_hash,configuration_revision_id,state,request_id,idempotency_expires_at,period_start,period_end)
        VALUES ($1,$2,$3,$4,'Queued',$5,$6,$7,$8) RETURNING ${generationColumns}
      `, [input.id,input.idempotencyKey,input.requestHash,input.configurationRevisionId,input.requestId,input.idempotencyExpiresAt,input.periodStart ?? null,input.periodEnd ?? null]);
      return { generation: mapGeneration(inserted.rows[0]), created: true };
    });
  }

  async findById(id: string): Promise<ReportGeneration | null> {
    const result = await query<GenerationRow>(`
      SELECT ${generationColumns} FROM report_generations WHERE id = $1
    `, [id]);
    return result.rows[0] ? mapGeneration(result.rows[0]) : null;
  }

  async transition(
    id: string,
    expected: GenerationState[],
    next: GenerationState,
    progress?: number,
  ): Promise<boolean> {
    const result = await query(`
      UPDATE report_generations
      SET state = $1::text,
          progress = COALESCE($2, progress),
          updated_at = NOW(),
          attempt_count = attempt_count + CASE WHEN $1::text = 'Running' THEN 1 ELSE 0 END
      WHERE id = $3 AND state = ANY($4::varchar[])
    `, [next, progress ?? null, id, expected]);
    return result.rowCount === 1;
  }

  async requestCancellation(id: string): Promise<boolean> {
    const result = await query(`
      UPDATE report_generations
      SET cancellation_requested = TRUE, updated_at = NOW()
      WHERE id = $1 AND state IN ('Queued', 'Running')
    `, [id]);
    return result.rowCount === 1;
  }

  async delete(id: string): Promise<boolean> {
    const result = await query("DELETE FROM report_generations WHERE id = $1", [id]);
    return result.rowCount === 1;
  }
}
