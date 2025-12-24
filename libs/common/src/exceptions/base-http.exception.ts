import { HttpException, HttpStatus } from '@nestjs/common';

export interface BaseHttpExceptionOptions {
  /**
   * Whether this error has been handled by the application
   * @default true
   */
  handled?: boolean;

  /**
   * Whether to report this error to Bugsnag
   * @default false
   */
  reportToBugsnag?: boolean;

  /**
   * Additional metadata to include with the error
   */
  metadata?: Record<string, any>;

  /**
   * The underlying cause of this error
   */
  cause?: Error;
}

export class BaseHttpException extends HttpException {
  public readonly handled: boolean;
  public readonly reportToBugsnag: boolean;
  public readonly metadata?: Record<string, any>;

  constructor(
    message: string,
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    options: BaseHttpExceptionOptions = {},
  ) {
    const {
      handled = true,
      reportToBugsnag = false,
      metadata,
      cause,
    } = options;

    // Create response object
    const response = {
      statusCode,
      message,
      error: HttpStatus[statusCode],
      ...(metadata && { metadata }),
    };

    // Call parent constructor with response and status
    super(response, statusCode, { cause });

    // Set custom properties
    this.handled = handled;
    this.reportToBugsnag = reportToBugsnag;
    this.metadata = metadata;

    // Ensure proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, BaseHttpException.prototype);
  }

  /**
   * Get the error response object
   */
  getErrorResponse() {
    return this.getResponse() as {
      statusCode: number;
      message: string;
      error: string;
      metadata?: Record<string, any>;
    };
  }

  /**
   * Check if this error should be reported to Bugsnag
   */
  shouldReportToBugsnag(): boolean {
    return this.reportToBugsnag;
  }

  /**
   * Check if this error has been handled
   */
  isHandled(): boolean {
    return this.handled;
  }
}
