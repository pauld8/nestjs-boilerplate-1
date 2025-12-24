import {
  BaseHttpException,
  BaseHttpExceptionOptions,
} from './base-http.exception';

import { HttpStatus } from '@nestjs/common';

/**
 * Exception for authentication/authorization errors
 * These are handled errors that typically should not be reported to Bugsnag
 */
export class UnauthorizedException extends BaseHttpException {
  constructor(
    message: string = 'Unauthorized',
    options: BaseHttpExceptionOptions = {},
  ) {
    super(message, HttpStatus.UNAUTHORIZED, {
      handled: true,
      reportToBugsnag: false,
      ...options,
    });

    Object.setPrototypeOf(this, UnauthorizedException.prototype);
  }
}
