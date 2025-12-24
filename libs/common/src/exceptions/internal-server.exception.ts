import {
  BaseHttpException,
  BaseHttpExceptionOptions,
} from './base-http.exception';

import { HttpStatus } from '@nestjs/common';

/**
 * Exception for unexpected internal server errors
 * These should typically be reported to Bugsnag as they indicate something went wrong
 */
export class InternalServerException extends BaseHttpException {
  constructor(
    message: string = 'Internal server error',
    options: BaseHttpExceptionOptions = {},
  ) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, {
      handled: false,
      reportToBugsnag: true, // Internal errors should be reported
      ...options,
    });

    Object.setPrototypeOf(this, InternalServerException.prototype);
  }
}
