# Real-World Usage Examples

## Example 1: User Service

```typescript
import { Injectable } from '@nestjs/common';
import { NotFoundException, BusinessLogicException } from '@app/common';

@Injectable()
export class UserService {
  async updateUserEmail(userId: string, newEmail: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found', {
        metadata: { userId },
      });
    }

    // Check if email is already in use
    const existingUser = await this.prisma.user.findUnique({
      where: { email: newEmail },
    });

    if (existingUser && existingUser.id !== userId) {
      throw new BusinessLogicException('Email already in use', {
        metadata: {
          email: newEmail,
          existingUserId: existingUser.id,
        },
      });
    }

    return await this.prisma.user.update({
      where: { id: userId },
      data: { email: newEmail },
    });
  }
}
```

## Example 2: Authentication Guard

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { UnauthorizedException } from '@app/common';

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

## Example 3: Payment Processing

```typescript
import { Injectable } from '@nestjs/common';
import {
  BusinessLogicException,
  InternalServerException,
  BaseHttpException,
} from '@app/common';
import { HttpStatus } from '@nestjs/common';

// Custom exception for payment-specific errors
export class PaymentFailedException extends BaseHttpException {
  constructor(message: string, options: BaseHttpExceptionOptions = {}) {
    super(message, HttpStatus.PAYMENT_REQUIRED, {
      handled: true,
      reportToBugsnag: true, // Always report payment failures
      ...options,
    });
    Object.setPrototypeOf(this, PaymentFailedException.prototype);
  }
}

@Injectable()
export class PaymentService {
  async processPayment(userId: string, amount: number) {
    const user = await this.getUserWithBalance(userId);

    // Business rule validation
    if (user.balance < amount) {
      throw new BusinessLogicException('Insufficient funds', {
        metadata: {
          userId,
          balance: user.balance,
          requested: amount,
          shortfall: amount - user.balance,
        },
      });
    }

    // Check for account restrictions
    if (user.accountStatus === 'suspended') {
      throw new BusinessLogicException('Account is suspended', {
        metadata: { userId, accountStatus: user.accountStatus },
      });
    }

    try {
      // Process with external payment provider
      const result = await this.paymentProvider.charge({
        userId,
        amount,
      });

      if (!result.success) {
        throw new PaymentFailedException(result.errorMessage, {
          metadata: {
            userId,
            amount,
            providerError: result.errorCode,
          },
        });
      }

      return result;
    } catch (error) {
      // If it's already our custom error, rethrow it
      if (error instanceof BaseHttpException) {
        throw error;
      }

      // Otherwise, wrap unknown errors
      throw new InternalServerException('Payment processing failed', {
        cause: error,
        metadata: {
          userId,
          amount,
          errorType: error.constructor.name,
        },
      });
    }
  }
}
```

## Example 4: Data Import with Selective Reporting

```typescript
import { Injectable } from '@nestjs/common';
import { InternalServerException, DtoValidationException } from '@app/common';

@Injectable()
export class DataImportService {
  async importUsers(data: any[]) {
    const errors = [];
    const imported = [];

    for (const [index, record] of data.entries()) {
      try {
        // Validate record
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

        // Only report unexpected errors to Bugsnag
        if (error instanceof InternalServerException) {
          // This will be reported automatically by the filter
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
}
```

## Example 5: Conditional Bugsnag Reporting

```typescript
import { Injectable } from '@nestjs/common';
import { NotFoundException } from '@app/common';

@Injectable()
export class CriticalDataService {
  async getCriticalConfig(key: string) {
    const config = await this.configRepository.findByKey(key);

    if (!config) {
      // Critical configs should be reported even though NotFoundExceptions normally aren't
      throw new NotFoundException(`Critical config missing: ${key}`, {
        reportToBugsnag: true, // Override default
        metadata: {
          configKey: key,
          severity: 'critical',
          environment: process.env.NODE_ENV,
        },
      });
    }

    return config;
  }

  async getOptionalConfig(key: string) {
    const config = await this.configRepository.findByKey(key);

    if (!config) {
      // Optional configs don't need reporting
      throw new NotFoundException(`Optional config not found: ${key}`, {
        metadata: { configKey: key },
      });
    }

    return config;
  }
}
```

## Example 6: Error Handling in Controllers

```typescript
import {
  Controller,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  DtoValidationException,
  BusinessLogicException,
  NotFoundException,
} from '@app/common';

@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post(':userId')
  @HttpCode(HttpStatus.CREATED)
  async createBooking(
    @Param('userId') userId: string,
    @Body() bookingDto: CreateBookingDto,
  ) {
    // Validation happens automatically via class-validator
    // but you can add custom validation:
    if (bookingDto.startDate < new Date()) {
      throw new DtoValidationException('Start date cannot be in the past', {
        metadata: {
          field: 'startDate',
          value: bookingDto.startDate,
        },
      });
    }

    // Check if user exists
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new NotFoundException(`User ${userId} not found`, {
        metadata: { userId },
      });
    }

    // Check business rules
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

    // Create booking
    return await this.bookingService.create(userId, bookingDto);
  }
}
```

## Example 7: Middleware Error Handling

```typescript
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { UnauthorizedException } from '@app/common';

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

  private isValidApiKey(key: string): boolean {
    // Validation logic
    return true;
  }
}
```
