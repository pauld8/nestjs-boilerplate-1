import {
  BaseHttpException,
  BaseHttpExceptionOptions,
} from './base-http.exception';

import { HttpStatus } from '@nestjs/common';

export class DtoValidationException extends BaseHttpException {
  constructor(
    message: string = 'Validation failed',
    options: BaseHttpExceptionOptions = {},
  ) {
    super(message, HttpStatus.BAD_REQUEST, {
      handled: true,
      reportToBugsnag: false, // Validation errors are typically not reported
      ...options,
    });

    Object.setPrototypeOf(this, DtoValidationException.prototype);
  }
}
