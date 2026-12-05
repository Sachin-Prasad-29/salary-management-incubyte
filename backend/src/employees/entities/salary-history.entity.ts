import { ApiHideProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import { Employee } from './employee.entity';

@Entity('salary_history')
@Index(['employeeId', 'effectiveDate'])
export class SalaryHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'employee_id', type: 'uuid' })
  employeeId: string;

  @ApiHideProperty()
  @ManyToOne(() => Employee, (employee) => employee.salaryHistory, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Relation<Employee>;

  /**
   * Salary before the change; null for the initial entry.
   * @example 1500000
   */
  @Column({
    name: 'previous_salary',
    type: 'numeric',
    precision: 14,
    scale: 2,
    nullable: true,
    transformer: decimalTransformer,
  })
  previousSalary: number | null;

  /** @example 1800000 */
  @Column({
    name: 'new_salary',
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: decimalTransformer,
  })
  newSalary: number;

  /** @example "INR" */
  @Column({ type: 'char', length: 3 })
  currency: string;

  /** @example "2025-04-01" */
  @Column({ name: 'effective_date', type: 'date' })
  effectiveDate: string;

  /** @example "Annual appraisal" */
  @Column({ type: 'varchar', length: 200 })
  reason: string;

  @CreateDateColumn({ name: 'changed_at', type: 'timestamptz' })
  changedAt: Date;
}
