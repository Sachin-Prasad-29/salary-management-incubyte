import { Paginated, PaginationMeta } from '../../common/dto/paginated';
import { Employee } from '../entities/employee.entity';

export class PaginationMetaDto implements PaginationMeta {
  /** @example 1 */
  page: number;

  /** @example 20 */
  limit: number;

  /** @example 10000 */
  total: number;

  /** @example 500 */
  totalPages: number;
}

export class PaginatedEmployeesDto implements Paginated<Employee> {
  data: Employee[];

  meta: PaginationMetaDto;
}
