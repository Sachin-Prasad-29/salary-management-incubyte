import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateEmployeeDto } from './create-employee.dto';

/** Salary changes go through ChangeSalaryDto (D-07); country is fixed after creation (D-08). */
export class UpdateEmployeeDto extends PartialType(
  OmitType(CreateEmployeeDto, ['salary', 'country'] as const),
) {}
