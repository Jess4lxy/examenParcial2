# Sistema WorkTrack - Registro de Asistencia de Empleados

Sistema completo de registro de asistencia implementado con **Arquitectura EDA (Event-Driven Architecture)** y **Patrón Observer**.

## 📋 Características

- ✅ **CRUD completo** de registros de asistencia
- ✅ **Arquitectura EDA** - Los módulos se comunican por eventos
- ✅ **Patrón Observer** - Notificaciones automáticas cuando se registran eventos
- ✅ **Validaciones** de horario y duplicados
- ✅ **Sistema de alertas** por retardos
- ✅ **Simulación de eventos** en tiempo real
- ✅ **Consultas** diarias, semanales y por rango de fechas

## 🏗️ Arquitectura

### Event-Driven Architecture (EDA)

El sistema utiliza un **Event Bus** central que permite que los módulos se comuniquen de forma desacoplada:

```
┌─────────────┐
│  Service    │ ──emite──> EventBus ──notifica──> Observers
│  (Business) │                                  │
└─────────────┘                                  ├─> NotificationService
                                                 ├─> UIUpdateService
                                                 └─> AttendanceSubject
```

**Eventos clave:**
- `employee.entry` - Empleado registra entrada
- `employee.exit` - Empleado registra salida
- `employee.late` - Alerta por retraso

### Patrón Observer

El patrón Observer se implementa para notificar automáticamente a los observadores cuando ocurren eventos:

- **Subject**: `AttendanceSubject` - Notifica a los observers
- **Observers**:
  - `NotificationService` - Muestra notificaciones en consola
  - `UIUpdateService` - Actualiza la interfaz de usuario

## 📁 Estructura del Proyecto

```
src/
├── models/
│   ├── Employee.ts          # Modelo de empleado
│   └── Attendance.ts        # Modelo de asistencia
├── database/
│   ├── connection.ts        # Conexión a MongoDB
│   └── models/
│       ├── EmployeeModel.ts # Schema de Mongoose para Employee
│       └── AttendanceModel.ts # Schema de Mongoose para Attendance
├── repositories/
│   ├── IEmployeeRepository.ts
│   ├── EmployeeRepository.ts # Implementación con MongoDB
│   ├── IAttendanceRepository.ts
│   └── AttendanceRepository.ts # Implementación con MongoDB
├── services/
│   └── AttendanceService.ts # Lógica de negocio y validaciones
├── controllers/
│   └── AttendanceController.ts
├── events/
│   ├── EventTypes.ts        # Tipos de eventos
│   └── EventBus.ts          # Event Bus (EDA)
├── observer/
│   └── Observer.ts          # Implementación del patrón Observer
├── utils/
│   └── TimeSimulator.ts     # Utilidades para simulación
└── index.ts                 # Punto de entrada y demostración
```

## 🚀 Instalación y Ejecución

### Requisitos Previos

- Node.js (v18 o superior)
- MongoDB (local o remoto)
  - **Local**: Instalar MongoDB Community Edition
  - **Remoto**: Usar MongoDB Atlas o cualquier instancia de MongoDB

### Instalación

```bash
npm install
```

### Configuración de MongoDB

1. **MongoDB Local**: Asegúrate de que MongoDB esté corriendo en `localhost:27017`

2. **Configurar URI de conexión** (opcional):
   - Copia `.env.example` a `.env`
   - Edita `.env` con tu URI de MongoDB:
   ```env
   MONGODB_URI=mongodb://localhost:27017/worktrack
   ```

3. **Sin archivo .env**: El sistema usará por defecto `mongodb://localhost:27017/worktrack`

### Compilación

```bash
npm run build
```

### Ejecución

```bash
# Modo desarrollo
npm run dev

# Modo producción
npm start
```

**Nota**: Asegúrate de que MongoDB esté corriendo antes de ejecutar la aplicación.

## 📝 Operaciones CRUD

### CREATE - Registrar Entrada

```typescript
await attendanceController.registerEntry({
  body: {
    employeeId: '1',
    date: '2024-01-15',
    entryTime: '09:00',
  },
});
```

### READ - Consultar Asistencia

```typescript
// Diaria
await attendanceController.getDailyAttendance({
  query: { date: '2024-01-15' },
});

// Semanal
await attendanceController.getWeeklyAttendance({
  query: { week: '2024-03' },
});

// Por empleado
await attendanceController.getEmployeeAttendance({
  params: { employeeId: '1' },
});
```

### UPDATE - Registrar Salida

```typescript
await attendanceController.registerExit({
  body: {
    employeeId: '1',
    date: '2024-01-15',
    exitTime: '18:00',
  },
});
```

### DELETE - Eliminar Registro

```typescript
await attendanceController.deleteAttendance({
  params: { id: '1' },
});
```

## 🔔 Validaciones Implementadas

1. **Validación de empleado**: Verifica que el empleado exista
2. **Validación de duplicados**: No permite registrar entrada duplicada el mismo día
3. **Validación de formato**: Hora en formato HH:mm
4. **Validación de lógica**: Salida debe ser posterior a entrada
5. **Cálculo de retrasos**: Detecta automáticamente si el empleado llegó tarde

## ⚡ Sistema de Eventos

### Cómo Funciona

1. **Emisor**: El `AttendanceService` emite eventos cuando ocurren acciones
2. **Event Bus**: El `EventBus` recibe y distribuye eventos a los listeners
3. **Observers**: Los observers (NotificationService, UIUpdateService) se suscriben y reaccionan

### Ejemplo de Flujo

```
1. Usuario registra entrada
   ↓
2. AttendanceService.registerEntry()
   ↓
3. Emite evento: employee.entry
   ↓
4. EventBus distribuye el evento
   ↓
5. AttendanceSubject notifica a observers
   ↓
6. NotificationService muestra alerta
   ↓
7. UIUpdateService actualiza interfaz
```

## 🎯 Patrón Observer - Explicación

### ¿Por qué Observer?

El patrón Observer permite que múltiples objetos se suscriban a eventos y reaccionen automáticamente cuando ocurren cambios, manteniendo un acoplamiento bajo.

### Componentes

1. **ISubject**: Interfaz que define cómo suscribir/desuscribir observers
2. **IObserver**: Interfaz que define cómo los observers reaccionan
3. **AttendanceSubject**: Implementación que mantiene lista de observers
4. **NotificationService**: Observer que muestra notificaciones
5. **UIUpdateService**: Observer que actualiza la UI

### Justificación

- **Desacoplamiento**: Los servicios no necesitan conocer los observers
- **Extensibilidad**: Fácil agregar nuevos observers sin modificar código existente
- **Mantenibilidad**: Cada observer tiene una responsabilidad única

## 💾 Base de Datos: MongoDB

El sistema utiliza **MongoDB** como base de datos NoSQL para almacenar los registros de empleados y asistencia.

### Características

- **Persistencia**: Los datos se guardan permanentemente en MongoDB
- **Índices**: Optimización de búsquedas por `employeeId` y `date`
- **Validaciones**: Schemas de Mongoose validan los datos antes de guardar
- **Índice único**: Previene duplicados de asistencia por empleado y fecha

### Colecciones

1. **employees**: Almacena información de empleados
2. **attendances**: Almacena registros de asistencia

### Configuración

La conexión se configura en `src/database/connection.ts` y puede ser personalizada mediante la variable de entorno `MONGODB_URI`.

## 📊 Modelo de Datos

### Employee

```typescript
{
  id: string;              // ObjectId de MongoDB convertido a string
  name: string;
  expectedEntryTime: string; // "09:00"
}
```

**Schema MongoDB:**
- `name`: String, requerido, trim
- `expectedEntryTime`: String, requerido, formato HH:mm
- `createdAt`, `updatedAt`: Timestamps automáticos

### Attendance

```typescript
{
  id: string;              // ObjectId de MongoDB convertido a string
  employeeId: string;
  employeeName: string;
  date: string;            // "2024-01-15"
  entryTime: string | null; // "09:00"
  exitTime: string | null;  // "18:00"
  status: 'on_time' | 'late' | 'absent' | 'completed';
  minutesLate?: number;
}
```

**Schema MongoDB:**
- `employeeId`: String, requerido, indexado
- `employeeName`: String, requerido
- `date`: String, requerido, indexado, formato YYYY-MM-DD
- `entryTime`, `exitTime`: String, formato HH:mm
- `status`: Enum, valores permitidos
- `minutesLate`: Number, opcional
- **Índice único compuesto**: `{ employeeId: 1, date: 1 }` - Previene duplicados
- `createdAt`, `updatedAt`: Timestamps automáticos

## 🔍 Ejemplo de Salida

Al ejecutar el sistema, verás:

```
╔════════════════════════════════════════════════════════════╗
║     SISTEMA WORKTRACK - REGISTRO DE ASISTENCIA            ║
║     Arquitectura EDA + Patrón Observer                    ║
╚════════════════════════════════════════════════════════════╝

📋 PASO 1: Creando empleados...
✅ Empleados creados:
   - Juan Pérez (ID: 1) - Hora esperada: 09:00
   ...

[EventBus] Emitiendo evento: employee.entry
✅ [09:00] Juan Pérez registró entrada a las 08:55
🔴 [09:15] ALERTA: María García llegó tarde (15 min)
```

## 📚 Documentación de Arquitectura

### Event-Driven Architecture (EDA)

**Definición**: Arquitectura donde los módulos se comunican exclusivamente a través de eventos.

**Ventajas**:
- Desacoplamiento entre módulos
- Escalabilidad
- Fácil agregar nuevos listeners
- Sistema reactivo

**Eventos clave del sistema**:
- `employee.entry` - Se emite cuando un empleado registra entrada
- `employee.exit` - Se emite cuando un empleado registra salida
- `employee.late` - Se emite cuando se detecta un retraso

### Patrón Observer

**Implementación**: 
- `AttendanceSubject` actúa como Subject
- `NotificationService` y `UIUpdateService` son Observers
- Cuando el Event Bus emite un evento, el Subject notifica a todos los Observers

**Justificación**: Permite que múltiples componentes reaccionen a los mismos eventos sin conocer la existencia de otros componentes.

## 🧪 Testing Manual

El archivo `index.ts` incluye una demostración completa que prueba:

1. ✅ Creación de empleados
2. ✅ Registro de entradas (puntuales y con retraso)
3. ✅ Validación de duplicados
4. ✅ Consultas diarias y por empleado
5. ✅ Registro de salidas
6. ✅ Simulación de eventos en tiempo real
7. ✅ Consultas por rango de fechas
8. ✅ Eliminación de registros

## 📝 Notas para el Examen

Este sistema demuestra:

- ✅ **Arquitectura EDA**: Comunicación por eventos entre módulos
- ✅ **Patrón Observer**: Actualización automática de componentes
- ✅ **CRUD completo**: Todas las operaciones básicas
- ✅ **Validaciones**: Horarios y duplicados
- ✅ **Alertas**: Sistema de notificaciones por retardos
- ✅ **Simulación**: Eventos en tiempo real

¡Listo para adaptar según los requerimientos específicos del examen!

