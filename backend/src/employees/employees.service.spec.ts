import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { EmployeesService } from './employees.service';
import { Employee } from './entities/employee.entity';
import { SalaryHistory } from './entities/salary-history.entity';

const createDto = {
  employeeCode: 'EMP-10001',
  fullName: 'Priya Sharma',
  email: 'priya.sharma@acme.com',
  jobTitle: 'Software Engineer',
  department: 'Engineering',
  country: 'IN',
  employmentType: 'FULL_TIME',
  hireDate: '2024-01-15',
  salary: 1_500_000,
} satisfies CreateEmployeeDto;

function anExistingEmployee(): Employee {
  return Object.assign(new Employee(), {
    ...createDto,
    id: 'employee-1',
    currency: 'INR',
    salary: 1_000_000,
  });
}

function uniqueViolation(): Error {
  return Object.assign(new Error('duplicate key value'), { code: '23505' });
}

describe('EmployeesService', () => {
  let service: EmployeesService;
  let manager: { create: jest.Mock; save: jest.Mock; findOne: jest.Mock };
  let dataSource: { transaction: jest.Mock };
  let employeesRepository: {
    findOneBy: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
  };
  let salaryHistoryRepository: { find: jest.Mock };

  beforeEach(() => {
    manager = {
      create: jest.fn((_entity: unknown, data: object) => ({ ...data })),
      save: jest.fn((_entity: unknown, data: object) =>
        Promise.resolve({ id: 'employee-1', ...data }),
      ),
      findOne: jest.fn(),
    };
    dataSource = {
      transaction: jest.fn((work: (m: typeof manager) => unknown) =>
        work(manager),
      ),
    };
    employeesRepository = {
      findOneBy: jest.fn(),
      save: jest.fn((data: object) => Promise.resolve(data)),
      delete: jest.fn(),
    };
    salaryHistoryRepository = { find: jest.fn() };

    service = new EmployeesService(
      employeesRepository as unknown as Repository<Employee>,
      salaryHistoryRepository as unknown as Repository<SalaryHistory>,
      dataSource as unknown as DataSource,
    );
  });

  describe('create', () => {
    it('derives the currency from the country', async () => {
      const employee = await service.create(createDto);

      expect(employee.currency).toBe('INR');
    });

    it('records an "Initial salary" history entry effective from the hire date', async () => {
      await service.create(createDto);

      expect(manager.save).toHaveBeenCalledWith(
        SalaryHistory,
        expect.objectContaining({
          employeeId: 'employee-1',
          previousSalary: null,
          newSalary: 1_500_000,
          currency: 'INR',
          effectiveDate: '2024-01-15',
          reason: 'Initial salary',
        }),
      );
    });

    it('saves the employee and the history entry in one transaction', async () => {
      await service.create(createDto);

      expect(dataSource.transaction).toHaveBeenCalledTimes(1);
      expect(manager.save).toHaveBeenCalledWith(Employee, expect.anything());
      expect(manager.save).toHaveBeenCalledWith(
        SalaryHistory,
        expect.anything(),
      );
    });

    it('throws ConflictException when the employee code or email already exists', async () => {
      manager.save.mockRejectedValueOnce(uniqueViolation());

      await expect(service.create(createDto)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });

  describe('findOne', () => {
    it('returns the employee', async () => {
      const employee = anExistingEmployee();
      employeesRepository.findOneBy.mockResolvedValue(employee);

      await expect(service.findOne('employee-1')).resolves.toBe(employee);
    });

    it('throws NotFoundException for an unknown id', async () => {
      employeesRepository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('saves the changed fields', async () => {
      employeesRepository.findOneBy.mockResolvedValue(anExistingEmployee());

      const updated = await service.update('employee-1', {
        jobTitle: 'Senior Software Engineer',
      });

      expect(updated.jobTitle).toBe('Senior Software Engineer');
      expect(employeesRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ jobTitle: 'Senior Software Engineer' }),
      );
    });

    it('throws NotFoundException for an unknown id', async () => {
      employeesRepository.findOneBy.mockResolvedValue(null);

      await expect(
        service.update('missing', { jobTitle: 'Manager' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws ConflictException when the new email is already taken', async () => {
      employeesRepository.findOneBy.mockResolvedValue(anExistingEmployee());
      employeesRepository.save.mockRejectedValueOnce(uniqueViolation());

      await expect(
        service.update('employee-1', { email: 'taken@acme.com' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('remove', () => {
    it('deletes an existing employee', async () => {
      employeesRepository.delete.mockResolvedValue({ affected: 1 });

      await expect(service.remove('employee-1')).resolves.toBeUndefined();
      expect(employeesRepository.delete).toHaveBeenCalledWith('employee-1');
    });

    it('throws NotFoundException for an unknown id', async () => {
      employeesRepository.delete.mockResolvedValue({ affected: 0 });

      await expect(service.remove('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('changeSalary', () => {
    const change = {
      newSalary: 1_200_000,
      reason: 'Annual appraisal',
      effectiveDate: '2025-04-01',
    };

    it('updates the salary and records the previous and new values in history', async () => {
      manager.findOne.mockResolvedValue(anExistingEmployee());

      const updated = await service.changeSalary('employee-1', change);

      expect(updated.salary).toBe(1_200_000);
      expect(manager.save).toHaveBeenCalledWith(
        Employee,
        expect.objectContaining({ salary: 1_200_000 }),
      );
      expect(manager.save).toHaveBeenCalledWith(
        SalaryHistory,
        expect.objectContaining({
          employeeId: 'employee-1',
          previousSalary: 1_000_000,
          newSalary: 1_200_000,
          currency: 'INR',
          reason: 'Annual appraisal',
          effectiveDate: '2025-04-01',
        }),
      );
    });

    it('performs the update and the history insert in one transaction', async () => {
      manager.findOne.mockResolvedValue(anExistingEmployee());

      await service.changeSalary('employee-1', change);

      expect(dataSource.transaction).toHaveBeenCalledTimes(1);
      expect(employeesRepository.save).not.toHaveBeenCalled();
    });

    it('rejects a change to the current salary', async () => {
      manager.findOne.mockResolvedValue(anExistingEmployee());

      await expect(
        service.changeSalary('employee-1', { ...change, newSalary: 1_000_000 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(manager.save).not.toHaveBeenCalled();
    });

    it('throws NotFoundException for an unknown employee', async () => {
      manager.findOne.mockResolvedValue(null);

      await expect(
        service.changeSalary('missing', change),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('getSalaryHistory', () => {
    it('returns the history newest first', async () => {
      employeesRepository.findOneBy.mockResolvedValue(anExistingEmployee());
      salaryHistoryRepository.find.mockResolvedValue([]);

      await service.getSalaryHistory('employee-1');

      expect(salaryHistoryRepository.find).toHaveBeenCalledWith({
        where: { employeeId: 'employee-1' },
        order: { effectiveDate: 'DESC', changedAt: 'DESC' },
      });
    });

    it('throws NotFoundException for an unknown employee', async () => {
      employeesRepository.findOneBy.mockResolvedValue(null);

      await expect(service.getSalaryHistory('missing')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
