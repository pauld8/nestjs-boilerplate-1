# Custom HTTP Exceptions

A flexible exception handling system with built-in Bugsnag integration and custom error fields.

## Base Exception

All custom exceptions extend from `BaseHttpException`, which provides:

- **`handled`**: Whether the error has been handled by the application (default: `true`)
- **`reportToBugsnag`**: Whether to report this error to Bugsnag (default: `false`)
- **`metadata`**: Additional data to include with the error
- **`cause`**: The underlying error that caused this exception

## Built-in Exceptions

### DtoValidationException

For DTO validation errors (400 Bad Request)

- `handled: true`
- `reportToBugsnag: false`

```typescript
import { DtoValidationException } from '@app/common';

throw new DtoValidationException('Invalid email format', {
  metadata: { field: 'email', value: 'invalid-email' },
});
```

### BusinessLogicException

For business rule violations (422 Unprocessable Entity)

- `handled: true`
- `reportToBugsnag: false`

```typescript
import { BusinessLogicException } from '@app/common';

throw new BusinessLogicException('Insufficient funds for withdrawal', {
  metadata: {
    balance: 100,
    requestedAmount: 150,
  },
});
```

### UnauthorizedException

For authentication/authorization errors (401 Unauthorized)

- `handled: true`
- `reportToBugsnag: false`

```typescript
import { UnauthorizedException } from '@app/common';

throw new UnauthorizedException('Invalid token');
```

### NotFoundException

For resource not found errors (404 Not Found)

- `handled: true`
- `reportToBugsnag: false`

```typescript
import { NotFoundException } from '@app/common';

throw new NotFoundException('User not found', {
  metadata: { userId: '123' },
});
```

### InternalServerException

For unexpected server errors (500 Internal Server Error)

- `handled: false`
- `reportToBugsnag: true`

```typescript
import { InternalServerException } from '@app/common';

throw new InternalServerException('Database connection failed', {
  cause: originalError,
  metadata: {
    database: 'main',
    operation: 'connect',
  },
});
```

## Creating Custom Exceptions

You can easily create your own custom exceptions by extending `BaseHttpException`:

```typescript
import { HttpStatus } from '@nestjs/common';
import { BaseHttpException, BaseHttpExceptionOptions } from '@app/common';

export class PaymentFailedException extends BaseHttpException {
  constructor(
    message: string = 'Payment processing failed',
    options: BaseHttpExceptionOptions = {},
  ) {
    super(message, HttpStatus.PAYMENT_REQUIRED, {
      handled: true,
      reportToBugsnag: true, // Report payment failures
      ...options,
    });

    Object.setPrototypeOf(this, PaymentFailedException.prototype);
  }
}
```

## Usage in Controllers

```typescript
import { Controller, Post, Body } from '@nestjs/common';
import {
  BusinessLogicException,
  NotFoundException,
  InternalServerException,
} from '@app/common';

@Controller('payments')
export class PaymentController {
  @Post()
  async processPayment(@Body() paymentDto: PaymentDto) {
    const user = await this.userService.findById(paymentDto.userId);

    if (!user) {
      throw new NotFoundException(`User ${paymentDto.userId} not found`, {
        metadata: { userId: paymentDto.userId },
      });
    }

    if (user.balance < paymentDto.amount) {
      throw new BusinessLogicException('Insufficient balance', {
        metadata: {
          balance: user.balance,
          requested: paymentDto.amount,
        },
      });
    }

    try {
      return await this.paymentService.process(paymentDto);
    } catch (error) {
      throw new InternalServerException('Payment processing failed', {
        cause: error,
        metadata: {
          userId: user.id,
          amount: paymentDto.amount,
        },
      });
    }
  }
}
```

## Overriding Defaults

You can override the default behavior on a per-exception basis:

```typescript
// Report a normally non-reported error to Bugsnag
throw new NotFoundException('Critical configuration missing', {
  reportToBugsnag: true,
  metadata: { configKey: 'payment.provider' },
});

// Don't report a normally reported error
throw new InternalServerException('Known database timeout issue', {
  reportToBugsnag: false,
  handled: true,
});
```

## Integration with AllExceptionsFilter

The `AllExceptionsFilter` automatically:

1. Checks if an exception is a `BaseHttpException`
2. Reports to Bugsnag if `reportToBugsnag` is `true`
3. Includes request metadata (URL, method, status code)
4. Includes any custom metadata you provided
5. Reports all non-`BaseHttpException` errors to Bugsnag as unhandled

## Utility Methods

```typescript
const error = new BusinessLogicException('Some error');

// Check if error should be reported
if (error.shouldReportToBugsnag()) {
  // ...
}

// Check if error is handled
if (error.isHandled()) {
  // ...
}

// Get the full error response
const response = error.getErrorResponse();
// { statusCode: 422, message: 'Some error', error: 'UNPROCESSABLE_ENTITY' }
```
