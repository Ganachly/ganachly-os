export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogContext {
  operation?: string;
  requestId?: string;
  businessId?: string;
  userId?: string;
  [key: string]: unknown;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  operation?: string;
  requestId?: string;
  businessId?: string;
  userId?: string;
  meta?: Record<string, unknown>;
}

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const SENSITIVE_KEY_PATTERN =
  /(password|passwd|secret|token|authorization|cookie|apikey|api_key|key|cvv|card|service_role)/i;

export function redactSensitiveData(value: unknown, depth = 0): unknown {
  if (depth > 5) return "[TRUNCATED]";
  if (value === null || value === undefined) return value;

  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1));
  }

  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactSensitiveData(v, depth + 1);
      }
    }
    return out;
  }

  return value;
}

function getConfiguredLevel(): LogLevel {
  const raw = (process.env.LOG_LEVEL ?? "info").toLowerCase();
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") {
    return raw;
  }
  return "info";
}

function emit(
  level: LogLevel,
  moduleName: string,
  message: string,
  context?: LogContext
): void {
  if (LEVEL_WEIGHT[level] < LEVEL_WEIGHT[getConfiguredLevel()]) {
    return;
  }

  const { operation, requestId, businessId, userId, ...rest } = context ?? {};
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    module: moduleName,
    message,
    ...(operation ? { operation } : {}),
    ...(requestId ? { requestId } : {}),
    ...(businessId ? { businessId } : {}),
    ...(userId ? { userId } : {}),
    ...(Object.keys(rest).length > 0
      ? { meta: redactSensitiveData(rest) as Record<string, unknown> }
      : {}),
  };

  const payload = JSON.stringify(entry);
  if (level === "error") {
    console.error(payload);
  } else if (level === "warn") {
    console.warn(payload);
  } else {
    console.log(payload);
  }
}

export interface ModuleLogger {
  debug(message: string, context?: LogContext): void;
  info(message: string, context?: LogContext): void;
  warn(message: string, context?: LogContext): void;
  error(message: string, context?: LogContext): void;
}

export function createModuleLogger(moduleName: string): ModuleLogger {
  return {
    debug: (message, context) => emit("debug", moduleName, message, context),
    info: (message, context) => emit("info", moduleName, message, context),
    warn: (message, context) => emit("warn", moduleName, message, context),
    error: (message, context) => emit("error", moduleName, message, context),
  };
}
