import { IAttendanceRepository } from './IAttendanceRepository';
import { Attendance, QueryAttendanceDTO } from '../models/Attendance';
import { AttendanceModel, IAttendanceDocument } from '../database/models/AttendanceModel';

/**
 * Implementación del repositorio de asistencia con MongoDB
 */
export class AttendanceRepository implements IAttendanceRepository {
  async create(attendance: Omit<Attendance, 'id'>): Promise<Attendance> {
    try {
      const newAttendance = new AttendanceModel(attendance);
      const saved = await newAttendance.save();
      return this.mapToAttendance(saved);
    } catch (error: any) {
      if (error.code === 11000) {
        // Error de duplicado (índice único)
        throw new Error('Ya existe un registro de asistencia para este empleado en esta fecha');
      }
      console.error('Error al crear asistencia:', error);
      throw error;
    }
  }

  async findById(id: string): Promise<Attendance | null> {
    try {
      const attendance = await AttendanceModel.findById(id);
      if (!attendance) {
        return null;
      }
      return this.mapToAttendance(attendance);
    } catch (error) {
      console.error('Error al buscar asistencia por ID:', error);
      throw error;
    }
  }

  async findByEmployeeAndDate(employeeId: string, date: string): Promise<Attendance | null> {
    try {
      const attendance = await AttendanceModel.findOne({ employeeId, date });
      if (!attendance) {
        return null;
      }
      return this.mapToAttendance(attendance);
    } catch (error) {
      console.error('Error al buscar asistencia por empleado y fecha:', error);
      throw error;
    }
  }

  async findByEmployee(employeeId: string): Promise<Attendance[]> {
    try {
      const attendances = await AttendanceModel.find({ employeeId }).sort({ date: -1 });
      return attendances.map(att => this.mapToAttendance(att));
    } catch (error) {
      console.error('Error al buscar asistencia por empleado:', error);
      throw error;
    }
  }

  async findByDate(date: string): Promise<Attendance[]> {
    try {
      const attendances = await AttendanceModel.find({ date });
      return attendances.map(att => this.mapToAttendance(att));
    } catch (error) {
      console.error('Error al buscar asistencia por fecha:', error);
      throw error;
    }
  }

  async findByDateRange(startDate: string, endDate: string): Promise<Attendance[]> {
    try {
      const attendances = await AttendanceModel.find({
        date: { $gte: startDate, $lte: endDate },
      }).sort({ date: 1 });
      return attendances.map(att => this.mapToAttendance(att));
    } catch (error) {
      console.error('Error al buscar asistencia por rango de fechas:', error);
      throw error;
    }
  }

  async update(id: string, attendance: Partial<Attendance>): Promise<Attendance | null> {
    try {
      const updated = await AttendanceModel.findByIdAndUpdate(
        id,
        { $set: attendance },
        { new: true, runValidators: true }
      );
      if (!updated) {
        return null;
      }
      return this.mapToAttendance(updated);
    } catch (error) {
      console.error('Error al actualizar asistencia:', error);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await AttendanceModel.findByIdAndDelete(id);
      return result !== null;
    } catch (error) {
      console.error('Error al eliminar asistencia:', error);
      throw error;
    }
  }

  async query(criteria: QueryAttendanceDTO): Promise<Attendance[]> {
    try {
      const query: any = {};

      if (criteria.employeeId) {
        query.employeeId = criteria.employeeId;
      }

      if (criteria.date) {
        query.date = criteria.date;
      }

      if (criteria.startDate && criteria.endDate) {
        query.date = { $gte: criteria.startDate, $lte: criteria.endDate };
      }

      if (criteria.week) {
        // Formato YYYY-WW
        const [year, week] = criteria.week.split('-');
        const startOfWeek = this.getStartOfWeek(parseInt(year), parseInt(week));
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6);
        
        const startDateStr = startOfWeek.toISOString().split('T')[0];
        const endDateStr = endOfWeek.toISOString().split('T')[0];
        
        query.date = { $gte: startDateStr, $lte: endDateStr };
      }

      const attendances = await AttendanceModel.find(query).sort({ date: -1 });
      return attendances.map(att => this.mapToAttendance(att));
    } catch (error) {
      console.error('Error al consultar asistencia:', error);
      throw error;
    }
  }

  /**
   * Mapea el documento de MongoDB a la entidad Attendance
   */
  private mapToAttendance(doc: IAttendanceDocument): Attendance {
    return {
      id: (doc._id as any).toString(),
      employeeId: doc.employeeId,
      employeeName: doc.employeeName,
      date: doc.date,
      entryTime: doc.entryTime,
      exitTime: doc.exitTime,
      status: doc.status,
      minutesLate: doc.minutesLate || undefined,
    };
  }

  /**
   * Obtiene el inicio de una semana específica
   */
  private getStartOfWeek(year: number, week: number): Date {
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dow = simple.getDay();
    const ISOweekStart = simple;
    if (dow <= 4) {
      ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
    } else {
      ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
    }
    return ISOweekStart;
  }
}

