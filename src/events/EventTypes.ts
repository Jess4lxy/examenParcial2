/**
 * Tipos de eventos del sistema
 */
export enum EventType {
  EMPLOYEE_ENTRY = 'employee.entry',
  EMPLOYEE_EXIT = 'employee.exit',
  EMPLOYEE_LATE = 'employee.late',
  ATTENDANCE_REGISTERED = 'attendance.registered',
  ATTENDANCE_UPDATED = 'attendance.updated',
}

/**
 * Evento base
 */
export interface BaseEvent {
  type: EventType;
  timestamp: Date;
  payload: any;
}

/**
 * Evento de entrada
 */
export interface EntryEvent extends BaseEvent {
  type: EventType.EMPLOYEE_ENTRY;
  payload: {
    employeeId: string;
    employeeName: string;
    date: string;
    entryTime: string;
    status: 'on_time' | 'late';
    minutesLate?: number;
  };
}

/**
 * Evento de salida
 */
export interface ExitEvent extends BaseEvent {
  type: EventType.EMPLOYEE_EXIT;
  payload: {
    employeeId: string;
    employeeName: string;
    date: string;
    exitTime: string;
  };
}

/**
 * Evento de retraso
 */
export interface LateEvent extends BaseEvent {
  type: EventType.EMPLOYEE_LATE;
  payload: {
    employeeId: string;
    employeeName: string;
    date: string;
    entryTime: string;
    expectedTime: string;
    minutesLate: number;
  };
}

export type SystemEvent = EntryEvent | ExitEvent | LateEvent | BaseEvent;

