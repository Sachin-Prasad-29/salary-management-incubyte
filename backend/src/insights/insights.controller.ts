import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  CountryInsightDto,
  DepartmentInsightDto,
  InsightsSummaryDto,
  JobTitleInsightsDto,
} from './dto/insights-response.dto';
import { JobTitleInsightsQueryDto } from './dto/job-title-insights-query.dto';
import { InsightsService } from './insights.service';

@ApiTags('Insights')
@Controller('insights')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get('summary')
  @ApiOperation({
    summary: 'Org-wide headcount and payroll',
    description:
      'Totals, average and median salary in USD, converted per employee using the exchange-rate snapshot.',
  })
  @ApiOkResponse({ type: InsightsSummaryDto })
  summary() {
    return this.insightsService.summary();
  }

  @Get('by-country')
  @ApiOperation({
    summary: 'Salary statistics per country',
    description:
      'Min, max, average and median in local currency, plus the average in USD for comparison. Ordered by country code.',
  })
  @ApiOkResponse({ type: [CountryInsightDto] })
  byCountry() {
    return this.insightsService.byCountry();
  }

  @Get('by-job-title')
  @ApiOperation({
    summary: 'Salary statistics per job title within a country',
    description: 'Amounts are in the country’s currency. Ordered by job title.',
  })
  @ApiOkResponse({ type: JobTitleInsightsDto })
  @ApiBadRequestResponse({ description: 'Missing or unsupported country' })
  byJobTitle(@Query() query: JobTitleInsightsQueryDto) {
    return this.insightsService.byJobTitle(query.country);
  }

  @Get('by-department')
  @ApiOperation({
    summary: 'Headcount and USD payroll per department',
    description: 'Ordered by department name.',
  })
  @ApiOkResponse({ type: [DepartmentInsightDto] })
  byDepartment() {
    return this.insightsService.byDepartment();
  }
}
