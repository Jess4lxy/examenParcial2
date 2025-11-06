import { AttendanceService } from '../services/AttendanceService';
import { RegisterEntryDTO, RegisterExitDTO, QueryAttendanceDTO } from '../models/Attendance';

/**
 * Controlador de Asistencia
 */
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  async registerEntry(req: { body: RegisterEntryDTO }) {
    try {
      const attendance = await this.attendanceService.registerEntry(req.body);
      return { status: 201, data: attendance };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async registerExit(req: { body: RegisterExitDTO }) {
    try {
      const attendance = await this.attendanceService.registerExit(req.body);
      return { status: 200, data: attendance };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async getDailyAttendance(req: { query: { date: string } }) {
    try {
      const attendances = await this.attendanceService.getDailyAttendance(req.query.date);
      return { status: 200, data: attendances };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async getWeeklyAttendance(req: { query: { week: string } }) {
    try {
      const attendances = await this.attendanceService.getWeeklyAttendance(req.query.week);
      return { status: 200, data: attendances };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async getAttendanceByDateRange(req: { query: { startDate: string; endDate: string } }) {
    try {
      const attendances = await this.attendanceService.getAttendanceByDateRange(
        req.query.startDate,
        req.query.endDate
      );
      return { status: 200, data: attendances };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async getEmployeeAttendance(req: { params: { employeeId: string } }) {
    try {
      const attendances = await this.attendanceService.getEmployeeAttendance(req.params.employeeId);
      return { status: 200, data: attendances };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async getAttendanceById(req: { params: { id: string } }) {
    try {
      const attendance = await this.attendanceService.getAttendanceById(req.params.id);
      if (!attendance) {
        return { status: 404, error: 'Registro de asistencia no encontrado' };
      }
      return { status: 200, data: attendance };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  async deleteAttendance(req: { params: { id: string } }) {
    try {
      const deleted = await this.attendanceService.deleteAttendance(req.params.id);
      if (!deleted) {
        return { status: 404, error: 'Registro no encontrado' };
      }
      return { status: 200, message: 'Registro eliminado exitosamente' };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }
}

