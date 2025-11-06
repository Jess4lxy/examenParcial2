import { SystemEvent } from '../events/EventTypes';

/**
 * Interfaz Observer del patrón Observer
 */
export interface IObserver {
  update(event: SystemEvent): void;
}

/**
 * Interfaz Subject del patrón Observer
 */
export interface ISubject {
  attach(observer: IObserver): void;
  detach(observer: IObserver): void;
  notify(event: SystemEvent): void;
}

/**
 * NotificationService - Implementa Observer para notificaciones
 */
export class NotificationService implements IObserver {
  private notifications: SystemEvent[] = [];

  update(event: SystemEvent): void {
    this.notifications.push(event);
    this.displayNotification(event);
  }

  private displayNotification(event: SystemEvent): void {
    const timestamp = new Date().toLocaleTimeString();
    
    switch (event.type) {
      case 'employee.entry':
        const entryEvent = event as any;
        if (entryEvent.payload.status === 'late') {
          console.log(`🔴 [${timestamp}] ALERTA: ${entryEvent.payload.employeeName} llegó tarde (${entryEvent.payload.minutesLate} min)`);
        } else {
          console.log(`✅ [${timestamp}] ${entryEvent.payload.employeeName} registró entrada a las ${entryEvent.payload.entryTime}`);
        }
        break;
      
      case 'employee.exit':
        const exitEvent = event as any;
        console.log(`🚪 [${timestamp}] ${exitEvent.payload.employeeName} registró salida a las ${exitEvent.payload.exitTime}`);
        break;
      
      case 'employee.late':
        const lateEvent = event as any;
        console.log(`⚠️  [${timestamp}] RETRASO: ${lateEvent.payload.employeeName} llegó ${lateEvent.payload.minutesLate} minutos tarde`);
        break;
      
      default:
        console.log(`📢 [${timestamp}] Evento: ${event.type}`);
    }
  }

  getNotifications(): SystemEvent[] {
    return [...this.notifications];
  }

  clearNotifications(): void {
    this.notifications = [];
  }
}

/**
 * UIUpdateService - Observer para actualizar la interfaz
 */
export class UIUpdateService implements IObserver {
  private updates: SystemEvent[] = [];

  update(event: SystemEvent): void {
    this.updates.push(event);
    console.log(`🖥️  [UI] Actualizando interfaz por evento: ${event.type}`);
    // Aquí se actualizaría la interfaz de usuario real
  }

  getUpdates(): SystemEvent[] {
    return [...this.updates];
  }
}

/**
 * AttendanceSubject - Subject que notifica a los observers
 */
export class AttendanceSubject implements ISubject {
  private observers: IObserver[] = [];

  attach(observer: IObserver): void {
    const exists = this.observers.includes(observer);
    if (!exists) {
      this.observers.push(observer);
      console.log(`[Subject] Observer agregado. Total: ${this.observers.length}`);
    }
  }

  detach(observer: IObserver): void {
    const index = this.observers.indexOf(observer);
    if (index > -1) {
      this.observers.splice(index, 1);
      console.log(`[Subject] Observer removido. Total: ${this.observers.length}`);
    }
  }

  notify(event: SystemEvent): void {
    console.log(`[Subject] Notificando a ${this.observers.length} observers`);
    this.observers.forEach(observer => {
      observer.update(event);
    });
  }
}

