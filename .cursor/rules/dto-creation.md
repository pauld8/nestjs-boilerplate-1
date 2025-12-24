# Request DTO Creation Rules

## File Structure & Naming

1. **Location**: All DTOs must be created in `libs/dtos/src/` organized by domain (e.g., `auth/`, `user/`, `booking/`)
2. **Naming Convention**: 
   - Use PascalCase with `Dto` suffix: `{Action}Dto` (e.g., `RegisterDto`, `LoginDto`, `VerifyCodeDto`)
   - File names should be kebab-case: `{action}.dto.ts` (e.g., `register.dto.ts`, `login.dto.ts`)
3. **Index Files**: Each domain folder must have an `index.ts` that exports all DTOs in that folder
4. **Root Index**: Update `libs/dtos/src/index.ts` to export the domain folder

## DTO Class Structure

1. **Imports**: Import validators from `class-validator` and `Type` from `class-transformer` as needed
2. **Class Declaration**: Export each DTO as a class with `export class {Name}Dto`
3. **Decorators**: Place validation decorators above each property

## Validation Decorators

### Required Fields
```typescript
@IsString()
@IsNotEmpty()
propertyName: string;
```

### Optional Fields
```typescript
@IsOptional()
@IsString()
propertyName?: string;
```

### Common Validators
- `@IsString()` - for string values
- `@IsPhoneNumber()` - for phone numbers
- `@IsEmail()` - for email addresses
- `@IsInt()` - for integers
- `@IsBoolean()` - for booleans
- `@IsDateString()` - for ISO date strings
- `@IsEnum(EnumType)` - for enum values
- `@IsNotEmpty()` - to ensure required fields are not empty
- `@IsOptional()` - to make fields optional (must be first decorator)

### Numeric Constraints
```typescript
@IsInt()
@Min(1)
@Max(10)
count: number;
```

### String Constraints
```typescript
@IsString()
@Length(4, 10)
code: string;
```

### Arrays
```typescript
@IsString({ each: true })
items: string[];
```

### Nested Objects
```typescript
@ValidateNested()
@Type(() => NestedDto)
nested: NestedDto;
```

For optional nested objects:
```typescript
@IsOptional()
@ValidateNested()
@Type(() => NestedDto)
nested?: NestedDto;
```

## Enums

1. Define enums in the same file as the DTO that uses them
2. Use UPPERCASE for enum keys
3. Example:
```typescript
export enum UserRole {
  USER = 'USER',
  SPECIALIST = 'SPECIALIST',
}
```

## Complete Example

```typescript
import {
  IsString,
  IsPhoneNumber,
  IsEnum,
  IsOptional,
  IsInt,
  Min,
  Max,
  ValidateNested,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum ActionType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
}

export class NestedDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  count?: number;
}

export class ExampleDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;

  @IsEnum(ActionType)
  @IsNotEmpty()
  action: ActionType;

  @IsOptional()
  @ValidateNested()
  @Type(() => NestedDto)
  nested?: NestedDto;
}
```

## After Creating a DTO

1. Export it in the domain's `index.ts`:
   ```typescript
   export * from './example.dto';
   ```

2. Ensure the domain is exported in `libs/dtos/src/index.ts`:
   ```typescript
   export * from './auth';
   ```

## Best Practices

1. **Order decorators consistently**: `@IsOptional()` first (if applicable), then type validators, then constraints
2. **Use TypeScript types**: Always specify the TypeScript type (`: string`, `: number`, etc.)
3. **Optional vs Required**: Use `?:` for optional properties and always include `@IsOptional()` decorator
4. **Validation order**: Place `@IsNotEmpty()` after the type validator for required fields
5. **Nested validation**: Always use both `@ValidateNested()` and `@Type()` for nested objects
6. **Keep DTOs focused**: Each DTO should represent a single request payload
7. **Reuse nested DTOs**: Extract common nested structures into separate DTO classes
