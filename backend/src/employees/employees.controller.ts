import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { ChangeSalaryDto } from './dto/change-salary.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { ListEmployeesQueryDto } from './dto/list-employees-query.dto';
import { PaginatedEmployeesDto } from './dto/paginated-employees.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeesService } from './employees.service';
import { Employee } from './entities/employee.entity';
import { SalaryHistory } from './entities/salary-history.entity';
import {
  CHANGE_SALARY_EXAMPLES,
  CREATE_EMPLOYEE_EXAMPLES,
  UPDATE_EMPLOYEE_EXAMPLES,
} from './employees.swagger-examples';

const EmployeeIdParam = () =>
  ApiParam({ name: 'id', format: 'uuid', description: 'Employee ID' });
const NotFound = () =>
  ApiNotFoundResponse({ description: 'Employee not found' });
const Invalid = () =>
  ApiBadRequestResponse({ description: 'Validation failed' });

@ApiTags('Employees')
@ApiExtraModels(CreateEmployeeDto, UpdateEmployeeDto, ChangeSalaryDto)
@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @ApiOperation({
    summary: 'Create an employee',
    description:
      'Currency is derived from the country. An "Initial salary" history entry is recorded at the hire date.',
  })
  @ApiBody({
    schema: { $ref: getSchemaPath(CreateEmployeeDto) },
    examples: CREATE_EMPLOYEE_EXAMPLES,
  })
  @ApiCreatedResponse({ type: Employee })
  @Invalid()
  @ApiConflictResponse({ description: 'Employee code or email already exists' })
  create(@Body() dto: CreateEmployeeDto) {
    return this.employeesService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List employees',
    description:
      'Paginated, with case-insensitive search, filters and sorting.',
  })
  @ApiOkResponse({ type: PaginatedEmployeesDto })
  @Invalid()
  findAll(@Query() query: ListEmployeesQueryDto) {
    return this.employeesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an employee' })
  @EmployeeIdParam()
  @ApiOkResponse({ type: Employee })
  @NotFound()
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.employeesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update employee details',
    description:
      'Salary and country cannot be changed here: use the salary endpoint for pay changes; country is fixed after creation.',
  })
  @EmployeeIdParam()
  @ApiBody({
    schema: { $ref: getSchemaPath(UpdateEmployeeDto) },
    examples: UPDATE_EMPLOYEE_EXAMPLES,
  })
  @ApiOkResponse({ type: Employee })
  @Invalid()
  @NotFound()
  @ApiConflictResponse({ description: 'Employee code or email already exists' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.employeesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete an employee',
    description: 'Also deletes their salary history.',
  })
  @EmployeeIdParam()
  @ApiNoContentResponse({ description: 'Employee deleted' })
  @NotFound()
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.employeesService.remove(id);
  }

  @Patch(':id/salary')
  @ApiOperation({
    summary: 'Change an employee’s salary',
    description:
      'Updates the salary and records the change (previous value, new value, reason, effective date) in the salary history, atomically.',
  })
  @EmployeeIdParam()
  @ApiBody({
    schema: { $ref: getSchemaPath(ChangeSalaryDto) },
    examples: CHANGE_SALARY_EXAMPLES,
  })
  @ApiOkResponse({ type: Employee })
  @ApiBadRequestResponse({
    description: 'Validation failed or the new salary equals the current one',
  })
  @NotFound()
  changeSalary(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeSalaryDto,
  ) {
    return this.employeesService.changeSalary(id, dto);
  }

  @Get(':id/salary-history')
  @ApiOperation({ summary: 'Get salary history, newest first' })
  @EmployeeIdParam()
  @ApiOkResponse({ type: [SalaryHistory] })
  @NotFound()
  getSalaryHistory(@Param('id', ParseUUIDPipe) id: string) {
    return this.employeesService.getSalaryHistory(id);
  }
}
