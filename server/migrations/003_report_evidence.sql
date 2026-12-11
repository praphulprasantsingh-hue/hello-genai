CREATE TABLE report_kpis (
  id UUID PRIMARY KEY,
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  kpi_type TEXT NOT NULL,
  value NUMERIC,
  availability TEXT NOT NULL CHECK (availability IN ('available','partial','unavailable','no-data')),
  source_period JSONB NOT NULL,
  sprint_id BIGINT REFERENCES jira_sprints(jira_sprint_id) ON DELETE SET NULL,
  calculation_rule_version TEXT NOT NULL,
  calculated_at TIMESTAMPTZ NOT NULL,
  CHECK (availability = 'available' OR value IS NULL)
);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS snapshot_hash CHAR(64);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS reviewer_label TEXT;
ALTER TABLE reports ADD COLUMN IF NOT EXISTS rag_status TEXT CHECK (rag_status IN ('Red','Amber','Green','Not enough data'));
ALTER TABLE reports ADD COLUMN IF NOT EXISTS source_availability JSONB NOT NULL DEFAULT '[]'::jsonb;
CREATE OR REPLACE FUNCTION prevent_report_snapshot_mutation() RETURNS trigger AS $$
BEGIN
  IF NEW.normalized_snapshot IS DISTINCT FROM OLD.normalized_snapshot
    OR NEW.configuration_revision_id IS DISTINCT FROM OLD.configuration_revision_id
    OR NEW.period_start IS DISTINCT FROM OLD.period_start
    OR NEW.period_end IS DISTINCT FROM OLD.period_end
    OR NEW.jira_scope IS DISTINCT FROM OLD.jira_scope THEN
    RAISE EXCEPTION 'Generated report source snapshots are immutable';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER reports_snapshot_immutable
BEFORE UPDATE OF normalized_snapshot, configuration_revision_id, period_start, period_end, jira_scope
ON reports FOR EACH ROW EXECUTE FUNCTION prevent_report_snapshot_mutation();
