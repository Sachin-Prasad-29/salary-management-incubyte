import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateEmployeeDto } from './create-employee.dto';

const validPayload = {
  employeeCode: 'EMP-10001',
  fullName: 'Priya Sharma',
  email: 'priya.sharma@acme.com',
  jobTitle: 'Software Engineer',
  department: 'Engineering',
  country: 'IN',
  employmentType: 'FULL_TIME',
  hireDate: '2024-01-15',
  salary: 1_500_000,
};

async function invalidFields(payload: object): Promise<string[]> {
  const errors = await validate(plainToInstance(CreateEmployeeDto, payload));
  return errors.map((error) => error.property);
}

describe('CreateEmployeeDto', () => {
  it('accepts a valid payload', async () => {
    expect(await invalidFields(validPayload)).toEqual([]);
  });

  it.each(Object.keys(validPayload))('requires %s', async (field) => {
    const payload: Record<string, unknown> = { ...validPayload };
    delete payload[field];

    expect(await invalidFields(payload)).toContain(field);
  });

  it.each([
    ['employeeCode', ''],
    ['fullName', '   '],
    ['email', 'not-an-email'],
    ['jobTitle', ''],
    ['department', ''],
    ['country', 'XX'],
    ['employmentType', 'INTERN'],
    ['hireDate', '15/01/2024'],
    ['hireDate', '2024-02-30'],
    ['salary', 0],
    ['salary', -100],
    ['salary', 1000.555],
    ['salary', '1500000'],
  ])('rejects %s = %p', async (field, value) => {
    expect(await invalidFields({ ...validPayload, [field]: value })).toEqual([
      field,
    ]);
  });

  it('trims surrounding whitespace from text fields', () => {
    const dto = plainToInstance(CreateEmployeeDto, {
      ...validPayload,
      fullName: '  Priya Sharma  ',
      jobTitle: ' Software Engineer ',
      department: ' Engineering ',
    });

    expect(dto.fullName).toBe('Priya Sharma');
    expect(dto.jobTitle).toBe('Software Engineer');
    expect(dto.department).toBe('Engineering');
  });
});
