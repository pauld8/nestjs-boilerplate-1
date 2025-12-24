# Project Rules & Conventions

This directory contains coding standards and conventions for the momiz-app-server project.

## Table of Contents

- [DTO Creation](./dto-creation.md) - Rules for creating request/validation DTOs
- [Logging Standards](./logging-standards.md) - Rules for using WinstonLoggerService
- [Error Handling](./error-handling.md) - Rules for error handling

## Project Overview

This is a NestJS monorepo using:

- **Framework**: NestJS
- **Language**: TypeScript
- **Package Manager**: pnpm
- **Database**: Prisma
- **Architecture**: Monorepo with apps and libs

## General Conventions

### Monorepo Structure

```
apps/          - Deployable applications (Currently only 1 application running)
libs/          - Shared libraries
  ├── common/  - Common utilities and services
  ├── config/  - Configuration management
  ├── database/- Database connection and Prisma client
  ├── dtos/    - Request/response DTOs
  └── types/   - Shared TypeScript types
```

### Naming Conventions

- **Files**: Use kebab-case (e.g., `user-profile.service.ts`)
- **Classes**: Use PascalCase (e.g., `UserProfileService`)
- **Interfaces**: Use PascalCase with `I` prefix (e.g., `IUserProfile`)
- **Enums**: Use PascalCase for name, UPPERCASE for keys
- **Variables/Functions**: Use camelCase (e.g., `getUserProfile`)
- **Constants**: Use UPPERCASE with underscores (e.g., `MAX_RETRY_COUNT`)

### Code Quality Principles

1. **TypeScript Strict Mode**:
   - ✅ Always use TypeScript - No `any` types
   - ✅ Strict null checks - Handle `null`/`undefined` explicitly
   - ✅ Explicitly type function parameters and return values
   - ✅ Prefer interfaces for object shapes, types for unions/intersections
   - ✅ Use optional chaining (`?.`) and nullish coalescing (`??`)

2. **Design Principles**:
   - ✅ **KISS (Keep It Simple)** - Simplest solution that works
   - ✅ **DRY (Don't Repeat Yourself)** - Extract reusable code
   - ✅ **YAGNI (You Aren't Gonna Need It)** - Don't build features you don't need yet
   - ✅ **Single Responsibility** - One function does one thing
   - ✅ **Functional Programming** - Prefer immutability and pure functions

3. **Code Practices**:
   - Avoid side effects in functions when possible
   - Use `const` by default, `let` only when necessary
   - Prefer map/filter/reduce over imperative loops
   - Extract magic numbers into named constants

### NestJS Conventions

1. **Decorators**: Place decorators on the line immediately before the declaration
2. **Dependency Injection**: Always use constructor injection
3. **Module Organization**:
   - One feature per module
   - Import shared modules (database, config, logger) as needed
4. **Controllers**: Keep controllers thin - delegate business logic to services
5. **Services**: Use `@Injectable()` decorator for all services
6. **Logging**: Always inject and use `WinstonLoggerService` - see [Logging Standards](./logging-standards.md)
7. **Error Handling**: Use custom exceptions from `@app/common` - see [Error Handling](./error-handling.md)

### Code Organization

1. **Imports Order**:

   ```typescript
   // 1. NestJS imports
   import { Injectable } from '@nestjs/common';

   // 2. Third-party imports
   import { EventEmitter2 } from '@nestjs/event-emitter';

   // 3. Internal libs (aliased imports from @app/*)
   import { WinstonLoggerService } from '@app/common';
   import { DatabaseService } from '@app/database';

   // 4. Relative imports
   import { UserDto } from './dto/user.dto';
   ```

2. **Class Member Order**:
   - Properties
   - Constructor
   - Public methods
   - Private methods

3. **File Structure**: Each module should have:
   - `*.module.ts` - Module definition
   - `*.controller.ts` - HTTP endpoints
   - `*.service.ts` - Business logic
   - `*.dto.ts` - Data transfer objects (in subdirectory)
   - `*.spec.ts` - Tests

### Git Conventions

1. **Branch Naming**:
   - `feature/description` - New features
   - `fix/description` - Bug fixes
   - `refactor/description` - Code refactoring
   - `docs/description` - Documentation updates

2. **Commit Messages**: Use conventional commits
   ```
   feat: add user profile endpoint
   fix: resolve login validation issue
   refactor: simplify database connection logic
   docs: update API documentation
   ```

### Testing

FOR NOW DO NOT CREATE ANY TESTS. In the future maybe.

1. **Test Files**: Place `*.spec.ts` files next to the code they test
2. **E2E Tests**: Place in `test/` directory within each app
3. **Coverage**: Aim for >80% code coverage on services
4. **Naming**: Use descriptive test names with `describe` and `it` blocks

## Environment Configuration

- Use `.env` files for environment variables
- Never commit secrets or sensitive data
- Use the `@app/config` library for centralized configuration
- Validate environment variables on application startup

## Logging

**See [Logging Standards](./logging-standards.md) for complete documentation.**

### Quick Reference

**ALWAYS use WinstonLoggerService** from `@app/common` for all logging:

```typescript
import { Injectable } from '@nestjs/common';
import { WinstonLoggerService } from '@app/common';

@Injectable()
export class YourService {
  constructor(private readonly logger: WinstonLoggerService) {
    this.logger.setContext(YourService.name);
  }

  async doSomething() {
    this.logger.log('Operation started', { userId: '123' });

    try {
      // Your code
      this.logger.debug('Processing data', { step: 'validation' });
    } catch (error) {
      this.logger.error('Operation failed', error.stack, { userId: '123' });
      throw error;
    }
  }
}
```

### Key Rules

1. **Import**: `import { WinstonLoggerService } from '@app/common';`
2. **Inject**: Add to constructor and set context immediately
3. **Context**: Always use `this.logger.setContext(ClassName.name)`
4. **Levels**: Use appropriate levels (log, error, warn, debug, verbose)
5. **Metadata**: Include structured data as objects
6. **Errors**: ALWAYS include `error.stack` in error logs
7. **Security**: NEVER log passwords, tokens, or PII

## Database

- Use Prisma for all database operations
- Place schema in `apps/momiz-server/prisma/schema.prisma`
- Run migrations: `pnpm prisma migrate dev`
- Generate client: `pnpm prisma generate`
- Use the `@app/database` service for Prisma client access

## API Standards

1. **RESTful Endpoints**: Follow REST conventions
   - `GET /resource` - List
   - `GET /resource/:id` - Get one
   - `POST /resource` - Create
   - `PUT /resource/:id` - Update (full)
   - `PATCH /resource/:id` - Update (partial)
   - `DELETE /resource/:id` - Delete

2. **Response Format**:

   ```typescript
   {
     "data": { ... },
     "message": "Success message",
     "statusCode": 200
   }
   ```

3. **Error Format**:
   ```typescript
   {
     "message": "Error message",
     "statusCode": 400,
     "error": "Bad Request"
   }
   ```

## Performance

1. **Optimize for Mobile**:
   - ✅ API responses should be < 500ms
   - ✅ Keep payload sizes minimal
   - ✅ Use compression for responses

2. **Database Optimization**:
   - ✅ Always include only necessary fields in queries
   - ✅ Database indexing - Index fields used in queries
   - ✅ N+1 prevention - Use Prisma `include`/`select` efficiently
   - ✅ Avoid multiple separate queries when one will suffice

3. **Caching Strategy**:
   - ✅ Use Redis for frequently accessed data
   - ✅ Cache expensive computations
   - ✅ Set appropriate TTL (Time To Live) values

4. **Pagination & Loading**:
   - ✅ Always paginate lists (20-50 items per page)
   - ✅ Lazy loading - Load data on demand
   - ✅ Implement cursor-based pagination for large datasets

5. **Async Operations**:
   - ✅ Use async/await for all async operations
   - ✅ Parallelize independent async operations with `Promise.all()`

## Security

1. **Input Validation & Sanitization**:
   - ✅ Validate all inputs - Use class-validator DTOs
   - ✅ Sanitize data - Prevent XSS, SQL injection
   - ✅ Never trust client-side data

2. **Authentication & Authorization**:
   - ✅ Authentication - Verify JWT tokens on protected routes
   - ✅ Authorization - Check user permissions (consumer vs provider)
   - ✅ Use guards for role-based access control
   - ✅ Implement proper session management

3. **API Protection**:
   - ✅ Rate limiting - Protect endpoints from abuse
   - ✅ Implement throttling on sensitive endpoints (login, registration)
   - ✅ Use HTTPS only - No plain HTTP in production

4. **Configuration & Secrets**:
   - ✅ Secrets in env - Never commit API keys or secrets
   - ✅ Use environment variables for sensitive data
   - ✅ Rotate secrets regularly

5. **Network Security**:
   - ✅ CORS properly - Allow only your frontend domain
   - ✅ Set security headers (helmet.js)
   - ✅ Validate content types

## Error Handling

**See [Error Handling](./error-handling.md) for complete documentation.**

### Quick Reference

**ALWAYS use custom exceptions** from `@app/common`:

```typescript
import {
  DtoValidationException,
  UnauthorizedException,
  NotFoundException,
  BusinessLogicException,
  InternalServerException,
} from '@app/common';

// Validation errors
throw new DtoValidationException('Invalid email format', {
  metadata: { field: 'email', value: email },
});

// Resource not found
throw new NotFoundException('User not found', {
  metadata: { userId },
});

// Business logic violations
throw new BusinessLogicException('Insufficient funds', {
  metadata: { balance, requested: amount },
});

// Unexpected system errors (reported to Bugsnag)
throw new InternalServerException('Payment processing failed', {
  cause: error,
  metadata: { userId, amount },
});
```

### Key Rules

1. **Never throw generic `Error`** - Always use custom exceptions from `@app/common`
2. **Choose the right exception** - Match the exception type to the error scenario
3. **Include metadata** - Add context data to help with debugging
4. **Consider Bugsnag reporting** - Some exceptions auto-report, others don't
5. **Include cause** - When wrapping errors, pass the original as `cause`
6. **User-friendly messages** - Error messages may be shown to users
7. **Don't log sensitive data** - Redact passwords, tokens, API keys in metadata

### Exception Types

| Exception                 | HTTP Status | Use Case                 | Reports to Bugsnag |
| ------------------------- | ----------- | ------------------------ | ------------------ |
| `DtoValidationException`  | 400         | Invalid input data       | No (default)       |
| `UnauthorizedException`   | 401         | Auth failures            | No (default)       |
| `NotFoundException`       | 404         | Resource not found       | No (default)       |
| `BusinessLogicException`  | 422         | Business rule violations | No (default)       |
| `InternalServerException` | 500         | Unexpected system errors | Yes (default)      |

### Common Patterns

```typescript
// Pattern 1: Resource validation
const user = await this.userService.findById(userId);
if (!user) {
  throw new NotFoundException('User not found', { metadata: { userId } });
}

// Pattern 2: Business rule validation
if (user.balance < amount) {
  throw new BusinessLogicException('Insufficient funds', {
    metadata: { balance: user.balance, requested: amount },
  });
}

// Pattern 3: Wrapping external errors
try {
  return await this.externalService.call();
} catch (error) {
  if (error instanceof BaseHttpException) throw error;

  throw new InternalServerException('External service failed', {
    cause: error,
    metadata: { service: 'externalService' },
  });
}
```

### Error Response Format

All exceptions automatically return:

```typescript
{
  "message": "User-friendly error message",
  "statusCode": 400,
  "error": "Bad Request",
  "timestamp": "2025-10-25T10:30:00Z",
  "path": "/api/users/123"
}
```

### Integration

The `AllExceptionsFilter` automatically:

- Reports errors to Bugsnag when `reportToBugsnag: true`
- Includes request metadata (URL, method, status)
- Includes custom metadata you provide
- Handles all exceptions consistently

## Documentation

1. **Code Comments**: Use JSDoc for public APIs
2. **README**: Keep README.md up to date with setup instructions
3. **API Docs**: Consider using Swagger/OpenAPI for API documentation
4. **Inline Comments**: Use sparingly - prefer self-documenting code

## When to Update Rules

Add new rule files or update this document when:

- Establishing new patterns that should be followed consistently
- Resolving ambiguity about how to implement something
- Documenting decisions made during code reviews
- Introducing new tools or libraries to the project
