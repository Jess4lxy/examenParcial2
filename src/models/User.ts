/**
 * Modelo/Entidad base
 * Ejemplo: User - Puedes cambiarlo según la problemática del examen
 */
export interface User {
  id: string;
  name: string;
  email: string;
  age?: number;
}

/**
 * DTO para crear un usuario (sin id)
 */
export interface CreateUserDTO {
  name: string;
  email: string;
  age?: number;
}

/**
 * DTO para actualizar un usuario (todos los campos opcionales excepto id)
 */
export interface UpdateUserDTO {
  id: string;
  name?: string;
  email?: string;
  age?: number;
}

