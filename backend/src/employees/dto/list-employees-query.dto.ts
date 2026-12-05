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

export class ListEmployeesQueryDto {
  /**
   * Page number, starting at 1.
   */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  /**
   * Employees per page.
   */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  /**
   * Case-insensitive match on full name, email or employee code.
   * @example "priya"
   */
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(100)
  search?: string;

  /**
   * Filter by ISO country code.
   * @example "IN"
   */
  @IsOptional()
  @IsIn(COUNTRY_CODES)
  country?: string;

  /**
   * Filter by exact department.
   * @example "Engineering"
   */
  @IsOptional()
  @IsString()
  department?: string;

  /**
   * Filter by exact job title.
   * @example "Software Engineer"
   */
  @IsOptional()
  @IsString()
  jobTitle?: string;

  /**
   * Sort field. Salary amounts are in local currency, so sort by salary together with a country filter.
   */
  @IsIn(EMPLOYEE_SORT_FIELDS)
  sortBy: EmployeeSortField = 'fullName';

  @IsIn(SORT_ORDERS)
  sortOrder: SortOrder = 'asc';
}
