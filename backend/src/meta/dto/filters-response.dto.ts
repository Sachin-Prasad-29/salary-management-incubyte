import {
  EMPLOYMENT_TYPES,
  type EmploymentType,
} from '../../employees/employment-type';
import { ApiProperty } from '@nestjs/swagger';

export class CountryOptionDto {
  /** @example "IN" */
  code: string;

  /** @example "India" */
  name: string;

  /** @example "INR" */
  currency: string;
}

export class FiltersResponseDto {
  /** Every supported country, whether or not anyone works there yet. */
  countries: CountryOptionDto[];

  /**
   * Departments currently in use, sorted alphabetically.
   * @example ["Engineering", "Finance", "Sales"]
   */
  departments: string[];

  /**
   * Job titles currently in use, sorted alphabetically.
   * @example ["Account Executive", "Software Engineer"]
   */
  jobTitles: string[];

  @ApiProperty({ enum: EMPLOYMENT_TYPES, isArray: true })
  employmentTypes: EmploymentType[];
}
