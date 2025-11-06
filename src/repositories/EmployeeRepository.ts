import { IEmployeeRepository } from './IEmployeeRepository';
import { Employee } from '../models/Employee';
import { EmployeeModel, IEmployeeDocument } from '../database/models/EmployeeModel';

/**
 * Implementación del repositorio de empleados con MongoDB
 */
export class EmployeeRepository implements IEmployeeRepository {
  async findById(id: string): Promise<Employee | null> {
    try {
      const employee = await EmployeeModel.findById(id);
      if (!employee) {
        return null;
      }
      return this.mapToEmployee(employee);
    } catch (error) {
      console.error('Error al buscar empleado por ID:', error);
      throw error;
    }
  }

  async findAll(): Promise<Employee[]> {
    try {
      const employees = await EmployeeModel.find();
      return employees.map(emp => this.mapToEmployee(emp));
    } catch (error) {
      console.error('Error al buscar todos los empleados:', error);
      throw error;
    }
  }

  async create(employee: Omit<Employee, 'id'>): Promise<Employee> {
    try {
      const newEmployee = new EmployeeModel(employee);
      const saved = await newEmployee.save();
      return this.mapToEmployee(saved);
    } catch (error) {
      console.error('Error al crear empleado:', error);
      throw error;
    }
  }

  /**
   * Mapea el documento de MongoDB a la entidad Employee
   */
  private mapToEmployee(doc: IEmployeeDocument): Employee {
    return {
      id: (doc._id as any).toString(),
      name: doc.name,
      expectedEntryTime: doc.expectedEntryTime,
    };
  }
}

