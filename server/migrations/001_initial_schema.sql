CREATE TABLE configurations (
  id UUID PRIMARY KEY,
  current_revision_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE configuration_revisions (
  id UUID PRIMARY KEY,
  configuration_id UUID NOT NULL REFERENCES configurations(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL CHECK (revision > 0),
  settings JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (configuration_id, revision),
  UNIQUE (id, configuration_id)
);

ALTER TABLE configurations
  ADD CONSTRAINT configurations_current_revision_fk
  FOREIGN KEY (current_revision_id, id)
  REFERENCES configuration_revisions(id, configuration_id)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE report_generations (
  id UUID PRIMARY KEY,
  idempotency_key VARCHAR(200) NOT NULL UNIQUE,
  request_hash CHAR(64) NOT NULL,
  configuration_revision_id UUID NOT NULL REFERENCES configuration_revisions(id) ON DELETE RESTRICT,
  state VARCHAR(16) NOT NULL CHECK (state IN ('Queued', 'Running', 'Completed', 'Failed', 'Cancelled')),
  progress SMALLINT NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  cancellation_requested BOOLEAN NOT NULL DEFAULT FALSE,
  attempt_count SMALLINT NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  error_code VARCHAR(80),
  request_id VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  idempotency_expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX report_generations_state_created_idx
  ON report_generations (state, created_at);

CREATE TABLE reports (
  id UUID PRIMARY KEY,
  generation_id UUID NOT NULL UNIQUE REFERENCES report_generations(id) ON DELETE RESTRICT,
  configuration_revision_id UUID NOT NULL REFERENCES configuration_revisions(id) ON DELETE RESTRICT,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  jira_scope TEXT NOT NULL,
  team_name TEXT NOT NULL,
  review_state VARCHAR(20) NOT NULL DEFAULT 'Draft'
    CHECK (review_state IN ('Draft', 'Needs Correction', 'Reviewed')),
  markdown TEXT NOT NULL,
  normalized_snapshot JSONB NOT NULL,
  metadata JSONB NOT NULL,
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (period_end > period_start)
);

CREATE INDEX reports_period_created_idx
  ON reports (period_start, period_end, created_at DESC);
