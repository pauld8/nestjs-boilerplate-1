import {
  IsString,
  IsPhoneNumber,
  IsEnum,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsBoolean,
  ValidateNested,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum UserRole {
  USER = 'USER',
  SPECIALIST = 'SPECIALIST',
}

export class MotherProfileDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsOptional()
  @IsDateString()
  babyDueDate?: string;

  @IsOptional()
  @IsDateString()
  babyBirthDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  numberOfBabies?: number;

  @IsOptional()
  @IsPhoneNumber()
  emergencyPhone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  medicalNotes?: string;
}

export class SpecialistProfileDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;

  @IsOptional()
  @IsString({ each: true })
  specializationIds?: string[];
}

export class RegisterDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  phoneNumber: string;

  @IsEnum(UserRole)
  @IsNotEmpty()
  role: UserRole;

  @IsOptional()
  @ValidateNested()
  @Type(() => MotherProfileDto)
  motherProfile?: MotherProfileDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => SpecialistProfileDto)
  specialistProfile?: SpecialistProfileDto;
}
