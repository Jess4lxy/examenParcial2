/**
 * Modelo de Registro de Asistencia
 */
export type AttendanceStatus = 'on_time' | 'late' | 'absent' | 'completed';

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // Formato YYYY-MM-DD
  entryTime: string | null; // Formato HH:mm
  exitTime: string | null; // Formato HH:mm
  status: AttendanceStatus;
  minutesLate?: number; // Minutos de retraso si aplica
}

/**
 * DTO para registrar entrada
 */
export interface RegisterEntryDTO {
  employeeId: string;
  date: string;
  entryTime: string;
}

/**
 * DTO para registrar salida
 */
export interface RegisterExitDTO {
  employeeId: string;
  date: string;
  exitTime: string;
}

/**
 * DTO para consultar asistencia
 */
export interface QueryAttendanceDTO {
  employeeId?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  week?: string; // Formato YYYY-WW
}

