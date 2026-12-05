import { Module } from '@nestjs/common';
import { EXCHANGE_RATES } from '../config/reference-data';
import { EXCHANGE_RATES_TOKEN } from './exchange-rates.token';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';

@Module({
  controllers: [InsightsController],
  providers: [
    InsightsService,
    { provide: EXCHANGE_RATES_TOKEN, useValue: EXCHANGE_RATES },
  ],
})
export class InsightsModule {}
