import { config } from '@app/config';

import { BaseHttpException, DtoValidationException } from '../exceptions';
import { BugsnagService } from '../helpers';

import { Response } from 'express';

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { HttpException } from '@nestjs/common';

type ValidationErrorValue = [string, string] | object;

interface DtoValidationResponse {
  statusCode: number;
  message: string;
  errors: MappedError; // Adjust the type as needed based on `mapErrors`
}

type MappedError = {
  [key: string]: [string, string] | MappedError;
};

// const parseValidationErrorItem = (
//   errorKey: string,
//   validationKey: string,
//   validationType: string,
// ): string => {
//   const i18n = I18nContext.current();

//   const [key, args] = String(validationKey).split('|');
//   const parsedArgs = args ? JSON.parse(args) : null;
//   const neutralArgs = safeJsonParse(key);

//   return String(
//     args
//       ? i18n?.t(key, { args: { ...parsedArgs, property: errorKey } })
//       : i18n?.t(`validations.${validationType}`, {
//           args: { ...neutralArgs, property: errorKey },
//         }),
//   );
// };

// const transformDtoValidationErrors = (
//   errors: Record<string, string>,
//   validationErrors: MappedError,
// ) => {
//   // const i18n = I18nContext.current();

//   if (validationErrors) {
//     errors = Object.entries(validationErrors).reduce(
//       (acc, [errorKey, value]: [string, ValidationErrorValue]) => {
//         if (Array.isArray(value) && value.length === 2) {
//           const [validationKey, validationType] = value;

//           acc[errorKey] = parseValidationErrorItem(
//             errorKey,
//             validationKey,
//             validationType,
//           );
//         } else {
//           const errorKeys = Object.keys(value);

//           acc[errorKey] = Object.values(value).reduce(
//             (acc, err, index) => {
//               if (Array.isArray(err)) {
//                 const [validationKey, validationType] = err;

//                 acc[errorKeys[index]] = parseValidationErrorItem(
//                   errorKey,
//                   validationKey,
//                   validationType,
//                 );

//                 return acc;
//               }

//               const errKey = Object.keys(err)[0];
//               const [validationKey, validationType] = err[errKey];

//               acc[`${index}.${errKey}`] = parseValidationErrorItem(
//                 errKey,
//                 validationKey,
//                 validationType,
//               );

//               return acc;
//             },
//             {} as Record<string, string>,
//           );
//         }

//         return acc;
//       },
//       {} as Record<string, any>,
//     );
//   }

//   return errors;
// };

// function isDtoValidationResponse(
//   response: any,
// ): response is DtoValidationResponse {
//   return (
//     response &&
//     typeof response === 'object' &&
//     'statusCode' in response &&
//     'message' in response &&
//     'errors' in response
//   );
// }

/**
 * Custom exception filter that handles all exceptions thrown in the application.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(
    @Inject(BugsnagService)
    private readonly bugsnagService: BugsnagService,
  ) {}

  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    const stack =
      status === Number(HttpStatus.INTERNAL_SERVER_ERROR)
        ? exception['stack']
        : undefined;

    const errors: Record<string, string> = {};

    // Check if exception is BaseHttpException and handle custom fields
    if (exception instanceof BaseHttpException) {
      // Report to Bugsnag if needed
      if (exception.shouldReportToBugsnag()) {
        this.bugsnagService.notify(exception, exception.isHandled(), 'info', {
          url: request.url,
          method: request.method,
          statusCode: status,
          ...exception.metadata,
        });
      }

      // Handle DtoValidationException specifically
      if (exception instanceof DtoValidationException) {
        const exceptionResponse = exception.getResponse();
        //   if (isDtoValidationResponse(exceptionResponse)) {
        //     errors = transformDtoValidationErrors(errors, exceptionResponse.errors);
        //   }
      }
    } else {
      // For non-BaseHttpException errors (unhandled errors), report to Bugsnag
      this.bugsnagService.notify(exception, false, 'error', {
        url: request.url,
        method: request.method,
        statusCode: status,
        handled: false,
      });
    }

    response.status(status).json({
      statusCode: status,
      message: exception['message'] ?? exception,
      timestamp: new Date().toISOString(),
      errors: errors,
      ...(config().isDevelopment && { path: request.url }),
      ...(stack && config().isDevelopment && { stack }),
    });
  }
}
