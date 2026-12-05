import {
  IsEmail,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/transformers/trim';
import { COUNTRY_CODES } from '../../config/reference-data';
import { EMPLOYMENT_TYPES, type EmploymentType } from '../employment-type';

export const MAX_SALARY = 999_999_999_999.99;
export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export class CreateEmployeeDto {
  /**
   * Unique, human-readable employee identifier.
   * @example "EMP-10001"
   */
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  employeeCode: string;

  /**
   * @example "Priya Sharma"
   */
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName: string;

  /**
   * Unique work email.
   * @example "priya.sharma@acme.com"
   */
  @Trim()
  @IsEmail()
  @MaxLength(255)
  email: string;

  /**
   * @example "Software Engineer"
   */
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  jobTitle: string;

  /**
   * @example "Engineering"
   */
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  department: string;

  /**
   * ISO 3166-1 alpha-2 country code. Determines the salary currency and cannot be changed later.
   * @example "IN"
   */
  @IsIn(COUNTRY_CODES)
  country: string;

  /**
   * @example "FULL_TIME"
   */
  @IsIn(EMPLOYMENT_TYPES)
  employmentType: EmploymentType;

  /**
   * Hire date (YYYY-MM-DD). Also the effective date of the "Initial salary" history entry.
   * @example "2024-01-15"
   */
  @Matches(ISO_DATE, { message: 'hireDate must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true })
  hireDate: string;

  /**
   * Annual gross base salary in the country's local currency (max 2 decimals).
   * @example 1500000
   */
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_SALARY)
  salary: number;
}
