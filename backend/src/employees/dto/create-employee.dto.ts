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
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  employeeCode: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName: string;

  @Trim()
  @IsEmail()
  @MaxLength(255)
  email: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  jobTitle: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  department: string;

  @IsIn(COUNTRY_CODES)
  country: string;

  @IsIn(EMPLOYMENT_TYPES)
  employmentType: EmploymentType;

  @Matches(ISO_DATE, { message: 'hireDate must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true })
  hireDate: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_SALARY)
  salary: number;
}
