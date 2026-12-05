import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';
import { Employee } from './entities/employee.entity';
import { SalaryHistory } from './entities/salary-history.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Employee, SalaryHistory])],
  controllers: [EmployeesController],
  providers: [EmployeesService],
})
export class EmployeesModule {}
