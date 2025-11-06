import { IUserRepository } from './IUserRepository';
import { User, CreateUserDTO, UpdateUserDTO } from '../models/User';

/**
 * Implementación del Repositorio
 * Aquí puedes cambiar la implementación:
 * - In-memory (para pruebas)
 * - Base de datos (SQL, NoSQL)
 * - API externa
 */
export class UserRepository implements IUserRepository {
  // Simulación de base de datos en memoria
  private users: User[] = [];
  private nextId = 1;

  async create(data: CreateUserDTO): Promise<User> {
    const newUser: User = {
      id: this.nextId.toString(),
      ...data,
    };
    this.nextId++;
    this.users.push(newUser);
    return { ...newUser };
  }

  async findById(id: string): Promise<User | null> {
    const user = this.users.find(u => u.id === id);
    return user ? { ...user } : null;
  }

  async findAll(): Promise<User[]> {
    return this.users.map(u => ({ ...u }));
  }

  async update(data: UpdateUserDTO): Promise<User | null> {
    const index = this.users.findIndex(u => u.id === data.id);
    if (index === -1) {
      return null;
    }

    const updatedUser: User = {
      ...this.users[index],
      ...data,
    };
    this.users[index] = updatedUser;
    return { ...updatedUser };
  }

  async delete(id: string): Promise<boolean> {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      return false;
    }
    this.users.splice(index, 1);
    return true;
  }
}

