# Momiz App Server - Cursor Rules

## Logging Standards

### Required Logger Usage

**ALWAYS use WinstonLoggerService for logging in all services, controllers, and modules.**

#### Pattern to Follow:

1. **Import the logger:**

```typescript
import { WinstonLoggerService } from '@app/common';
```

2. **Inject in constructor:**

```typescript
constructor(
  private readonly logger: WinstonLoggerService,
  // ... other dependencies
) {
  this.logger.setContext(ClassName.name);
}
```

3. **Set context immediately in constructor:**

```typescript
this.logger.setContext(YourClassName.name);
```

#### Log Level Usage:

- **`logger.log()`** - For general information (info level)

  ```typescript
  this.logger.log('User created successfully', { userId: user.id });
  ```

- **`logger.error()`** - For errors, ALWAYS include stack trace

  ```typescript
  this.logger.error('Failed to create user', error.stack, {
    email: userData.email,
  });
  ```

- **`logger.warn()`** - For warnings

  ```typescript
  this.logger.warn('Deprecated API called', { endpoint: '/old-api' });
  ```

- **`logger.debug()`** - For debugging information

  ```typescript
  this.logger.debug('Processing request', { requestId, step: 'validation' });
  ```

- **`logger.verbose()`** - For very detailed information
  ```typescript
  this.logger.verbose('Cache hit', { key, ttl });
  ```

#### Metadata Best Practices:

✅ **DO:**

- Always include relevant metadata as objects
- Use structured data for better log analysis
- Include IDs (userId, orderId, etc.)
- Add context-specific information

```typescript
this.logger.log('Payment processed', {
  orderId: 'ORD-123',
  amount: 99.99,
  currency: 'USD',
  userId: user.id,
});
```

❌ **DON'T:**

- Never log sensitive data (passwords, tokens, API keys, PII)
- Don't use console.log, console.error, or console.warn
- Don't log without context
- Don't skip error stack traces

```typescript
// BAD
console.log('Something happened');
this.logger.error('Failed'); // Missing stack trace and metadata

// GOOD
this.logger.log('User action completed', { action: 'update', userId });
this.logger.error('Operation failed', error.stack, { operation: 'update' });
```

#### Error Logging Pattern:

```typescript
try {
  // Your code
} catch (error) {
  this.logger.error('Clear error message', error.stack, {
    // Relevant metadata
    userId: user.id,
    operation: 'update',
  });
  throw error; // or handle appropriately
}
```

#### Examples from Codebase:

**Service Example:**

```typescript
import { Injectable } from '@nestjs/common';
import { WinstonLoggerService } from '@app/common';

@Injectable()
export class UserService {
  constructor(private readonly logger: WinstonLoggerService) {
    this.logger.setContext(UserService.name);
  }

  async findUser(id: string) {
    this.logger.log('Finding user', { userId: id });

    try {
      const user = await this.userRepository.findById(id);
      this.logger.debug('User found', { userId: id, email: user.email });
      return user;
    } catch (error) {
      this.logger.error('Failed to find user', error.stack, { userId: id });
      throw error;
    }
  }
}
```

**Controller Example:**

```typescript
import { Controller, Get } from '@nestjs/common';
import { WinstonLoggerService } from '@app/common';

@Controller('users')
export class UserController {
  constructor(private readonly logger: WinstonLoggerService) {
    this.logger.setContext(UserController.name);
  }

  @Get()
  async getUsers() {
    this.logger.log('GET /users endpoint called');
    // ... implementation
  }
}
```

**Event Handler Example:**

```typescript
import { Injectable } from '@nestjs/common';
import { WinstonLoggerService } from '@app/common';
import { EventHandler } from '@app/messaging';

@Injectable()
export class OnBookingCreatedListener {
  constructor(private readonly logger: WinstonLoggerService) {
    this.logger.setContext(OnBookingCreatedListener.name);
  }

  @EventHandler('booking.created')
  async handle(event: BookingCreatedEvent) {
    this.logger.log('Booking created event received', {
      bookingId: event.bookingId,
      eventId: event.eventId,
    });

    try {
      await this.processBooking(event);
      this.logger.log('Booking processed successfully', {
        bookingId: event.bookingId,
      });
    } catch (error) {
      this.logger.error('Failed to process booking', error.stack, {
        bookingId: event.bookingId,
        eventId: event.eventId,
      });
      throw error;
    }
  }
}
```

## Code Style

### TypeScript Best Practices

- Use explicit types for function parameters and return values
- Prefer `readonly` for class properties that don't change
- Use `async/await` over promises
- Use proper error handling with try-catch blocks

### NestJS Patterns

- Use dependency injection for all dependencies
- Mark services with `@Injectable()`
- Use proper decorators (`@Controller`, `@Get`, `@Post`, etc.)
- Keep controllers thin - business logic in services
- Use DTOs for request/response validation

### Import Order

1. NestJS imports
2. Third-party imports
3. Internal imports from `@app/*`
4. Relative imports

```typescript
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { WinstonLoggerService, BaseEvent } from '@app/common';
import { UserRepository } from './user.repository';
```

## File Naming Conventions

- Services: `*.service.ts`
- Controllers: `*.controller.ts`
- Modules: `*.module.ts`
- DTOs: `*.dto.ts`
- Events: `*.event.ts`
- Interfaces: `*.interface.ts`
- Types: `*.type.ts`

## Testing

- Write unit tests for all services
- Mock the logger in tests
- Test error paths and logging

```typescript
describe('UserService', () => {
  let service: UserService;
  let logger: WinstonLoggerService;

  beforeEach(() => {
    logger = {
      setContext: jest.fn(),
      log: jest.fn(),
      error: jest.fn(),
    } as any;

    service = new UserService(logger);
  });

  it('should log when finding user', async () => {
    await service.findUser('123');
    expect(logger.log).toHaveBeenCalledWith('Finding user', { userId: '123' });
  });
});
```

## Environment Variables

- Use `@app/config` for configuration
- Never hardcode sensitive values
- Document all environment variables
- Provide sensible defaults

## Security

- Never log passwords, tokens, or sensitive data
- Sanitize user input before logging
- Use appropriate log levels (don't use `debug` in production for sensitive operations)
- Be mindful of PII in logs

## Performance

- Use `logger.debug()` for verbose logging that can be disabled in production
- Don't log inside tight loops
- Consider async logging for high-throughput operations
- Use structured metadata instead of string concatenation

## Migration Checklist

When adding logging to existing code:

- [ ] Import `WinstonLoggerService` from `@app/common`
- [ ] Inject logger in constructor
- [ ] Set context with class name
- [ ] Replace all `console.log` with `logger.log`
- [ ] Replace all `console.error` with `logger.error` (include stack trace)
- [ ] Replace all `console.warn` with `logger.warn`
- [ ] Add metadata to important logs
- [ ] Ensure error logs include stack traces
- [ ] Remove any sensitive data from log messages
- [ ] Test log output in development mode

## Additional Notes

- The logger automatically handles development vs production environments
- In development: colorized console output
- In production: JSON logs with daily rotation
- Log files are automatically compressed and retained for 14 days
- Use `LOG_LEVEL` environment variable to control verbosity
