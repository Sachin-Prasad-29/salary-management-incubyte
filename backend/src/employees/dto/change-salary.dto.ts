import {
  IsISO8601,
  IsNumber,
  IsPositive,
  IsString,
  Length,
  Matches,
  Max,
} from 'class-validator';
import { Trim } from '../../common/transformers/trim';
import { ISO_DATE, MAX_SALARY } from './create-employee.dto';

export class ChangeSalaryDto {
  /**
   * New annual gross salary in the employee's local currency. Must differ from the current salary.
   * @example 1800000
   */
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_SALARY)
  newSalary: number;

  /**
   * Why the salary changed; stored in the salary history.
   * @example "Annual appraisal"
   */
  @Trim()
  @IsString()
  @Length(3, 200)
  reason: string;

  /**
   * Date the new salary takes effect (YYYY-MM-DD).
   * @example "2025-04-01"
   */
  @Matches(ISO_DATE, { message: 'effectiveDate must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true })
  effectiveDate: string;
}
