import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FiltersResponseDto } from './dto/filters-response.dto';
import { MetaService } from './meta.service';

@ApiTags('Meta')
@Controller('meta')
export class MetaController {
  constructor(private readonly metaService: MetaService) {}

  @Get('filters')
  @ApiOperation({
    summary: 'Options for the employee filters',
    description:
      'Supported countries (with currency) and employment types from config; departments and job titles currently in use.',
  })
  @ApiOkResponse({ type: FiltersResponseDto })
  filters() {
    return this.metaService.filters();
  }
}
