import { IUserService } from '../services/IUserService';
import { CreateUserDTO, UpdateUserDTO } from '../models/User';

/**
 * Controlador
 * Maneja las peticiones HTTP (si es API REST)
 * O puede ser un Presenter/ViewModel según la arquitectura
 */
export class UserController {
  constructor(private userService: IUserService) {}

  // CREATE
  async create(req: { body: CreateUserDTO }) {
    try {
      const user = await this.userService.createUser(req.body);
      return { status: 201, data: user };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  // READ - Get by ID
  async getById(req: { params: { id: string } }) {
    try {
      const user = await this.userService.getUserById(req.params.id);
      if (!user) {
        return { status: 404, error: 'Usuario no encontrado' };
      }
      return { status: 200, data: user };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  // READ - Get All
  async getAll() {
    try {
      const users = await this.userService.getAllUsers();
      return { status: 200, data: users };
    } catch (error: any) {
      return { status: 500, error: error.message };
    }
  }

  // UPDATE
  async update(req: { body: UpdateUserDTO }) {
    try {
      const user = await this.userService.updateUser(req.body);
      if (!user) {
        return { status: 404, error: 'Usuario no encontrado' };
      }
      return { status: 200, data: user };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }

  // DELETE
  async delete(req: { params: { id: string } }) {
    try {
      const deleted = await this.userService.deleteUser(req.params.id);
      if (!deleted) {
        return { status: 404, error: 'Usuario no encontrado' };
      }
      return { status: 200, message: 'Usuario eliminado exitosamente' };
    } catch (error: any) {
      return { status: 400, error: error.message };
    }
  }
}

