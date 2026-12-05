import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { COUNTRIES } from '../config/reference-data';
import { EMPLOYMENT_TYPES } from '../employees/employment-type';
import { Employee } from '../employees/entities/employee.entity';
import { FiltersResponseDto } from './dto/filters-response.dto';

@Injectable()
export class MetaService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
  ) {}

  async filters(): Promise<FiltersResponseDto> {
    const [departments, jobTitles] = await Promise.all([
      this.distinct('department'),
      this.distinct('job_title'),
    ]);

    return {
      countries: COUNTRIES.map(({ code, name, currency }) => ({
        code,
        name,
        currency,
      })),
      departments,
      jobTitles,
      employmentTypes: [...EMPLOYMENT_TYPES],
    };
  }

  private async distinct(
    column: 'department' | 'job_title',
  ): Promise<string[]> {
    const rows: { value: string }[] = await this.employees.query(
      `SELECT DISTINCT ${column} AS value FROM employees ORDER BY value`,
    );
    return rows.map(({ value }) => value);
  }
}
