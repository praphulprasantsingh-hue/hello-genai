CREATE TABLE jira_issues (
  id UUID PRIMARY KEY,
  jira_key TEXT NOT NULL UNIQUE,
  source_url TEXT,
  normalized JSONB NOT NULL,
  source_retrieved_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE jira_sprints (
  jira_sprint_id BIGINT PRIMARY KEY,
  board_id BIGINT NOT NULL,
  sprint JSONB NOT NULL,
  retrieved_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE jira_milestones (
  id UUID PRIMARY KEY,
  source_identifier TEXT NOT NULL UNIQUE,
  milestone JSONB NOT NULL,
  retrieved_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE source_snapshots (
  id UUID PRIMARY KEY,
  report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_url TEXT,
  request_id TEXT,
  response_status INTEGER,
  retrieval_started_at TIMESTAMPTZ NOT NULL,
  retrieval_ended_at TIMESTAMPTZ,
  partial BOOLEAN NOT NULL DEFAULT FALSE,
  record_count INTEGER NOT NULL DEFAULT 0 CHECK (record_count >= 0),
  normalized_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  warning_summary TEXT
);
CREATE TABLE report_issues (
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  issue_id UUID NOT NULL REFERENCES jira_issues(id) ON DELETE RESTRICT,
  section TEXT NOT NULL,
  inclusion_reason TEXT NOT NULL,
  sort_position INTEGER NOT NULL,
  source_status TEXT NOT NULL CHECK (source_status IN ('complete','partial','unavailable','no-data')),
  PRIMARY KEY (report_id, issue_id, section)
);
CREATE TABLE report_milestones (
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  milestone_id UUID NOT NULL REFERENCES jira_milestones(id) ON DELETE RESTRICT,
  section TEXT NOT NULL DEFAULT 'milestones',
  sort_position INTEGER NOT NULL,
  source_status TEXT NOT NULL CHECK (source_status IN ('complete','partial','unavailable','no-data')),
  PRIMARY KEY (report_id, milestone_id)
);
