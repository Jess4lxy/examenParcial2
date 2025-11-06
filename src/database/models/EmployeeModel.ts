import mongoose, { Schema, Document } from 'mongoose';
import { Employee } from '../../models/Employee';

/**
 * Interfaz del documento de Employee en MongoDB
 */
export interface IEmployeeDocument extends Document, Omit<Employee, 'id'> {}

/**
 * Schema de Employee para MongoDB
 */
const EmployeeSchema = new Schema<IEmployeeDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    expectedEntryTime: {
      type: String,
      required: true,
      match: /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, // Formato HH:mm
    },
  },
  {
    timestamps: true, // Agrega createdAt y updatedAt automáticamente
  }
);

// Modelo de Mongoose
export const EmployeeModel = mongoose.model<IEmployeeDocument>('Employee', EmployeeSchema);

