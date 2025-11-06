import { Attendance, QueryAttendanceDTO } from '../models/Attendance';

/**
 * Repositorio de Asistencia
 */
export interface IAttendanceRepository {
  create(attendance: Omit<Attendance, 'id'>): Promise<Attendance>;
  findById(id: string): Promise<Attendance | null>;
  findByEmployeeAndDate(employeeId: string, date: string): Promise<Attendance | null>;
  findByEmployee(employeeId: string): Promise<Attendance[]>;
  findByDate(date: string): Promise<Attendance[]>;
  findByDateRange(startDate: string, endDate: string): Promise<Attendance[]>;
  update(id: string, attendance: Partial<Attendance>): Promise<Attendance | null>;
  delete(id: string): Promise<boolean>;
  query(criteria: QueryAttendanceDTO): Promise<Attendance[]>;
}

