import mongoose from 'mongoose';

/**
 * Configuración de conexión a MongoDB
 */
export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private isConnected: boolean = false;

  private constructor() {}

  static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  /**
   * Conectar a MongoDB
   */
  async connect(uri: string = 'mongodb://localhost:27017/worktrack'): Promise<void> {
    if (this.isConnected) {
      console.log('✅ MongoDB ya está conectado');
      return;
    }

    try {
      await mongoose.connect(uri);
      this.isConnected = true;
      console.log('✅ Conectado a MongoDB:', uri);
    } catch (error) {
      console.error('❌ Error al conectar a MongoDB:', error);
      throw error;
    }
  }

  /**
   * Desconectar de MongoDB
   */
  async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('✅ Desconectado de MongoDB');
    } catch (error) {
      console.error('❌ Error al desconectar de MongoDB:', error);
      throw error;
    }
  }

  /**
   * Verificar estado de conexión
   */ 
  getConnectionStatus(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }
}

// Instancia singleton
export const databaseConnection = DatabaseConnection.getInstance();

