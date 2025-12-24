import {
  BaseHttpException,
  BaseHttpExceptionOptions,
} from './base-http.exception';

import { HttpStatus } from '@nestjs/common';

/**
 * Exception for business logic errors (e.g., insufficient funds, invalid operation)
 * These are handled errors that typically should not be reported to Bugsnag
 */
export class BusinessLogicException extends BaseHttpException {
  constructor(message: string, options: BaseHttpExceptionOptions = {}) {
    super(message, HttpStatus.UNPROCESSABLE_ENTITY, {
      handled: true,
      reportToBugsnag: false,
      ...options,
    });

    Object.setPrototypeOf(this, BusinessLogicException.prototype);
  }
}
