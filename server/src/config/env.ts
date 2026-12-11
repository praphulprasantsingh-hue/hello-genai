import dotenv from "dotenv";
import path from "node:path";

export interface EnvironmentIssue {
  field: string;
  code: string;
  message: string;
}

export class EnvironmentValidationError extends Error {
  constructor(readonly issues: EnvironmentIssue[]) {
    super("Application environment is invalid.");
    this.name = "EnvironmentValidationError";
  }
}

export interface JiraRuntimeConfiguration {
  baseUrl: string;
  email: string;
  apiToken: string;
}

export interface ApplicationEnvironment {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl: string;
  outputDirectory: string;
  reportTimeZone: string;
  jiraRequestTimeoutMs: number;
  jira: JiraRuntimeConfiguration | null;
  warnings: string[];
}

function addIssue(issues: EnvironmentIssue[], field: string, message: string): void {
  issues.push({ field, code: "INVALID_ENVIRONMENT", message });
}

function parseInteger(
  source: NodeJS.ProcessEnv,
  name: string,
  fallback: number,
  minimum: number,
  maximum: number,
  issues: EnvironmentIssue[],
): number {
  const rawValue = source[name];
  if (!rawValue) return fallback;
  const value = Number(rawValue);
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    addIssue(issues, name, `${name} must be an integer between ${minimum} and ${maximum}.`);
    return fallback;
  }
  return value;
}

export function validateEnvironment(source: NodeJS.ProcessEnv = process.env): ApplicationEnvironment {
  const issues: EnvironmentIssue[] = [];
  const warnings: string[] = [];
  const nodeEnvValue = source.NODE_ENV ?? "development";
  if (!(["development", "test", "production"] as const).includes(nodeEnvValue as "development" | "test" | "production")) {
    addIssue(issues, "NODE_ENV", "NODE_ENV must be development, test, or production.");
  }
  const nodeEnv = ["development", "test", "production"].includes(nodeEnvValue)
    ? nodeEnvValue as ApplicationEnvironment["nodeEnv"]
    : "development";

  const databaseUrl = source.DATABASE_URL?.trim() ?? "";
  if (!databaseUrl) {
    addIssue(issues, "DATABASE_URL", "Set DATABASE_URL to the PostgreSQL connection URL.");
  } else {
    try {
      const parsedDatabaseUrl = new URL(databaseUrl);
      if (!(["postgres:", "postgresql:"] as string[]).includes(parsedDatabaseUrl.protocol)) {
        addIssue(issues, "DATABASE_URL", "DATABASE_URL must use the PostgreSQL protocol.");
      }
    } catch {
      addIssue(issues, "DATABASE_URL", "DATABASE_URL must be a valid PostgreSQL URL.");
    }
  }

  const port = parseInteger(source, "PORT", 3000, 1, 65_535, issues);
  const jiraRequestTimeoutMs = parseInteger(
    source,
    "JIRA_REQUEST_TIMEOUT_MS",
    30_000,
    1_000,
    120_000,
    issues,
  );
  const reportTimeZone = source.REPORT_TIME_ZONE?.trim() || "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone: reportTimeZone });
  } catch {
    addIssue(issues, "REPORT_TIME_ZONE", "REPORT_TIME_ZONE must be a valid IANA time zone.");
  }
  const outputDirectory = source.REPORT_OUTPUT_DIR?.trim() || path.join("work", "reports", "generated");

  const jiraValues = {
    baseUrl: source.JIRA_BASE_URL?.trim() ?? "",
    email: source.JIRA_EMAIL?.trim() ?? "",
    apiToken: source.JIRA_API_TOKEN?.trim() ?? "",
  };
  const hasJiraValue = Object.values(jiraValues).some(Boolean);
  let jira: JiraRuntimeConfiguration | null = null;

  if (!hasJiraValue) {
    if (source.ALLOW_UNCONFIGURED_JIRA !== "true") {
      addIssue(issues, "JIRA_BASE_URL", "Set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN before starting Jira integration.");
      addIssue(issues, "JIRA_EMAIL", "Set JIRA_EMAIL for Jira API authentication.");
      addIssue(issues, "JIRA_API_TOKEN", "Set JIRA_API_TOKEN for Jira API authentication.");
    } else {
      warnings.push("Jira credentials are not configured; Jira operations will remain unavailable.");
    }
  } else {
    if (!jiraValues.baseUrl) addIssue(issues, "JIRA_BASE_URL", "Set JIRA_BASE_URL to the Jira site URL.");
    if (!jiraValues.email) addIssue(issues, "JIRA_EMAIL", "Set JIRA_EMAIL for Jira API authentication.");
    if (!jiraValues.apiToken) addIssue(issues, "JIRA_API_TOKEN", "Set JIRA_API_TOKEN for Jira API authentication.");
    if (jiraValues.baseUrl) {
      try {
        const parsedJiraUrl = new URL(jiraValues.baseUrl);
        if (!["http:", "https:"].includes(parsedJiraUrl.protocol)
          || parsedJiraUrl.username
          || parsedJiraUrl.password
          || parsedJiraUrl.search
          || parsedJiraUrl.hash) {
          addIssue(issues, "JIRA_BASE_URL", "JIRA_BASE_URL must be an HTTP(S) site URL without credentials or query values.");
        } else {
          jiraValues.baseUrl = parsedJiraUrl.origin + parsedJiraUrl.pathname.replace(/\/$/, "");
        }
      } catch {
        addIssue(issues, "JIRA_BASE_URL", "JIRA_BASE_URL must be a valid HTTP(S) URL.");
      }
    }
    if (jiraValues.baseUrl && jiraValues.email && jiraValues.apiToken) jira = jiraValues;
  }

  if (issues.length > 0) throw new EnvironmentValidationError(issues);
  return {
    nodeEnv,
    port,
    databaseUrl,
    outputDirectory,
    reportTimeZone,
    jiraRequestTimeoutMs,
    jira,
    warnings,
  };
}

export function loadEnvironment(): ApplicationEnvironment {
  const envPath = path.resolve(process.cwd(), ".env");
  const loaded = dotenv.config({ path: envPath });
  if (loaded.error && (loaded.error as NodeJS.ErrnoException).code !== "ENOENT") {
    throw new Error("Unable to read the local environment file.");
  }
  return validateEnvironment();
}
