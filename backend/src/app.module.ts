import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { buildTypeOrmOptions, envFilePaths } from './config/database.config';
import { EmployeesModule } from './employees/employees.module';
import { HealthModule } from './health/health.module';
import { InsightsModule } from './insights/insights.module';
import { MetaModule } from './meta/meta.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFilePaths(process.env.NODE_ENV),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: buildTypeOrmOptions,
    }),
    EmployeesModule,
    HealthModule,
    InsightsModule,
    MetaModule,
  ],
})
export class AppModule {}
