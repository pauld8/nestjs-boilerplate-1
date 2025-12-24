# Error Handling Rules

## Overview

This project uses a custom exception system with Bugsnag integration. All exceptions extend from `BaseHttpException` and support custom fields for error tracking and reporting.

## Core Principles

1. **Always use custom exceptions** - Never throw generic `Error` or raw NestJS exceptions
2. **Choose the right exception type** - Use the most specific exception for the error scenario
3. **Include metadata** - Attach relevant context data to help with debugging
4. **Consider Bugsnag reporting** - Think about whether the error should be reported
5. **Handle errors appropriately** - Mark errors as handled/unhandled correctly

## Available Exception Types

### DtoValidationException (400 Bad Request)

Use for: Data validation errors, malformed input, schema violations

**Defaults**: `handled: true`, `reportToBugsnag: false`

```typescript
import { DtoValidationException } from '@app/common';

// Basic usage
throw new DtoValidationException('Invalid email format');

// With metadata
throw new DtoValidationException('Start date cannot be in the past', {
  metadata: {
    field: 'startDate',
    value: bookingDto.startDate,
  },
});
```

### UnauthorizedException (401 Unauthorized)

Use for: Authentication failures, invalid tokens, missing credentials

**Defaults**: `handled: true`, `reportToBugsnag: false`

```typescript
import { UnauthorizedException } from '@app/common';

// Basic usage
throw new UnauthorizedException('Invalid token');

// With cause
throw new UnauthorizedException('Invalid or expired token', {
  cause: error,
});

// With metadata
throw new UnauthorizedException('API key is required', {
  metadata: {
    path: req.path,
    method: req.method,
  },
});
```

### NotFoundException (404 Not Found)

Use for: Resources that don't exist, missing data

**Defaults**: `handled: true`, `reportToBugsnag: false`

```typescript
import { NotFoundException } from '@app/common';

// Basic usage
throw new NotFoundException('User not found');

// With metadata
throw new NotFoundException(`User ${userId} not found`, {
  metadata: { userId },
});

// Override for critical resources
throw new NotFoundException(`Critical config missing: ${key}`, {
  reportToBugsnag: true, // Override default
  metadata: {
    configKey: key,
    severity: 'critical',
    environment: process.env.NODE_ENV,
  },
});
```

### BusinessLogicException (422 Unprocessable Entity)

Use for: Business rule violations, invalid operations, state conflicts

**Defaults**: `handled: true`, `reportToBugsnag: false`

```typescript
import { BusinessLogicException } from '@app/common';

// Insufficient funds example
throw new BusinessLogicException('Insufficient funds', {
  metadata: {
    userId,
    balance: user.balance,
    requested: amount,
    shortfall: amount - user.balance,
  },
});

// Conflict example
throw new BusinessLogicException(
  'Booking time conflicts with existing booking',
  {
    metadata: {
      userId,
      conflictingBookingId: conflictingBooking.id,
      requestedStart: bookingDto.startDate,
      requestedEnd: bookingDto.endDate,
    },
  },
);

// Account status example
throw new BusinessLogicException('Account is suspended', {
  metadata: { userId, accountStatus: user.accountStatus },
});
```

### InternalServerException (500 Internal Server Error)

Use for: Unexpected errors, system failures, unhandled exceptions

**Defaults**: `handled: false`, `reportToBugsnag: true`

```typescript
import { InternalServerException } from '@app/common';

// With cause
throw new InternalServerException('Database connection failed', {
  cause: originalError,
  metadata: {
    database: 'main',
    operation: 'connect',
  },
});

// Payment processing failure
throw new InternalServerException('Payment processing failed', {
  cause: error,
  metadata: {
    userId,
    amount,
    errorType: error.constructor.name,
  },
});

// Known issues (override reporting)
throw new InternalServerException('Known database timeout issue', {
  reportToBugsnag: false,
  handled: true,
});
```

## Creating Custom Exceptions

For domain-specific errors, extend `BaseHttpException`:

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
      reportToBugsnag: true, // Always report payment failures
      ...options,
    });

    // IMPORTANT: Always include this line for proper instanceof checks
    Object.setPrototypeOf(this, PaymentFailedException.prototype);
  }
}
```

## Common Patterns

### Pattern 1: Service Methods - Resource Not Found

```typescript
async updateUserEmail(userId: string, newEmail: string) {
  const user = await this.prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new NotFoundException('User not found', {
      metadata: { userId },
    });
  }

  // ... rest of logic
}
```

### Pattern 2: Service Methods - Business Logic Validation

```typescript
async processPayment(userId: string, amount: number) {
  const user = await this.getUserWithBalance(userId);

  if (user.balance < amount) {
    throw new BusinessLogicException('Insufficient funds', {
      metadata: {
        userId,
        balance: user.balance,
        requested: amount,
      },
    });
  }

  if (user.accountStatus === 'suspended') {
    throw new BusinessLogicException('Account is suspended', {
      metadata: { userId, accountStatus: user.accountStatus },
    });
  }

  // ... process payment
}
```

### Pattern 3: Guards - Authentication

```typescript
@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token', {
        cause: error,
      });
    }
  }
}
```

### Pattern 4: Controllers - Input Validation

```typescript
@Post(':userId')
async createBooking(
  @Param('userId') userId: string,
  @Body() bookingDto: CreateBookingDto,
) {
  // Custom validation beyond DTO decorators
  if (bookingDto.startDate < new Date()) {
    throw new DtoValidationException('Start date cannot be in the past', {
      metadata: {
        field: 'startDate',
        value: bookingDto.startDate,
      },
    });
  }

  // Resource validation
  const user = await this.userService.findById(userId);
  if (!user) {
    throw new NotFoundException(`User ${userId} not found`, {
      metadata: { userId },
    });
  }

  // Business logic validation
  const conflictingBooking = await this.bookingService.findConflict(
    userId,
    bookingDto.startDate,
    bookingDto.endDate,
  );

  if (conflictingBooking) {
    throw new BusinessLogicException(
      'Booking time conflicts with existing booking',
      {
        metadata: {
          userId,
          conflictingBookingId: conflictingBooking.id,
          requestedStart: bookingDto.startDate,
          requestedEnd: bookingDto.endDate,
        },
      },
    );
  }

  return await this.bookingService.create(userId, bookingDto);
}
```

### Pattern 5: Try-Catch - Wrapping External Errors

```typescript
try {
  const result = await this.externalService.call();
  return result;
} catch (error) {
  // If it's already our custom error, rethrow it
  if (error instanceof BaseHttpException) {
    throw error;
  }

  // Otherwise, wrap in appropriate exception
  throw new InternalServerException('External service call failed', {
    cause: error,
    metadata: {
      service: 'externalService',
      errorType: error.constructor.name,
    },
  });
}
```

### Pattern 6: Middleware - API Key Validation

```typescript
@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API key is required', {
        metadata: {
          path: req.path,
          method: req.method,
        },
      });
    }

    if (!this.isValidApiKey(apiKey as string)) {
      throw new UnauthorizedException('Invalid API key', {
        metadata: {
          path: req.path,
          method: req.method,
          providedKey: (apiKey as string).substring(0, 8) + '...', // Don't log full key
        },
      });
    }

    next();
  }
}
```

### Pattern 7: Data Import - Selective Error Handling

```typescript
async importUsers(data: any[]) {
  const errors = [];
  const imported = [];

  for (const [index, record] of data.entries()) {
    try {
      if (!record.email || !this.isValidEmail(record.email)) {
        // Don't report validation errors to Bugsnag
        throw new DtoValidationException(`Invalid email at row ${index}`, {
          metadata: { row: index, email: record.email },
        });
      }

      const user = await this.createUser(record);
      imported.push(user);
    } catch (error) {
      // Log the error but continue processing
      errors.push({
        row: index,
        error: error.message,
      });

      // InternalServerException will be reported automatically by the filter
      if (error instanceof InternalServerException) {
        continue;
      }
    }
  }

  return {
    imported: imported.length,
    errors: errors.length,
    details: errors,
  };
}
```

## Best Practices

### 1. Always Include Metadata

Metadata helps with debugging and monitoring:

```typescript
// ❌ Bad - No context
throw new NotFoundException('User not found');

// ✅ Good - With context
throw new NotFoundException('User not found', {
  metadata: { userId, source: 'updateEmail' },
});
```

### 2. Use Appropriate Exception Types

Match the exception to the error scenario:

```typescript
// ❌ Bad - Using generic exception
throw new Error('User not found');

// ❌ Bad - Wrong exception type
throw new InternalServerException('User not found'); // This reports to Bugsnag unnecessarily

// ✅ Good - Correct exception type
throw new NotFoundException('User not found');
```

### 3. Override Defaults When Necessary

Don't be afraid to override defaults for special cases:

```typescript
// Report critical configuration errors even though 404s normally aren't reported
throw new NotFoundException(`Critical config missing: ${key}`, {
  reportToBugsnag: true,
  metadata: { configKey: key, severity: 'critical' },
});

// Don't report known transient issues
throw new InternalServerException('Known database timeout', {
  reportToBugsnag: false,
  handled: true,
});
```

### 4. Include Cause for Wrapped Errors

Always include the original error as `cause`:

```typescript
// ❌ Bad - Loses original error
catch (error) {
  throw new InternalServerException('Operation failed');
}

// ✅ Good - Preserves error chain
catch (error) {
  throw new InternalServerException('Operation failed', {
    cause: error,
    metadata: { operation: 'processPayment' },
  });
}
```

### 5. Don't Log Sensitive Data

Be careful with metadata - don't include sensitive information:

```typescript
// ❌ Bad - Logs sensitive data
throw new UnauthorizedException('Invalid API key', {
  metadata: { providedKey: apiKey }, // Full API key
});

// ✅ Good - Redacts sensitive data
throw new UnauthorizedException('Invalid API key', {
  metadata: {
    providedKey: apiKey.substring(0, 8) + '...', // Partial key only
  },
});
```

### 6. Keep Error Messages User-Friendly

Error messages may be shown to users - keep them clear and professional:

```typescript
// ❌ Bad - Technical jargon
throw new BusinessLogicException('FK constraint violation on user_id');

// ✅ Good - User-friendly
throw new BusinessLogicException('Cannot delete user with existing bookings');
```

## Integration

The `AllExceptionsFilter` automatically handles all exceptions:

1. Checks if exception is a `BaseHttpException`
2. Reports to Bugsnag if `reportToBugsnag` is `true`
3. Includes request metadata (URL, method, status code)
4. Includes any custom metadata you provided
5. Reports all non-`BaseHttpException` errors to Bugsnag as unhandled

No additional configuration needed - just throw the exceptions and the filter handles the rest!

## Quick Reference

| Scenario                | Exception                 | Report to Bugsnag |
| ----------------------- | ------------------------- | ----------------- |
| Invalid input data      | `DtoValidationException`  | No (default)      |
| Missing/invalid auth    | `UnauthorizedException`   | No (default)      |
| Resource not found      | `NotFoundException`       | No (default)      |
| Business rule violation | `BusinessLogicException`  | No (default)      |
| Unexpected system error | `InternalServerException` | Yes (default)     |
| Critical missing config | `NotFoundException`       | Yes (override)    |
| Payment processing      | Custom exception          | Yes (custom)      |
| Known transient issue   | `InternalServerException` | No (override)     |

## Import Statement

All exceptions are exported from `@app/common`:

```typescript
import {
  BaseHttpException,
  BaseHttpExceptionOptions,
  DtoValidationException,
  UnauthorizedException,
  NotFoundException,
  BusinessLogicException,
  InternalServerException,
} from '@app/common';
```
