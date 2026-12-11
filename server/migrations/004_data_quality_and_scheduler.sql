CREATE TABLE data_quality_exceptions (
  id UUID PRIMARY KEY,
  report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
  exception_type TEXT NOT NULL CHECK (exception_type IN ('missing-field','partial-response','source-failure','invalid-mapping')),
  affected_section TEXT NOT NULL,
  source_type TEXT NOT NULL,
  source_identifier TEXT,
  field_name TEXT,
  message TEXT NOT NULL CHECK (message !~* '(authorization:|bearer[[:space:]]|api.?token|password=)'),
  severity TEXT NOT NULL CHECK (severity IN ('info','warning','error')),
  resolution_status TEXT NOT NULL DEFAULT 'open' CHECK (resolution_status IN ('open','resolved','ignored')),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);
CREATE INDEX data_quality_exceptions_report_idx ON data_quality_exceptions(report_id, detected_at DESC);
CREATE TABLE weekly_schedules (
  id UUID PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  local_time TIME NOT NULL,
  time_zone TEXT NOT NULL,
  next_run_at TIMESTAMPTZ,
  last_run_at TIMESTAMPTZ,
  locked_until TIMESTAMPTZ,
  missed_runs JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE report_generations ADD COLUMN IF NOT EXISTS report_id UUID REFERENCES reports(id) ON DELETE SET NULL;
ALTER TABLE report_generations ADD COLUMN IF NOT EXISTS period_start DATE;
ALTER TABLE report_generations ADD COLUMN IF NOT EXISTS period_end DATE;
CREATE UNIQUE INDEX weekly_schedules_singleton_idx ON weekly_schedules ((true));
INSERT INTO weekly_schedules (id, day_of_week, local_time, time_zone)
VALUES ('00000000-0000-4000-8000-000000000001', 1, '09:00', 'UTC') ON CONFLICT DO NOTHING;
