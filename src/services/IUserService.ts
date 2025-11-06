import { User, CreateUserDTO, UpdateUserDTO } from '../models/User';

/**
 * Interfaz del Servicio
 * Contiene la lógica de negocio
 * En algunas arquitecturas esto puede ser el UseCase o Interactor
 */
export interface IUserService {
  createUser(data: CreateUserDTO): Promise<User>;
  getUserById(id: string): Promise<User | null>;
  getAllUsers(): Promise<User[]>;
  updateUser(data: UpdateUserDTO): Promise<User | null>;
  deleteUser(id: string): Promise<boolean>;
}

