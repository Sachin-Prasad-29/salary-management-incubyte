import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../common/transformers/trim';
import { COUNTRY_CODES } from '../../config/reference-data';

export const EMPLOYEE_SORT_FIELDS = [
  'fullName',
  'hireDate',
  'salary',
  'employeeCode',
] as const;
export type EmployeeSortField = (typeof EMPLOYEE_SORT_FIELDS)[number];

export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

/** Swagger metadata is explicit here: query params must render even when the CLI plugin hasn't run (e.g. watch-mode rebuilds). */
export class ListEmployeesQueryDto {
  @ApiPropertyOptional({
    description: 'Page number, starting at 1.',
    default: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({
    description: 'Employees per page.',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiPropertyOptional({
    description: 'Case-insensitive match on full name, email or employee code.',
    maxLength: 100,
    example: 'priya',
  })
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by ISO country code.',
    enum: COUNTRY_CODES,
    example: 'IN',
  })
  @IsOptional()
  @IsIn(COUNTRY_CODES)
  country?: string;

  @ApiPropertyOptional({
    description: 'Filter by exact department.',
    example: 'Engineering',
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({
    description: 'Filter by exact job title.',
    example: 'Software Engineer',
  })
  @IsOptional()
  @IsString()
  jobTitle?: string;

  @ApiPropertyOptional({
    description:
      'Sort field. Salary amounts are in local currency, so sort by salary together with a country filter.',
    enum: EMPLOYEE_SORT_FIELDS,
    default: 'fullName',
  })
  @IsIn(EMPLOYEE_SORT_FIELDS)
  sortBy: EmployeeSortField = 'fullName';

  @ApiPropertyOptional({
    description: 'Sort direction.',
    enum: SORT_ORDERS,
    default: 'asc',
  })
  @IsIn(SORT_ORDERS)
  sortOrder: SortOrder = 'asc';
}
