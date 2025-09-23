export enum ApiErrorCode {
  // Authentication & Authorization
  AUTH_FAILED = 'AUTH_FAILED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  UNAUTHORIZED = 'UNAUTHORIZED',

  // Validation & Request
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_PARAMETERS = 'INVALID_PARAMETERS',
  INVALID_REQUEST = 'INVALID_REQUEST',

  // Resources
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  RESOURCE_EXISTS = 'RESOURCE_EXISTS',

  // Server & Database
  SERVER_ERROR = 'SERVER_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',

  // Network & External
  CONNECTION_ERROR = 'CONNECTION_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',

  // State & Operations
  INVALID_STATE = 'INVALID_STATE',
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: ApiErrorCode;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    message: any;
  };
}

export abstract class BaseError extends Error {
  public abstract readonly statusCode: number;
  public abstract readonly code: ApiErrorCode;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
    };
  }
}

export class JsonSuccess<T> {
  constructor(
    public readonly data: T,
    public readonly statusCode: number = 200
  ) {}
}

export class AuthError extends BaseError {
  public readonly statusCode = 401;
  public readonly code = ApiErrorCode.AUTH_FAILED;
}

export class ForbiddenError extends BaseError {
  public readonly statusCode = 403;
  public readonly code = ApiErrorCode.AUTH_FAILED;
}

export class ValidationError extends BaseError {
  public readonly statusCode = 400;
  public readonly code = ApiErrorCode.VALIDATION_ERROR;

  constructor(
    message: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    public readonly data?: any
  ) {
    super(message);
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      statusCode: this.statusCode,
      ...(this.data && { data: this.data }),
    };
  }
}

export class NotFoundError extends BaseError {
  public readonly statusCode = 404;
  public readonly code = ApiErrorCode.RESOURCE_NOT_FOUND;
}

export class BadRequestError extends BaseError {
  public readonly statusCode = 400;
  public readonly code = ApiErrorCode.INVALID_REQUEST;
}

export class ServerError extends BaseError {
  public readonly statusCode = 500;
  public readonly code = ApiErrorCode.SERVER_ERROR;
}
