import { Employee } from '../models/Employee';

/**
 * Repositorio de Empleados
 */
export interface IEmployeeRepository {
  findById(id: string): Promise<Employee | null>;
  findAll(): Promise<Employee[]>;
  create(employee: Omit<Employee, 'id'>): Promise<Employee>;
}

