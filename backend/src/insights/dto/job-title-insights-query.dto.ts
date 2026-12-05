import { IsIn } from 'class-validator';
import { COUNTRY_CODES } from '../../config/reference-data';

export class JobTitleInsightsQueryDto {
  /**
   * ISO country code; salaries are compared in this country's currency.
   * @example "IN"
   */
  @IsIn(COUNTRY_CODES)
  country: string;
}
