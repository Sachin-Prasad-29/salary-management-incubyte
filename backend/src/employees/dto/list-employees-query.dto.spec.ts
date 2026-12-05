import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ListEmployeesQueryDto } from './list-employees-query.dto';

function toDto(query: Record<string, string>): ListEmployeesQueryDto {
  return plainToInstance(ListEmployeesQueryDto, query);
}

async function invalidFields(query: Record<string, string>): Promise<string[]> {
  const errors = await validate(toDto(query));
  return errors.map((error) => error.property);
}

describe('ListEmployeesQueryDto', () => {
  it('defaults to the first page of 20, sorted by name ascending', async () => {
    const dto = toDto({});

    expect(dto).toMatchObject({
      page: 1,
      limit: 20,
      sortBy: 'fullName',
      sortOrder: 'asc',
    });
    expect(await invalidFields({})).toEqual([]);
  });

  it('converts numeric query strings to numbers', () => {
    expect(toDto({ page: '3', limit: '50' })).toMatchObject({
      page: 3,
      limit: 50,
    });
  });

  it('accepts all supported filters together', async () => {
    expect(
      await invalidFields({
        search: 'priya',
        country: 'IN',
        department: 'Engineering',
        jobTitle: 'Software Engineer',
        sortBy: 'salary',
        sortOrder: 'desc',
      }),
    ).toEqual([]);
  });

  it.each([
    ['page', '0'],
    ['page', 'abc'],
    ['limit', '0'],
    ['limit', '101'],
    ['country', 'XX'],
    ['sortBy', 'password'],
    ['sortOrder', 'up'],
  ])('rejects %s = %p', async (field, value) => {
    expect(await invalidFields({ [field]: value })).toEqual([field]);
  });
});
