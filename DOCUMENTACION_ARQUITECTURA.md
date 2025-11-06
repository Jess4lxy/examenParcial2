# Documentación de Arquitectura - Sistema WorkTrack

## 1. Diseño de la Arquitectura EDA

### Eventos Clave del Sistema

El sistema define tres eventos principales:

#### 1.1 Evento de Entrada (`employee.entry`)
Se emite cuando un empleado registra su entrada.

**Payload:**
```typescript
{
  employeeId: string;
  employeeName: string;
  date: string;
  entryTime: string;
  status: 'on_time' | 'late';
  minutesLate?: number;
}
```

**Cuándo se emite:**
- Al registrar entrada de un empleado
- Incluye información sobre si llegó a tiempo o tarde

#### 1.2 Evento de Salida (`employee.exit`)
Se emite cuando un empleado registra su salida.

**Payload:**
```typescript
{
  employeeId: string;
  employeeName: string;
  date: string;
  exitTime: string;
}
```

**Cuándo se emite:**
- Al registrar salida de un empleado

#### 1.3 Evento de Alerta (`employee.late`)
Se emite cuando se detecta un retraso.

**Payload:**
```typescript
{
  employeeId: string;
  employeeName: string;
  date: string;
  entryTime: string;
  expectedTime: string;
  minutesLate: number;
}
```

**Cuándo se emite:**
- Automáticamente cuando se detecta que un empleado llegó tarde
- Se emite junto con el evento de entrada si hay retraso

### Implementación de Emisores y Receptores

#### Emisor de Eventos

El `AttendanceService` actúa como emisor de eventos:

```typescript
// En AttendanceService.registerEntry()
const entryEvent: EntryEvent = {
  type: EventType.EMPLOYEE_ENTRY,
  timestamp: new Date(),
  payload: { ... }
};

this.eventBus.emit(entryEvent);
```

#### Receptores de Eventos

Los receptores se suscriben al Event Bus:

```typescript
// Suscripción a eventos
eventBus.subscribe(EventType.EMPLOYEE_ENTRY, (event) => {
  attendanceSubject.notify(event);
});
```

### Comunicación entre Módulos

```
┌─────────────────┐
│ AttendanceService│
│  (Lógica Negocio)│
└────────┬─────────┘
         │ emite eventos
         ↓
┌─────────────────┐
│   Event Bus     │ ←─── Núcleo de EDA
│  (Distribuidor) │
└────────┬─────────┘
         │ notifica a
         ↓
    ┌────┴────┐
    │         │
    ↓         ↓
┌─────────┐ ┌──────────────┐
│Observer │ │Notification  │
│Subject  │ │Service       │
└─────────┘ └──────────────┘
```

**Flujo de comunicación:**
1. **Service** ejecuta lógica de negocio
2. **Service** emite evento al Event Bus
3. **Event Bus** distribuye evento a todos los listeners
4. **Listeners** procesan el evento (notificaciones, actualización UI, etc.)

**Ventajas:**
- Los módulos no se conocen entre sí
- Fácil agregar nuevos listeners
- Sistema reactivo y escalable

## 2. Patrón Observer - Implementación y Justificación

### Implementación

#### 2.1 Interfaces

```typescript
// Observer
interface IObserver {
  update(event: SystemEvent): void;
}

// Subject
interface ISubject {
  attach(observer: IObserver): void;
  detach(observer: IObserver): void;
  notify(event: SystemEvent): void;
}
```

#### 2.2 Subject - AttendanceSubject

```typescript
class AttendanceSubject implements ISubject {
  private observers: IObserver[] = [];

  attach(observer: IObserver): void {
    this.observers.push(observer);
  }

  notify(event: SystemEvent): void {
    this.observers.forEach(observer => {
      observer.update(event);
    });
  }
}
```

#### 2.3 Observers

**NotificationService:**
```typescript
class NotificationService implements IObserver {
  update(event: SystemEvent): void {
    // Muestra notificación en consola
    this.displayNotification(event);
  }
}
```

**UIUpdateService:**
```typescript
class UIUpdateService implements IObserver {
  update(event: SystemEvent): void {
    // Actualiza la interfaz de usuario
    console.log('🖥️ [UI] Actualizando interfaz...');
  }
}
```

### Justificación del Patrón Observer

#### ¿Por qué se usa?

1. **Desacoplamiento**: El servicio no necesita conocer qué componentes necesitan ser notificados
2. **Extensibilidad**: Fácil agregar nuevos observers sin modificar código existente
3. **Responsabilidad única**: Cada observer tiene una función específica
4. **Notificaciones automáticas**: Cuando ocurre un evento, todos los observers se actualizan automáticamente

#### Relación con EDA

El patrón Observer complementa la arquitectura EDA:

- **EDA**: Comunicación entre módulos mediante eventos
- **Observer**: Actualización automática de componentes cuando ocurren eventos

```
Event Bus ──> Subject ──> Observers
  (EDA)        (Observer)
```

### Ejemplo Práctico

Cuando un empleado registra entrada:

1. **Event Bus** emite `employee.entry`
2. **Subject** recibe el evento y notifica a observers
3. **NotificationService** muestra alerta en consola
4. **UIUpdateService** actualiza la interfaz

**Resultado**: Múltiples componentes reaccionan automáticamente sin que el servicio los conozca.

## 3. Implementación Funcional

### 3.1 CRUD de Registros de Asistencia

#### CREATE
```typescript
// Registrar entrada
await attendanceService.registerEntry({
  employeeId: '1',
  date: '2024-01-15',
  entryTime: '09:00',
});
```

#### READ
```typescript
// Consultar diaria
await attendanceService.getDailyAttendance('2024-01-15');

// Consultar semanal
await attendanceService.getWeeklyAttendance('2024-03');

// Consultar por empleado
await attendanceService.getEmployeeAttendance('1');
```

#### UPDATE
```typescript
// Registrar salida (actualiza registro existente)
await attendanceService.registerExit({
  employeeId: '1',
  date: '2024-01-15',
  exitTime: '18:00',
});
```

#### DELETE
```typescript
await attendanceService.deleteAttendance('1');
```

### 3.2 Simulación de Eventos en Tiempo Real

El `TimeSimulator` permite simular eventos:

```typescript
// Simular entrada con retraso aleatorio
const simulatedTime = TimeSimulator.simulateEntryWithDelay(
  '09:00',  // Hora esperada
  30        // Máximo retraso en minutos
);
```

**Uso en el sistema:**
- Simula entradas/salidas de empleados
- Genera eventos en tiempo real
- Permite probar el sistema sin intervención manual

### 3.3 Validaciones

#### Validación de Horario
```typescript
// Formato HH:mm
if (!this.isValidTime(entryTime)) {
  throw new Error('Formato de hora inválido');
}
```

#### Validación de Duplicados
```typescript
const existing = await this.attendanceRepository.findByEmployeeAndDate(
  employeeId,
  date
);

if (existing && existing.entryTime) {
  throw new Error('Ya existe un registro de entrada');
}
```

#### Validación de Lógica
```typescript
// Salida debe ser posterior a entrada
if (this.compareTime(exitTime, entryTime) <= 0) {
  throw new Error('La hora de salida debe ser posterior a la entrada');
}
```

#### Validación de Empleado
```typescript
const employee = await this.employeeRepository.findById(employeeId);
if (!employee) {
  throw new Error('Empleado no encontrado');
}
```

### 3.4 Generación de Alertas por Retardos

El sistema detecta automáticamente retardos:

```typescript
private calculateStatus(entryTime: string, expectedTime: string) {
  const minutesDifference = this.compareTime(entryTime, expectedTime);
  
  if (minutesDifference <= 0) {
    return { status: 'on_time' };
  } else {
    return {
      status: 'late',
      minutesLate: minutesDifference,
    };
  }
}
```

**Cuando se detecta retraso:**
1. Se calcula el estado como `'late'`
2. Se calculan los minutos de retraso
3. Se emite evento `employee.late`
4. Se muestra alerta en consola

## Resumen de Arquitectura

### Componentes Principales

1. **Event Bus**: Núcleo de EDA, distribuye eventos
2. **AttendanceService**: Lógica de negocio y emisión de eventos
3. **AttendanceSubject**: Subject del patrón Observer
4. **NotificationService**: Observer que muestra notificaciones
5. **UIUpdateService**: Observer que actualiza UI

### Flujo Completo

```
Usuario registra entrada
    ↓
AttendanceService.registerEntry()
    ↓
Validaciones (empleado, duplicados, formato)
    ↓
Calcular estado (on_time/late)
    ↓
Guardar en repositorio
    ↓
Emitir evento al Event Bus
    ↓
Event Bus distribuye a listeners
    ↓
AttendanceSubject notifica observers
    ↓
NotificationService muestra alerta
    ↓
UIUpdateService actualiza interfaz
```

### Ventajas de esta Arquitectura

- ✅ **Desacoplamiento**: Módulos independientes
- ✅ **Escalabilidad**: Fácil agregar nuevos listeners/observers
- ✅ **Mantenibilidad**: Responsabilidades claras
- ✅ **Testeable**: Cada componente se puede probar independientemente
- ✅ **Reactivo**: Sistema responde automáticamente a eventos

