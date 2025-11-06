import { User, CreateUserDTO, UpdateUserDTO } from '../models/User';

/**
 * Interfaz del Repositorio
 * Define las operaciones CRUD básicas
 * Adapta según la arquitectura requerida
 */
export interface IUserRepository {
  // CREATE
  create(data: CreateUserDTO): Promise<User>;
  
  // READ
  findById(id: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  
  // UPDATE
  update(data: UpdateUserDTO): Promise<User | null>;
  
  // DELETE
  delete(id: string): Promise<boolean>;
}

