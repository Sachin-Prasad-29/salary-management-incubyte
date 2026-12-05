import { ApiHideProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { decimalTransformer } from '../../common/transformers/decimal.transformer';
import type { EmploymentType } from '../employment-type';
import { SalaryHistory } from './salary-history.entity';

@Entity('employees')
@Index(['country', 'jobTitle'])
export class Employee {
  /** @example "3f1c2a9e-8b7d-4c6e-9f0a-1b2c3d4e5f60" */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** @example "EMP-10001" */
  @Column({ name: 'employee_code', type: 'varchar', length: 20, unique: true })
  employeeCode: string;

  /** @example "Priya Sharma" */
  @Column({ name: 'full_name', type: 'varchar', length: 150 })
  fullName: string;

  /** @example "priya.sharma@acme.com" */
  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  /** @example "Software Engineer" */
  @Index()
  @Column({ name: 'job_title', type: 'varchar', length: 100 })
  jobTitle: string;

  /** @example "Engineering" */
  @Index()
  @Column({ type: 'varchar', length: 100 })
  department: string;

  /**
   * ISO 3166-1 alpha-2 country code.
   * @example "IN"
   */
  @Index()
  @Column({ type: 'char', length: 2 })
  country: string;

  /**
   * ISO 4217 currency code, derived from the country.
   * @example "INR"
   */
  @Column({ type: 'char', length: 3 })
  currency: string;

  /** @example "FULL_TIME" */
  @Column({ name: 'employment_type', type: 'varchar', length: 20 })
  employmentType: EmploymentType;

  /** @example "2024-01-15" */
  @Column({ name: 'hire_date', type: 'date' })
  hireDate: string;

  /**
   * Current annual gross salary in local currency.
   * @example 1500000
   */
  @Column({
    type: 'numeric',
    precision: 14,
    scale: 2,
    transformer: decimalTransformer,
  })
  salary: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @ApiHideProperty()
  @OneToMany(() => SalaryHistory, (history) => history.employee)
  salaryHistory: Relation<SalaryHistory[]>;
}
