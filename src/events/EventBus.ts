import { SystemEvent, EventType } from './EventTypes';

/**
 * Event Bus - Núcleo de la arquitectura EDA
 * Permite que los módulos se comuniquen a través de eventos
 */
export class EventBus {
  private listeners: Map<EventType, Array<(event: SystemEvent) => void>> = new Map();

  /**
   * Suscribirse a un tipo de evento
   */
  subscribe(eventType: EventType, callback: (event: SystemEvent) => void): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    
    const callbacks = this.listeners.get(eventType)!;
    callbacks.push(callback);

    // Retornar función de unsubscribe
    return () => {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    };
  }

  /**
   * Emitir un evento
   */
  emit(event: SystemEvent): void {
    const eventListeners = this.listeners.get(event.type) || [];
    
    console.log(`[EventBus] Emitiendo evento: ${event.type}`, {
      timestamp: event.timestamp.toISOString(),
      payload: event.payload,
    });

    // Ejecutar todos los listeners suscritos
    eventListeners.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error(`[EventBus] Error en listener de ${event.type}:`, error);
      }
    });
  }

  /**
   * Obtener todos los listeners de un tipo de evento
   */
  getListenersCount(eventType: EventType): number {
    return this.listeners.get(eventType)?.length || 0;
  }

  /**
   * Limpiar todos los listeners
   */
  clear(): void {
    this.listeners.clear();
  }
}

// Instancia singleton del Event Bus
export const eventBus = new EventBus();

