import { IAttendanceRepository } from '../repositories/IAttendanceRepository';
import { IEmployeeRepository } from '../repositories/IEmployeeRepository';
import { Attendance, RegisterEntryDTO, RegisterExitDTO, AttendanceStatus } from '../models/Attendance';
import { eventBus, EventBus } from '../events/EventBus';
import { EventType, EntryEvent, ExitEvent, LateEvent } from '../events/EventTypes';

/**
 * Servicio de Asistencia
 * Contiene la lógica de negocio y validaciones
 */
export class AttendanceService {
  constructor(
    private attendanceRepository: IAttendanceRepository,
    private employeeRepository: IEmployeeRepository,
    private eventBus: EventBus = eventBus
  ) {}

  /**
   * Registrar entrada de empleado
   */
  async registerEntry(dto: RegisterEntryDTO): Promise<Attendance> {
    // Validaciones
    const employee = await this.employeeRepository.findById(dto.employeeId);
    if (!employee) {
      throw new Error(`Empleado con ID ${dto.employeeId} no encontrado`);
    }

    // Verificar si ya existe un registro para este día
    const existing = await this.attendanceRepository.findByEmployeeAndDate(
      dto.employeeId,
      dto.date
    );

    if (existing && existing.entryTime) {
      throw new Error(`Ya existe un registro de entrada para ${employee.name} en la fecha ${dto.date}`);
    }

    // Validar formato de hora
    if (!this.isValidTime(dto.entryTime)) {
      throw new Error('Formato de hora inválido. Use HH:mm (ej: 09:00)');
    }

    // Calcular estado y retraso
    const { status, minutesLate } = this.calculateStatus(
      dto.entryTime,
      employee.expectedEntryTime
    );

    // Crear o actualizar registro
    let attendance: Attendance;
    
    if (existing) {
      // Actualizar registro existente
      attendance = await this.attendanceRepository.update(existing.id, {
        entryTime: dto.entryTime,
        status: status,
        minutesLate: minutesLate,
      }) as Attendance;
    } else {
      // Crear nuevo registro
      attendance = await this.attendanceRepository.create({
        employeeId: dto.employeeId,
        employeeName: employee.name,
        date: dto.date,
        entryTime: dto.entryTime,
        exitTime: null,
        status: status,
        minutesLate: minutesLate,
      });
    }

    // Emitir eventos
    this.emitEntryEvent(attendance, employee, minutesLate);

    return attendance;
  }

  /**
   * Registrar salida de empleado
   */
  async registerExit(dto: RegisterExitDTO): Promise<Attendance> {
    // Validaciones
    const employee = await this.employeeRepository.findById(dto.employeeId);
    if (!employee) {
      throw new Error(`Empleado con ID ${dto.employeeId} no encontrado`);
    }

    // Buscar registro del día
    const existing = await this.attendanceRepository.findByEmployeeAndDate(
      dto.employeeId,
      dto.date
    );

    if (!existing) {
      throw new Error(`No existe registro de entrada para ${employee.name} en la fecha ${dto.date}`);
    }

    if (!existing.entryTime) {
      throw new Error(`No se puede registrar salida sin entrada previa`);
    }

    if (existing.exitTime) {
      throw new Error(`Ya existe un registro de salida para ${employee.name} en la fecha ${dto.date}`);
    }

    // Validar formato de hora
    if (!this.isValidTime(dto.exitTime)) {
      throw new Error('Formato de hora inválido. Use HH:mm (ej: 18:00)');
    }

    // Validar que la salida sea después de la entrada
    if (this.compareTime(dto.exitTime, existing.entryTime) <= 0) {
      throw new Error('La hora de salida debe ser posterior a la hora de entrada');
    }

    // Actualizar registro
    const attendance = await this.attendanceRepository.update(existing.id, {
      exitTime: dto.exitTime,
      status: 'completed' as AttendanceStatus,
    }) as Attendance;

    // Emitir evento de salida
    this.emitExitEvent(attendance, employee);

    return attendance;
  }

  /**
   * Consultar asistencia diaria
   */
  async getDailyAttendance(date: string): Promise<Attendance[]> {
    return this.attendanceRepository.findByDate(date);
  }

  /**
   * Consultar asistencia semanal
   */
  async getWeeklyAttendance(week: string): Promise<Attendance[]> {
    return this.attendanceRepository.query({ week });
  }

  /**
   * Consultar asistencia por rango de fechas
   */
  async getAttendanceByDateRange(startDate: string, endDate: string): Promise<Attendance[]> {
    return this.attendanceRepository.findByDateRange(startDate, endDate);
  }

  /**
   * Consultar asistencia de un empleado
   */
  async getEmployeeAttendance(employeeId: string): Promise<Attendance[]> {
    return this.attendanceRepository.findByEmployee(employeeId);
  }

  /**
   * Obtener un registro por ID
   */
  async getAttendanceById(id: string): Promise<Attendance | null> {
    return this.attendanceRepository.findById(id);
  }

  /**
   * Eliminar un registro
   */
  async deleteAttendance(id: string): Promise<boolean> {
    return this.attendanceRepository.delete(id);
  }

  /**
   * Actualizar un registro
   */
  async updateAttendance(id: string, updates: Partial<Attendance>): Promise<Attendance | null> {
    return this.attendanceRepository.update(id, updates);
  }

  // Métodos privados de utilidad

  private isValidTime(time: string): boolean {
    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(time);
  }

  private compareTime(time1: string, time2: string): number {
    const [h1, m1] = time1.split(':').map(Number);
    const [h2, m2] = time2.split(':').map(Number);
    const total1 = h1 * 60 + m1;
    const total2 = h2 * 60 + m2;
    return total1 - total2;
  }

  private calculateStatus(entryTime: string, expectedTime: string): {
    status: AttendanceStatus;
    minutesLate?: number;
  } {
    const minutesDifference = this.compareTime(entryTime, expectedTime);

    if (minutesDifference <= 0) {
      return { status: 'on_time' };
    } else {
      return {
        status: 'late',
        minutesLate: minutesDifference,
      };
    }
  }

  private emitEntryEvent(
    attendance: Attendance,
    employee: { id: string; name: string; expectedEntryTime: string },
    minutesLate?: number
  ): void {
    // Asegurar que el status sea 'on_time' o 'late' para el evento
    const eventStatus: 'on_time' | 'late' = 
      attendance.status === 'on_time' || attendance.status === 'late' 
        ? attendance.status 
        : 'on_time';

    const entryEvent: EntryEvent = {
      type: EventType.EMPLOYEE_ENTRY,
      timestamp: new Date(),
      payload: {
        employeeId: attendance.employeeId,
        employeeName: attendance.employeeName,
        date: attendance.date,
        entryTime: attendance.entryTime!,
        status: eventStatus,
        minutesLate: minutesLate,
      },
    };

    this.eventBus.emit(entryEvent);

    // Si hay retraso, emitir evento adicional de alerta
    if (attendance.status === 'late' && minutesLate) {
      const lateEvent: LateEvent = {
        type: EventType.EMPLOYEE_LATE,
        timestamp: new Date(),
        payload: {
          employeeId: attendance.employeeId,
          employeeName: attendance.employeeName,
          date: attendance.date,
          entryTime: attendance.entryTime!,
          expectedTime: employee.expectedEntryTime,
          minutesLate: minutesLate,
        },
      };

      this.eventBus.emit(lateEvent);
    }
  }

  private emitExitEvent(
    attendance: Attendance,
    employee: { id: string; name: string }
  ): void {
    const exitEvent: ExitEvent = {
      type: EventType.EMPLOYEE_EXIT,
      timestamp: new Date(),
      payload: {
        employeeId: attendance.employeeId,
        employeeName: attendance.employeeName,
        date: attendance.date,
        exitTime: attendance.exitTime!,
      },
    };

    this.eventBus.emit(exitEvent);
  }
}

