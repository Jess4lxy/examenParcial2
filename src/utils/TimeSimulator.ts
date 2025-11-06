/**
 * Simulador de eventos en tiempo real
 * Permite simular entradas y salidas de empleados
 */
export class TimeSimulator {
  /**
   * Simular entrada con retraso aleatorio
   */
  static simulateEntryWithDelay(baseTime: string, maxDelayMinutes: number = 30): string {
    const [hours, minutes] = baseTime.split(':').map(Number);
    const delay = Math.floor(Math.random() * (maxDelayMinutes + 1));
    const totalMinutes = hours * 60 + minutes + delay;
    const newHours = Math.floor(totalMinutes / 60);
    const newMinutes = totalMinutes % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
  }

  /**
   * Obtener hora actual formateada
   */
  static getCurrentTime(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  /**
   * Obtener fecha actual formateada
   */
  static getCurrentDate(): string {
    const now = new Date();
    return now.toISOString().split('T')[0];
  }

  /**
   * Simular salida (horario laboral típico de 8 horas)
   */
  static simulateExit(entryTime: string, workHours: number = 8): string {
    const [hours, minutes] = entryTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + (workHours * 60);
    const newHours = Math.floor(totalMinutes / 60);
    const newMinutes = totalMinutes % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}`;
  }
}

