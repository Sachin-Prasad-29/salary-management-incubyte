import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { JobTitleInsightsQueryDto } from './job-title-insights-query.dto';

async function invalidFields(query: Record<string, string>): Promise<string[]> {
  const errors = await validate(
    plainToInstance(JobTitleInsightsQueryDto, query),
  );
  return errors.map((error) => error.property);
}

describe('JobTitleInsightsQueryDto', () => {
  it('accepts a supported country', async () => {
    expect(await invalidFields({ country: 'IN' })).toEqual([]);
  });

  it('requires a country', async () => {
    expect(await invalidFields({})).toEqual(['country']);
  });

  it('rejects an unsupported country', async () => {
    expect(await invalidFields({ country: 'XX' })).toEqual(['country']);
  });
});
