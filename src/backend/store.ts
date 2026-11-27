/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend Data Store (PostgreSQL 3FN In-Memory Implementation)
 * Basado en Modelo Físico SDD v2.0 - Universidad Continental 2026
 * 14 tablas relacionales, 4 ENUMs, triggers de auditoría y cálculo geoespacial.
 */

export type EstadoCuenta = 'PENDIENTE' | 'APROBADO' | 'SUSPENDIDO';
export type TipoLicencia = 'A_IIB' | 'A_IIIA' | 'A_IIIB' | 'A_IIIC';
export type EstadoServicio = 'EN_SERVICIO' | 'SIN_SENAL' | 'FINALIZADO';
export type EstadoRuta = 'ACTIVA' | 'INACTIVA';
export type NivelOcupacion = 'LIBRE' | 'MEDIO' | 'LLENO';

// 5.2 usuario
export interface Usuario {
  id: string;
  correo: string;
  password_hash: string;
  estado: EstadoCuenta;
  intentos_fallidos: number;
  bloqueado_hasta: string | null;
}

// 5.7 empresa
export interface Empresa {
  id: string;
  nombre: string;
}

// 5.3 conductor
export interface Conductor {
  usuario_id: string;
  empresa_id: string;
  dni: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  licencia: TipoLicencia;
  consentimiento_datos: boolean;
  fecha_consentimiento: string;
}

// 5.4 administrador
export interface Administrador {
  usuario_id: string;
  nombre_completo: string;
}

// 5.5 token_revocado
export interface TokenRevocado {
  jti: string;
  usuario_id: string;
  expira_en: string;
}

// 5.6 token_recuperacion
export interface TokenRecuperacion {
  token: string;
  usuario_id: string;
  expira_en: string;
  usado: boolean;
}

// 5.8 vehiculo
export interface Vehiculo {
  id: string;
  empresa_id: string;
  placa: string;
  capacidad_maxima: number;
}

// 5.9 ruta
export interface Ruta {
  id: string;
  codigo: string;
  nombre: string;
  estado: EstadoRuta;
}

// 5.10 paradero
export interface Paradero {
  id: string;
  codigo: string;
  nombre: string;
  latitud: number;
  longitud: number;
  direccion: string;
}

// 5.11 tramo
export interface Tramo {
  id: string;
  ruta_id: string;
  origen_id: string;
  destino_id: string;
  orden: number;
  distancia_metros: number;
  coordenadas: Array<[number, number]>;
}

// 5.12 tarifa (RF-4.1 y RF-4.2)
export interface Tarifa {
  id: string;
  ruta_id: string;
  tarifa_base: number;
  costo_km: number;
  recargo_nocturno: number;
  factor_pico: number;
  vigente_desde: string;
  vigente_hasta: string | null;
}

// 5.13 servicio_activo
export interface ServicioActivo {
  id: string;
  vehiculo_id: string;
  conductor_id: string;
  ruta_id: string;
  estado: EstadoServicio;
  pasajeros_actuales: number;
  hora_inicio: string;
  hora_fin: string | null;
  // Campo derivado según Modelo Físico BD
  nivel_ocupacion?: NivelOcupacion;
}

// 5.14 posicion_gps
export interface PosicionGPS {
  id: string;
  servicio_id: string;
  latitud: number;
  longitud: number;
  velocidad_kmh: number;
  rumbo_grados: number;
  timestamp: string;
}

// 5.15 registro_auditoria (Auditoría Administrativa RF-4.2)
export interface RegistroAuditoria {
  id: string;
  administrador_id: string;
  entidad_modificada: string;
  registro_id: string;
  accion: 'INSERT' | 'UPDATE' | 'DELETE';
  datos_anteriores: any;
  datos_nuevos: any;
  timestamp: string;
  ip_origen: string;
}

/**
 * In-Memory Database Store Initialized with Seed Data from Arequipa SIT
 */
class EnrutaDatabase {
  usuarios: Usuario[] = [];
  empresas: Empresa[] = [];
  conductores: Conductor[] = [];
  administradores: Administrador[] = [];
  tokens_revocados: TokenRevocado[] = [];
  tokens_recuperacion: TokenRecuperacion[] = [];
  vehiculos: Vehiculo[] = [];
  rutas: Ruta[] = [];
  paraderos: Paradero[] = [];
  tramos: Tramo[] = [];
  tarifas: Tarifa[] = [];
  servicios_activos: ServicioActivo[] = [];
  posiciones_gps: PosicionGPS[] = [];
  registros_auditoria: RegistroAuditoria[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    // 1. Empresas
    const emp1: Empresa = { id: 'emp-01', nombre: 'Consorcio TransCayma S.A.' };
    const emp2: Empresa = { id: 'emp-02', nombre: 'Arequipa Bus S.A.C.' };
    const emp3: Empresa = { id: 'emp-03', nombre: 'Sociedad SIT Paucarpata S.A.' };
    this.empresas.push(emp1, emp2, emp3);

    // 2. Usuarios
    const adminUser: Usuario = {
      id: 'usr-admin-1',
      correo: 'admin@sitarequipa.gob.pe',
      password_hash: '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890',
      estado: 'APROBADO',
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    const condUser1: Usuario = {
      id: 'usr-cond-1',
      correo: 'juan.perez@transcayma.pe',
      password_hash: '$2b$10$abcdefghijklmnopqrstuvwxyz1234567891',
      estado: 'APROBADO',
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    const condUser2: Usuario = {
      id: 'usr-cond-2',
      correo: 'mario.condori@arequipabus.pe',
      password_hash: '$2b$10$abcdefghijklmnopqrstuvwxyz1234567892',
      estado: 'APROBADO',
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    this.usuarios.push(adminUser, condUser1, condUser2);

    // 3. Administradores
    this.administradores.push({
      usuario_id: adminUser.id,
      nombre_completo: 'Ing. Carlos Mendoza (Gerencia de Transportes SIT)'
    });

    // 4. Conductores
    this.conductores.push(
      {
        usuario_id: condUser1.id,
        empresa_id: emp1.id,
        dni: '45892301',
        nombres: 'Juan Carlos',
        apellidos: 'Pérez Mamani',
        telefono: '958123456',
        licencia: 'A_IIIC',
        consentimiento_datos: true,
        fecha_consentimiento: new Date().toISOString()
      },
      {
        usuario_id: condUser2.id,
        empresa_id: emp2.id,
        dni: '70145290',
        nombres: 'Mario',
        apellidos: 'Condori Vilca',
        telefono: '954789123',
        licencia: 'A_IIIA',
        consentimiento_datos: true,
        fecha_consentimiento: new Date().toISOString()
      }
    );

    // 5. Vehículos
    const veh1: Vehiculo = { id: 'veh-01', empresa_id: emp1.id, placa: 'V8Z-954', capacidad_maxima: 35 };
    const veh2: Vehiculo = { id: 'veh-02', empresa_id: emp2.id, placa: 'A2B-789', capacidad_maxima: 42 };
    const veh3: Vehiculo = { id: 'veh-03', empresa_id: emp3.id, placa: 'C4X-512', capacidad_maxima: 28 };
    this.vehiculos.push(veh1, veh2, veh3);

    // 6. Rutas
    const ruta1: Ruta = { id: 'ruta-c1', codigo: 'C-1', nombre: 'Troncal 1: Cerro Colorado - Terminal Terrestre', estado: 'ACTIVA' };
    const ruta2: Ruta = { id: 'ruta-c2', codigo: 'C-2', nombre: 'Alimentador A-08: Cayma Enace - Plaza Mayor', estado: 'ACTIVA' };
    const ruta3: Ruta = { id: 'ruta-c3', codigo: 'C-3', nombre: 'Sub-Troncal S-03: Paucarpata - Av. Ejército', estado: 'ACTIVA' };
    this.rutas.push(ruta1, ruta2, ruta3);

    // 7. Paraderos Arequipa
    const paraderosList: Paradero[] = [
      { id: 'par-01', codigo: 'P-01', nombre: 'Terminal Terrestre Arequipa', latitud: -16.4258, longitud: -71.5512, direccion: 'Av. Andrés Avelino Cáceres s/n' },
      { id: 'par-02', codigo: 'P-02', nombre: 'Parque Lambramani', latitud: -16.4182, longitud: -71.5312, direccion: 'Av. Lambramani / Los Incas' },
      { id: 'par-03', codigo: 'P-03', nombre: 'Hospital Honorio Delgado', latitud: -16.4114, longitud: -71.5285, direccion: 'Av. Alcides Carrión' },
      { id: 'par-04', codigo: 'P-04', nombre: 'Plaza de Armas Arequipa', latitud: -16.3988, longitud: -71.5369, direccion: 'Portal de Flores / Mercaderes' },
      { id: 'par-05', codigo: 'P-05', nombre: 'Mall Plaza Arequipa (Av. Ejército)', latitud: -16.3887, longitud: -71.5435, direccion: 'Av. Ejército 795, Yanahuara' },
      { id: 'par-06', codigo: 'P-06', nombre: 'Plaza Yanahuara', latitud: -16.3871, longitud: -71.5412, direccion: 'C. Cuesta del Ángel' },
      { id: 'par-07', codigo: 'P-07', nombre: 'Cerro Colorado (Río Seco)', latitud: -16.3458, longitud: -71.5684, direccion: 'Carretera Yura km 4.5' }
    ];
    this.paraderos.push(...paraderosList);

    // 8. Tramos
    this.tramos.push(
      {
        id: 'tra-01',
        ruta_id: ruta1.id,
        origen_id: 'par-01',
        destino_id: 'par-03',
        orden: 1,
        distancia_metros: 2800,
        coordenadas: [[-16.4258, -71.5512], [-16.4182, -71.5385], [-16.4114, -71.5285]]
      },
      {
        id: 'tra-02',
        ruta_id: ruta1.id,
        origen_id: 'par-03',
        destino_id: 'par-04',
        orden: 2,
        distancia_metros: 2100,
        coordenadas: [[-16.4114, -71.5285], [-16.4052, -71.5325], [-16.3988, -71.5369]]
      },
      {
        id: 'tra-03',
        ruta_id: ruta1.id,
        origen_id: 'par-04',
        destino_id: 'par-05',
        orden: 3,
        distancia_metros: 1600,
        coordenadas: [[-16.3988, -71.5369], [-16.3934, -71.5410], [-16.3887, -71.5435]]
      },
      {
        id: 'tra-04',
        ruta_id: ruta1.id,
        origen_id: 'par-05',
        destino_id: 'par-07',
        orden: 4,
        distancia_metros: 5800,
        coordenadas: [[-16.3887, -71.5435], [-16.3685, -71.5560], [-16.3458, -71.5684]]
      }
    );

    // 9. Tarifas vigentes (Tarifa Base + Distancia * Costo/km)
    this.tarifas.push(
      {
        id: 'tar-01',
        ruta_id: ruta1.id,
        tarifa_base: 1.00,
        costo_km: 0.15,
        recargo_nocturno: 0.50,
        factor_pico: 1.15,
        vigente_desde: '2026-01-01T00:00:00Z',
        vigente_hasta: null
      },
      {
        id: 'tar-02',
        ruta_id: ruta2.id,
        tarifa_base: 1.00,
        costo_km: 0.12,
        recargo_nocturno: 0.50,
        factor_pico: 1.10,
        vigente_desde: '2026-01-01T00:00:00Z',
        vigente_hasta: null
      },
      {
        id: 'tar-03',
        ruta_id: ruta3.id,
        tarifa_base: 1.20,
        costo_km: 0.14,
        recargo_nocturno: 0.50,
        factor_pico: 1.15,
        vigente_desde: '2026-01-01T00:00:00Z',
        vigente_hasta: null
      }
    );

    // 10. Servicios Activos (Buses en operación)
    const serv1: ServicioActivo = {
      id: 'srv-01',
      vehiculo_id: veh1.id,
      conductor_id: condUser1.id,
      ruta_id: ruta1.id,
      estado: 'EN_SERVICIO',
      pasajeros_actuales: 18,
      hora_inicio: new Date(Date.now() - 3600000).toISOString(),
      hora_fin: null
    };
    const serv2: ServicioActivo = {
      id: 'srv-02',
      vehiculo_id: veh2.id,
      conductor_id: condUser2.id,
      ruta_id: ruta2.id,
      estado: 'EN_SERVICIO',
      pasajeros_actuales: 34,
      hora_inicio: new Date(Date.now() - 1800000).toISOString(),
      hora_fin: null
    };
    this.servicios_activos.push(serv1, serv2);

    // 11. Posiciones GPS
    this.posiciones_gps.push(
      {
        id: 'gps-01',
        servicio_id: serv1.id,
        latitud: -16.3988,
        longitud: -71.5369,
        velocidad_kmh: 24.5,
        rumbo_grados: 142,
        timestamp: new Date().toISOString()
      },
      {
        id: 'gps-02',
        servicio_id: serv2.id,
        latitud: -16.3887,
        longitud: -71.5435,
        velocidad_kmh: 18.2,
        rumbo_grados: 210,
        timestamp: new Date().toISOString()
      }
    );

    // 12. Auditoría inicial
    this.registros_auditoria.push({
      id: 'aud-01',
      administrador_id: adminUser.id,
      entidad_modificada: 'tarifa',
      registro_id: 'tar-01',
      accion: 'INSERT',
      datos_anteriores: null,
      datos_nuevos: { tarifa_base: 1.00, costo_km: 0.15 },
      timestamp: new Date().toISOString(),
      ip_origen: '190.119.24.81'
    });
  }

  // Helper para nivel de ocupación (Regla de negocio BD)
  getNivelOcupacion(pasajeros: number, capacidad: number): NivelOcupacion {
    const porcentaje = pasajeros / capacidad;
    if (porcentaje < 0.5) return 'LIBRE';
    if (porcentaje <= 0.8) return 'MEDIO';
    return 'LLENO';
  }

  // Motor Tarifario (RF-4.1)
  calcularTarifa(distanciaKm: number, rutaId: string, esNocturno?: boolean) {
    const tarifa = this.tarifas.find(t => t.ruta_id === rutaId && t.vigente_hasta === null) || this.tarifas[0];
    const base = Number(tarifa.tarifa_base);
    const costoKm = Number(tarifa.costo_km);
    const subtotal = base + (distanciaKm * costoKm);
    const recargo = esNocturno ? Number(tarifa.recargo_nocturno) : 0;
    const total = Math.round((subtotal + recargo) * 10) / 10; // redondeo a 1 decimal (ej: S/ 1.80)

    return {
      distancia_km: distanciaKm,
      tarifa_base: base,
      costo_por_km: costoKm,
      subtotal: Math.round(subtotal * 100) / 100,
      recargo_nocturno: recargo,
      costo_total: Number(total.toFixed(2)),
      moneda: 'PEN',
      formula: `S/ ${base.toFixed(2)} + (${distanciaKm.toFixed(2)} km * S/ ${costoKm.toFixed(2)}/km)${recargo > 0 ? ` + S/ ${recargo.toFixed(2)} nocturno` : ''}`
    };
  }

  // Actualizar Tarifa con Auditoría (RF-4.2)
  actualizarTarifa(
    rutaId: string,
    cambios: { tarifa_base?: number; costo_km?: number; recargo_nocturno?: number; factor_pico?: number },
    adminId: string,
    ip: string
  ) {
    const idx = this.tarifas.findIndex(t => t.ruta_id === rutaId && t.vigente_hasta === null);
    if (idx === -1) throw new Error('Tarifa para la ruta especificada no encontrada');

    const anterior = { ...this.tarifas[idx] };
    const actualizada: Tarifa = {
      ...anterior,
      tarifa_base: cambios.tarifa_base !== undefined ? Number(cambios.tarifa_base) : anterior.tarifa_base,
      costo_km: cambios.costo_km !== undefined ? Number(cambios.costo_km) : anterior.costo_km,
      recargo_nocturno: cambios.recargo_nocturno !== undefined ? Number(cambios.recargo_nocturno) : anterior.recargo_nocturno,
      factor_pico: cambios.factor_pico !== undefined ? Number(cambios.factor_pico) : anterior.factor_pico,
      vigente_desde: new Date().toISOString()
    };

    this.tarifas[idx] = actualizada;

    // Registro de Auditoría (Tabla 5.15)
    const audit: RegistroAuditoria = {
      id: `aud-${Date.now()}`,
      administrador_id: adminId,
      entidad_modificada: 'tarifa',
      registro_id: actualizada.id,
      accion: 'UPDATE',
      datos_anteriores: anterior,
      datos_nuevos: actualizada,
      timestamp: new Date().toISOString(),
      ip_origen: ip
    };
    this.registros_auditoria.unshift(audit);

    return { tarifa: actualizada, auditoria: audit };
  }

  // Telemetría GPS (RNF-01)
  registrarGPS(servicioId: string, lat: number, lng: number, velocidad: number, rumbo: number) {
    const servicio = this.servicios_activos.find(s => s.id === servicioId);
    if (!servicio) throw new Error('Servicio activo no encontrado');

    const pos: PosicionGPS = {
      id: `gps-${Date.now()}`,
      servicio_id: servicioId,
      latitud: lat,
      longitud: lng,
      velocidad_kmh: velocidad,
      rumbo_grados: rumbo,
      timestamp: new Date().toISOString()
    };
    this.posiciones_gps.push(pos);
    return pos;
  }

  // Actualizar Aforo (RF-2.x)
  actualizarAforo(servicioId: string, pasajeros: number) {
    const servicio = this.servicios_activos.find(s => s.id === servicioId);
    if (!servicio) throw new Error('Servicio no encontrado');
    const vehiculo = this.vehiculos.find(v => v.id === servicio.vehiculo_id);
    const capMax = vehiculo ? vehiculo.capacidad_maxima : 40;

    servicio.pasajeros_actuales = Math.max(0, Math.min(capMax, pasajeros));
    servicio.nivel_ocupacion = this.getNivelOcupacion(servicio.pasajeros_actuales, capMax);

    return {
      servicio_id: servicio.id,
      pasajeros_actuales: servicio.pasajeros_actuales,
      capacidad_maxima: capMax,
      nivel_ocupacion: servicio.nivel_ocupacion
    };
  }
}

export const db = new EnrutaDatabase();
