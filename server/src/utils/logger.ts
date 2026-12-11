type LogFields = Record<string, unknown>;
type LogLevel = "info" | "warn" | "error";

const sensitiveField = /authorization|token|password|secret|email|account.?id/i;
const secretValue = /\b(?:basic|bearer)\s+[a-z0-9+/=._-]+/gi;
const keyValueSecret = /((?:token|password|secret|email)\s*[=:]\s*)[^\s,;]+/gi;

function redactValue(value: unknown, key = ""): unknown {
  if (sensitiveField.test(key)) return "[REDACTED]";
  if (typeof value === "string") {
    return value.replace(secretValue, "[REDACTED]").replace(keyValueSecret, "$1[REDACTED]");
  }
  if (Array.isArray(value)) return value.map((item) => redactValue(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        redactValue(childValue, childKey),
      ]),
    );
  }
  return value;
}

export function formatLogRecord(level: LogLevel, message: string, fields: LogFields = {}): string {
  const safeMessage = String(redactValue(message));
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message: safeMessage,
    ...redactValue(fields) as LogFields,
  });
}

function write(level: LogLevel, message: string, fields?: LogFields): void {
  process.stdout.write(`${formatLogRecord(level, message, fields)}\n`);
}

export const logger = {
  info: (message: string, fields?: LogFields): void => write("info", message, fields),
  warn: (message: string, fields?: LogFields): void => write("warn", message, fields),
  error: (message: string, fields?: LogFields): void => write("error", message, fields),
};
