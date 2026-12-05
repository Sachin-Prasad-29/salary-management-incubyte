import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { COUNTRY_CODES } from '../../config/reference-data';

export class JobTitleInsightsQueryDto {
  @ApiProperty({
    description:
      'ISO country code; salaries are compared in this country’s currency.',
    enum: COUNTRY_CODES,
    example: 'IN',
  })
  @IsIn(COUNTRY_CODES)
  country: string;
}
