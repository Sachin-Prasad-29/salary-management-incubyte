import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { isUniqueViolation, violatedColumn } from '../common/database-errors';
import { Paginated } from '../common/dto/paginated';
import { currencyForCountry } from '../config/reference-data';
import { ChangeSalaryDto } from './dto/change-salary.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import {
  EmployeeSortField,
  ListEmployeesQueryDto,
} from './dto/list-employees-query.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { Employee } from './entities/employee.entity';
import { SalaryHistory } from './entities/salary-history.entity';

export const INITIAL_SALARY_REASON = 'Initial salary';

const SORT_COLUMNS: Record<EmployeeSortField, string> = {
  fullName: 'employee.fullName',
  hireDate: 'employee.hireDate',
  salary: 'employee.salary',
  employeeCode: 'employee.employeeCode',
};

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employees: Repository<Employee>,
    @InjectRepository(SalaryHistory)
    private readonly salaryHistory: Repository<SalaryHistory>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateEmployeeDto): Promise<Employee> {
    const currency = currencyForCountry(dto.country);

    try {
      return await this.dataSource.transaction(async (manager) => {
        const draft = manager.create(Employee, dto);
        draft.currency = currency;
        const employee = await manager.save(Employee, draft);
        await manager.save(
          SalaryHistory,
          manager.create(SalaryHistory, {
            employeeId: employee.id,
            previousSalary: null,
            newSalary: employee.salary,
            currency,
            effectiveDate: dto.hireDate,
            reason: INITIAL_SALARY_REASON,
          }),
        );
        return employee;
      });
    } catch (error) {
      throw toConflictIfDuplicate(error);
    }
  }

  async findAll(query: ListEmployeesQueryDto): Promise<Paginated<Employee>> {
    const { page, limit, search, country, department, jobTitle } = query;
    const builder = this.employees.createQueryBuilder('employee');

    if (search) {
      builder.andWhere(
        '(employee.fullName ILIKE :search OR employee.email ILIKE :search OR employee.employeeCode ILIKE :search)',
        { search: `%${escapeLikePattern(search)}%` },
      );
    }
    if (country) {
      builder.andWhere('employee.country = :country', { country });
    }
    if (department) {
      builder.andWhere('employee.department = :department', { department });
    }
    if (jobTitle) {
      builder.andWhere('employee.jobTitle = :jobTitle', { jobTitle });
    }

    const [data, total] = await builder
      .orderBy(
        SORT_COLUMNS[query.sortBy],
        query.sortOrder === 'desc' ? 'DESC' : 'ASC',
      )
      .addOrderBy('employee.id', 'ASC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string): Promise<Employee> {
    const employee = await this.employees.findOneBy({ id });
    if (!employee) {
      throw new NotFoundException(`Employee ${id} not found`);
    }
    return employee;
  }

  async update(id: string, dto: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.findOne(id);
    Object.assign(employee, dto);

    try {
      return await this.employees.save(employee);
    } catch (error) {
      throw toConflictIfDuplicate(error);
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.employees.delete(id);
    if (!result.affected) {
      throw new NotFoundException(`Employee ${id} not found`);
    }
  }

  changeSalary(id: string, dto: ChangeSalaryDto): Promise<Employee> {
    return this.dataSource.transaction(async (manager) => {
      const employee = await manager.findOne(Employee, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!employee) {
        throw new NotFoundException(`Employee ${id} not found`);
      }
      if (employee.salary === dto.newSalary) {
        throw new BadRequestException(
          'New salary must differ from the current salary',
        );
      }

      const previousSalary = employee.salary;
      employee.salary = dto.newSalary;
      const saved = await manager.save(Employee, employee);
      await manager.save(
        SalaryHistory,
        manager.create(SalaryHistory, {
          employeeId: employee.id,
          previousSalary,
          newSalary: dto.newSalary,
          currency: employee.currency,
          effectiveDate: dto.effectiveDate,
          reason: dto.reason,
        }),
      );
      return saved;
    });
  }

  async getSalaryHistory(id: string): Promise<SalaryHistory[]> {
    await this.findOne(id);
    return this.salaryHistory.find({
      where: { employeeId: id },
      order: { effectiveDate: 'DESC', changedAt: 'DESC' },
    });
  }
}

function toConflictIfDuplicate(error: unknown): unknown {
  if (!isUniqueViolation(error)) {
    return error;
  }
  const column = violatedColumn(error);
  const field = column === 'employee_code' ? 'employee code' : column;
  return new ConflictException(
    field
      ? `An employee with this ${field} already exists`
      : 'An employee with these details already exists',
  );
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}
