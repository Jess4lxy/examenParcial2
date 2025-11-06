import mongoose, { Schema, Document } from 'mongoose';
import { Attendance, AttendanceStatus } from '../../models/Attendance';

/**
 * Interfaz del documento de Attendance en MongoDB
 */
export interface IAttendanceDocument extends Document, Omit<Attendance, 'id'> {}

/**
 * Schema de Attendance para MongoDB
 */
const AttendanceSchema = new Schema<IAttendanceDocument>(
  {
    employeeId: {
      type: String,
      required: true,
      index: true, // Índice para búsquedas rápidas
    },
    employeeName: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
      index: true, // Índice para búsquedas por fecha
      match: /^\d{4}-\d{2}-\d{2}$/, // Formato YYYY-MM-DD
    },
    entryTime: {
      type: String,
      default: null,
      match: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, // Formato HH:mm
    },
    exitTime: {
      type: String,
      default: null,
      match: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, // Formato HH:mm
    },
    status: {
      type: String,
      enum: ['on_time', 'late', 'absent', 'completed'],
      required: true,
      default: 'absent',
    },
    minutesLate: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
  }
);

// Índice compuesto para búsquedas por empleado y fecha
AttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

// Modelo de Mongoose
export const AttendanceModel = mongoose.model<IAttendanceDocument>('Attendance', AttendanceSchema);

