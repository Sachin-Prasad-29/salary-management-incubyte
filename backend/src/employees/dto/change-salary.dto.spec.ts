import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ChangeSalaryDto } from './change-salary.dto';

const validPayload = {
  newSalary: 2_000_000,
  reason: 'Annual appraisal',
  effectiveDate: '2025-04-01',
};

async function invalidFields(payload: object): Promise<string[]> {
  const errors = await validate(plainToInstance(ChangeSalaryDto, payload));
  return errors.map((error) => error.property);
}

describe('ChangeSalaryDto', () => {
  it('accepts a valid payload', async () => {
    expect(await invalidFields(validPayload)).toEqual([]);
  });

  it.each(Object.keys(validPayload))('requires %s', async (field) => {
    const payload: Record<string, unknown> = { ...validPayload };
    delete payload[field];

    expect(await invalidFields(payload)).toContain(field);
  });

  it.each([
    ['newSalary', 0],
    ['newSalary', -1],
    ['newSalary', 10.999],
    ['reason', 'ab'],
    ['reason', '   '],
    ['reason', 'x'.repeat(201)],
    ['effectiveDate', 'next month'],
  ])('rejects %s = %p', async (field, value) => {
    expect(await invalidFields({ ...validPayload, [field]: value })).toEqual([
      field,
    ]);
  });

  it('trims the reason', () => {
    const dto = plainToInstance(ChangeSalaryDto, {
      ...validPayload,
      reason: '  Promotion  ',
    });

    expect(dto.reason).toBe('Promotion');
  });
});
