/**
 * Sistema WorkTrack - Registro de Asistencia
 * Arquitectura EDA (Event-Driven Architecture) + Patrón Observer
 * Base de datos: MongoDB
 */

// Cargar variables de entorno desde .env
import dotenv from 'dotenv';
dotenv.config();

import { EmployeeRepository } from './repositories/EmployeeRepository';
import { AttendanceRepository } from './repositories/AttendanceRepository';
import { AttendanceService } from './services/AttendanceService';
import { AttendanceController } from './controllers/AttendanceController';
import { eventBus } from './events/EventBus';
import { EventType } from './events/EventTypes';
import { NotificationService, UIUpdateService, AttendanceSubject } from './observer/Observer';
import { TimeSimulator } from './utils/TimeSimulator';
import { databaseConnection } from './database/connection';

// ============================================
// CONFIGURACIÓN INICIAL
// ============================================

// Repositorios
const employeeRepository = new EmployeeRepository();
const attendanceRepository = new AttendanceRepository();

// Servicios
const attendanceService = new AttendanceService(
  attendanceRepository,
  employeeRepository,
  eventBus
);

// Controladores
const attendanceController = new AttendanceController(attendanceService);

// Observers (Patrón Observer)
const notificationService = new NotificationService();
const uiUpdateService = new UIUpdateService();
const attendanceSubject = new AttendanceSubject();

// Suscribir observers al subject
attendanceSubject.attach(notificationService);
attendanceSubject.attach(uiUpdateService);

// Conectar Event Bus con Subject (para que los eventos del EDA notifiquen a los observers)
eventBus.subscribe(EventType.EMPLOYEE_ENTRY, (event) => {
  attendanceSubject.notify(event);
});

eventBus.subscribe(EventType.EMPLOYEE_EXIT, (event) => {
  attendanceSubject.notify(event);
});

eventBus.subscribe(EventType.EMPLOYEE_LATE, (event) => {
  attendanceSubject.notify(event);
});

// ============================================
// FUNCIÓN PRINCIPAL
// ============================================

async function main() {
  try {
    // Conectar a MongoDB
    console.log('🔄 Conectando a MongoDB...\n');
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/worktrack';
    await databaseConnection.connect(mongoUri);
    console.log('');

    // Ejecutar aplicación
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║     SISTEMA WORKTRACK - REGISTRO DE ASISTENCIA            ║');
  console.log('║     Arquitectura EDA + Patrón Observer                    ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  // ============================================
  // 1. CREAR EMPLEADOS
  // ============================================
  console.log('📋 PASO 1: Creando empleados...\n');
  
  const employee1 = await employeeRepository.create({
    name: 'Juan Pérez',
    expectedEntryTime: '09:00',
  });

  const employee2 = await employeeRepository.create({
    name: 'María García',
    expectedEntryTime: '08:30',
  });

  const employee3 = await employeeRepository.create({
    name: 'Carlos López',
    expectedEntryTime: '09:15',
  });

  console.log(`✅ Empleados creados:`);
  console.log(`   - ${employee1.name} (ID: ${employee1.id}) - Hora esperada: ${employee1.expectedEntryTime}`);
  console.log(`   - ${employee2.name} (ID: ${employee2.id}) - Hora esperada: ${employee2.expectedEntryTime}`);
  console.log(`   - ${employee3.name} (ID: ${employee3.id}) - Hora esperada: ${employee3.expectedEntryTime}\n`);

  // ============================================
  // 2. REGISTRAR ENTRADAS (CRUD CREATE)
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📝 PASO 2: Registrando entradas (CREATE)\n');

  const today = TimeSimulator.getCurrentDate();

  // Entrada puntual
  console.log('1. Registrando entrada de Juan (puntual):');
  const entry1 = await attendanceController.registerEntry({
    body: {
      employeeId: employee1.id,
      date: today,
      entryTime: '08:55', // 5 minutos antes
    },
  });
  console.log(`   Resultado: ${JSON.stringify(entry1.data, null, 2)}\n`);

  // Entrada con retraso
  console.log('2. Registrando entrada de María (retraso):');
  const entry2 = await attendanceController.registerEntry({
    body: {
      employeeId: employee2.id,
      date: today,
      entryTime: '08:45', // 15 minutos tarde
    },
  });
  console.log(`   Resultado: ${JSON.stringify(entry2.data, null, 2)}\n`);

  // Entrada muy tarde
  console.log('3. Registrando entrada de Carlos (muy tarde):');
  const entry3 = await attendanceController.registerEntry({
    body: {
      employeeId: employee3.id,
      date: today,
      entryTime: '09:30', // 15 minutos tarde
    },
  });
  console.log(`   Resultado: ${JSON.stringify(entry3.data, null, 2)}\n`);

  // Intentar duplicado (debe fallar)
  console.log('4. Intentando registrar entrada duplicada (debe fallar):');
  const duplicateEntry = await attendanceController.registerEntry({
    body: {
      employeeId: employee1.id,
      date: today,
      entryTime: '10:00',
    },
  });
  console.log(`   Resultado: ${duplicateEntry.error || 'Error esperado'}\n`);

  // ============================================
  // 3. CONSULTAR ASISTENCIA (CRUD READ)
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔍 PASO 3: Consultando asistencia (READ)\n');

  // Consulta diaria
  console.log('1. Asistencia diaria:');
  const daily = await attendanceController.getDailyAttendance({
    query: { date: today },
  });
  if (daily.data) {
    console.log(`   Total registros: ${daily.data.length}`);
    daily.data.forEach((att: any) => {
      console.log(`   - ${att.employeeName}: ${att.entryTime} (${att.status})`);
    });
  }
  console.log('');

  // Consulta de un empleado
  console.log('2. Asistencia de Juan:');
  const employeeAtt = await attendanceController.getEmployeeAttendance({
    params: { employeeId: employee1.id },
  });
  console.log(`   Registros: ${JSON.stringify(employeeAtt.data, null, 2)}\n`);

  // ============================================
  // 4. REGISTRAR SALIDAS (CRUD UPDATE)
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚪 PASO 4: Registrando salidas (UPDATE)\n');

  console.log('1. Registrando salida de Juan:');
  const exit1 = await attendanceController.registerExit({
    body: {
      employeeId: employee1.id,
      date: today,
      exitTime: '17:30',
    },
  });
  console.log(`   Resultado: ${JSON.stringify(exit1.data, null, 2)}\n`);

  console.log('2. Registrando salida de María:');
  const exit2 = await attendanceController.registerExit({
    body: {
      employeeId: employee2.id,
      date: today,
      exitTime: '17:00',
    },
  });
  console.log(`   Resultado: ${JSON.stringify(exit2.data, null, 2)}\n`);

  // ============================================
  // 5. SIMULACIÓN DE EVENTOS EN TIEMPO REAL
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('⚡ PASO 5: Simulación de eventos en tiempo real\n');

  console.log('Simulando entrada de nuevo empleado...\n');
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const entry4 = await attendanceController.registerEntry({
    body: {
      employeeId: employee3.id,
      date: today,
      entryTime: TimeSimulator.simulateEntryWithDelay(employee3.expectedEntryTime, 20),
    },
  });

  await new Promise(resolve => setTimeout(resolve, 1000));

  // ============================================
  // 6. CONSULTA CON RANGO DE FECHAS
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 PASO 6: Consulta por rango de fechas\n');

  const range = await attendanceController.getAttendanceByDateRange({
    query: {
      startDate: today,
      endDate: today,
    },
  });
  console.log(`   Total registros en el rango: ${range.data?.length || 0}\n`);

  // ============================================
  // 7. ELIMINAR REGISTRO (CRUD DELETE)
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🗑️  PASO 7: Eliminando registro (DELETE)\n');

  if (entry3.data?.id) {
    const deleted = await attendanceController.deleteAttendance({
      params: { id: entry3.data.id },
    });
    console.log(`   ${deleted.message || deleted.error}\n`);
  }

  // ============================================
  // 8. RESUMEN DE EVENTOS Y NOTIFICACIONES
  // ============================================
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📋 RESUMEN FINAL\n');

  const finalDaily = await attendanceController.getDailyAttendance({
    query: { date: today },
  });

  if (finalDaily.data) {
    console.log(`Total de registros finales: ${finalDaily.data.length}`);
    console.log('\nDetalle de registros:');
    finalDaily.data.forEach((att: any) => {
      const statusIcon = att.status === 'late' ? '🔴' : att.status === 'on_time' ? '✅' : '✅';
      console.log(`   ${statusIcon} ${att.employeeName}: ${att.entryTime} - ${att.exitTime || 'Sin salida'} (${att.status})`);
      if (att.minutesLate) {
        console.log(`      ⚠️  Retraso: ${att.minutesLate} minutos`);
      }
    });
  }

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                    DEMOSTRACIÓN COMPLETA                   ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\n✅ CRUD completo implementado');
    console.log('✅ Arquitectura EDA (Event-Driven Architecture)');
    console.log('✅ Patrón Observer para notificaciones');
    console.log('✅ Validaciones de horario y duplicados');
    console.log('✅ Sistema de alertas por retardos');
    console.log('✅ Simulación de eventos en tiempo real');
    console.log('✅ Base de datos: MongoDB\n');

  } catch (error) {
    console.error('❌ Error en la aplicación:', error);
  } finally {
    // Desconectar de MongoDB
    console.log('\n🔄 Desconectando de MongoDB...');
    await databaseConnection.disconnect();
  }
}

// Ejecutar
main().catch(async (error) => {
  console.error('❌ Error fatal:', error);
  await databaseConnection.disconnect();
  process.exit(1);
});
