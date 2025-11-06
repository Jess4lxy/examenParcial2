import { IUserService } from './IUserService';
import { IUserRepository } from '../repositories/IUserRepository';
import { User, CreateUserDTO, UpdateUserDTO } from '../models/User';

/**
 * Implementación del Servicio
 * Aquí va la lógica de negocio
 * Validaciones, transformaciones, etc.
 */
export class UserService implements IUserService {
  constructor(private repository: IUserRepository) {}

  async createUser(data: CreateUserDTO): Promise<User> {
    // Validaciones de negocio
    if (!data.name || data.name.trim().length === 0) {
      throw new Error('El nombre es requerido');
    }
    if (!data.email || !data.email.includes('@')) {
      throw new Error('El email debe ser válido');
    }

    // Lógica de negocio adicional aquí
    return this.repository.create(data);
  }

  async getUserById(id: string): Promise<User | null> {
    if (!id) {
      throw new Error('El ID es requerido');
    }
    return this.repository.findById(id);
  }

  async getAllUsers(): Promise<User[]> {
    return this.repository.findAll();
  }

  async updateUser(data: UpdateUserDTO): Promise<User | null> {
    if (!data.id) {
      throw new Error('El ID es requerido');
    }

    // Validaciones opcionales
    if (data.email && !data.email.includes('@')) {
      throw new Error('El email debe ser válido');
    }

    return this.repository.update(data);
  }

  async deleteUser(id: string): Promise<boolean> {
    if (!id) {
      throw new Error('El ID es requerido');
    }
    return this.repository.delete(id);
  }
}

