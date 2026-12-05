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
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(MAX_SALARY)
  newSalary: number;

  @Trim()
  @IsString()
  @Length(3, 200)
  reason: string;

  @Matches(ISO_DATE, { message: 'effectiveDate must be in YYYY-MM-DD format' })
  @IsISO8601({ strict: true })
  effectiveDate: string;
}
