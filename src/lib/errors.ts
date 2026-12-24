export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INTEGRATION_UNAVAILABLE"
  | "DATABASE_ERROR"
  | "INTERNAL_ERROR";

export interface SafeClientError {
  code: ErrorCode;
  message: string;
  requestId?: string;
  details?: Record<string, string[]>;
}

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: SafeClientError };

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly exposeMessage: boolean;
  public readonly moduleName?: string;
  public readonly details?: Record<string, string[]>;

  constructor(params: {
    code: ErrorCode;
    message: string;
    statusCode: number;
    exposeMessage?: boolean;
    moduleName?: string;
    details?: Record<string, string[]>;
    cause?: unknown;
  }) {
    super(params.message, params.cause ? { cause: params.cause } : undefined);
    this.name = new.target.name;
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.exposeMessage = params.exposeMessage ?? true;
    this.moduleName = params.moduleName;
    this.details = params.details;
  }
}

export class ValidationError extends AppError {
  constructor(
    message = "Please review the submitted fields and try again.",
    details?: Record<string, string[]>,
    moduleName?: string
  ) {
    super({
      code: "VALIDATION_ERROR",
      message,
      statusCode: 400,
      exposeMessage: true,
      details,
      moduleName,
    });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Please sign in to continue.", moduleName?: string) {
    super({
      code: "UNAUTHORIZED",
      message,
      statusCode: 401,
      exposeMessage: true,
      moduleName,
    });
  }
}

export class ForbiddenError extends AppError {
  constructor(
    message = "You do not have permission to perform this action.",
    moduleName?: string
  ) {
    super({
      code: "FORBIDDEN",
      message,
      statusCode: 403,
      exposeMessage: true,
      moduleName,
    });
  }
}

export class NotFoundError extends AppError {
  constructor(message = "The requested record was not found.", moduleName?: string) {
    super({
      code: "NOT_FOUND",
      message,
      statusCode: 404,
      exposeMessage: true,
      moduleName,
    });
  }
}

export class ConflictError extends AppError {
  constructor(
    message = "This operation conflicts with an existing record.",
    moduleName?: string
  ) {
    super({
      code: "CONFLICT",
      message,
      statusCode: 409,
      exposeMessage: true,
      moduleName,
    });
  }
}

export class IntegrationUnavailableError extends AppError {
  constructor(
    message = "This external service is currently unavailable. Please try again shortly.",
    moduleName?: string,
    cause?: unknown
  ) {
    super({
      code: "INTEGRATION_UNAVAILABLE",
      message,
      statusCode: 503,
      exposeMessage: true,
      moduleName,
      cause,
    });
  }
}

export class DatabaseError extends AppError {
  constructor(
    message = "Database operation failed.",
    moduleName?: string,
    cause?: unknown
  ) {
    super({
      code: "DATABASE_ERROR",
      message,
      statusCode: 500,
      exposeMessage: false,
      moduleName,
      cause,
    });
  }
}

export function toSafeClientError(
  err: unknown,
  requestId?: string
): SafeClientError {
  if (err instanceof AppError) {
    return {
      code: err.code,
      message: err.exposeMessage
        ? err.message
        : "We could not complete this request right now. Please try again.",
      requestId,
      details: err.details,
    };
  }

  return {
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred. Please try again.",
    requestId,
  };
}
