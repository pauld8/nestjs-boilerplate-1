import {
  BaseHttpException,
  BaseHttpExceptionOptions,
} from './base-http.exception';

import { HttpStatus } from '@nestjs/common';

/**
 * Exception for resource not found errors
 * These are handled errors that typically should not be reported to Bugsnag
 */
export class NotFoundException extends BaseHttpException {
  constructor(
    message: string = 'Resource not found',
    options: BaseHttpExceptionOptions = {},
  ) {
    super(message, HttpStatus.NOT_FOUND, {
      handled: true,
      reportToBugsnag: false,
      ...options,
    });

    Object.setPrototypeOf(this, NotFoundException.prototype);
  }
}
