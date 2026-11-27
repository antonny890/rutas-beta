/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend Express Router
 * Implementa endpoints REST para Autenticación, Rutas, Tarifas, Telemetría GPS y Auditoría.
 */

import { Router, type Request, type Response } from 'express';
import { db } from './store.ts';

export const apiRouter = Router();

// ==========================================
// 1. AUTENTICACIÓN Y SEGURIDAD
// ==========================================

apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { correo, password, rol_solicitado } = req.body;
  if (!correo || !password) {
    return res.status(400).json({ error: 'correo y password son requeridos' });
  }

  const user = db.usuarios.find(u => u.correo.toLowerCase() === correo.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  if (user.intentos_fallidos >= 5) {
    return res.status(403).json({ error: 'Cuenta bloqueada temporalmente por 5 intentos fallidos' });
  }

  // Simulación de validación de contraseña (para desarrollo cualquier pass de longitud >= 4 funciona o admin123)
  const isValid = password.length >= 4;
  if (!isValid) {
    user.intentos_fallidos += 1;
    return res.status(401).json({
      error: `Contraseña incorrecta. Intentos restantes: ${5 - user.intentos_fallidos}`
    });
  }

  user.intentos_fallidos = 0;
  const admin = db.administradores.find(a => a.usuario_id === user.id);
  const conductor = db.conductores.find(c => c.usuario_id === user.id);

  let rol = 'pasajero';
  if (admin) rol = 'administrador';
  else if (conductor) rol = 'conductor';

  const token = `jwt_mock_${user.id}_${Date.now()}`;

  return res.json({
    token,
    usuario: {
      id: user.id,
      correo: user.correo,
      estado: user.estado
    },
    rol,
    perfil: admin ? { nombre: admin.nombre_completo } : (conductor ? { nombres: conductor.nombres, licencia: conductor.licencia } : null)
  });
});

apiRouter.post('/auth/google', (req: Request, res: Response) => {
  const { email, name, rol } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'email es requerido' });
  }

  let user = db.usuarios.find(u => u.correo.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = {
      id: `usr-google-${Date.now()}`,
      correo: email,
      password_hash: '$google_oauth_federated',
      estado: 'APROBADO',
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    db.usuarios.push(user);
  }

  return res.json({
    token: `jwt_google_${user.id}_${Date.now()}`,
    usuario: {
      id: user.id,
      correo: user.correo,
      estado: user.estado,
      nombre: name || email.split('@')[0]
    },
    rol: rol || 'pasajero'
  });
});

apiRouter.post('/auth/logout', (req: Request, res: Response) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    db.tokens_revocados.push({
      jti: `jti-${Date.now()}`,
      usuario_id: 'usr-current',
      expira_en: new Date(Date.now() + 86400000).toISOString()
    });
  }
  return res.json({ mensaje: 'Sesión finalizada exitosamente (Token revocado)' });
});

// ==========================================
// 2. RUTAS, PARADEROS Y TRAMOS (PostGIS)
// ==========================================

apiRouter.get('/rutas', (_req: Request, res: Response) => {
  return res.json(db.rutas);
});

apiRouter.get('/rutas/:id', (req: Request, res: Response) => {
  const ruta = db.rutas.find(r => r.id === req.params.id);
  if (!ruta) return res.status(404).json({ error: 'Ruta no encontrada' });
  const tramos = db.tramos.filter(t => t.ruta_id === ruta.id);
  const tarifa = db.tarifas.find(t => t.ruta_id === ruta.id && t.vigente_hasta === null);
  return res.json({ ruta, tramos, tarifa });
});

apiRouter.get('/paraderos', (_req: Request, res: Response) => {
  return res.json(db.paraderos);
});

apiRouter.get('/tramos', (_req: Request, res: Response) => {
  return res.json(db.tramos);
});

// ==========================================
// 3. TARIFAS Y COTIZACIÓN (RF-4.1 & RF-4.2)
// ==========================================

apiRouter.get('/tarifas', (_req: Request, res: Response) => {
  return res.json(db.tarifas);
});

// RF-4.1: Calcular Tarifa por Distancia Recorrida
apiRouter.post('/tarifas/cotizar', (req: Request, res: Response) => {
  const { distancia_km, ruta_id, es_nocturno } = req.body;
  if (distancia_km === undefined || Number(distancia_km) <= 0) {
    return res.status(400).json({ error: 'distancia_km debe ser un número positivo mayor a 0' });
  }

  const cotizacion = db.calcularTarifa(
    Number(distancia_km),
    ruta_id || 'ruta-c1',
    Boolean(es_nocturno)
  );

  return res.json(cotizacion);
});

// RF-4.2: Parametrizar Tarifas desde la Consola Administrativa
apiRouter.put('/admin/tarifas/:ruta_id', (req: Request, res: Response) => {
  const { ruta_id } = req.params;
  const { tarifa_base, costo_km, recargo_nocturno, factor_pico } = req.body;

  if (tarifa_base !== undefined && Number(tarifa_base) <= 0) {
    return res.status(400).json({ error: 'tarifa_base debe ser un valor positivo mayor a 0' });
  }
  if (costo_km !== undefined && Number(costo_km) <= 0) {
    return res.status(400).json({ error: 'costo_km debe ser un valor positivo mayor a 0' });
  }

  try {
    const adminId = 'usr-admin-1';
    const clientIp = req.headers['x-forwarded-for']?.toString() || req.socket.remoteAddress || '127.0.0.1';

    const resultado = db.actualizarTarifa(
      ruta_id,
      { tarifa_base, costo_km, recargo_nocturno, factor_pico },
      adminId,
      clientIp
    );

    return res.json({
      mensaje: 'Tarifa parametrizada correctamente',
      tarifa: resultado.tarifa,
      auditoria: resultado.auditoria
    });
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// ==========================================
// 4. SERVICIOS Y TELEMETRÍA GPS (RNF-01)
// ==========================================

apiRouter.get('/servicios/activos', (_req: Request, res: Response) => {
  const resultado = db.servicios_activos
    .filter(s => s.estado === 'EN_SERVICIO')
    .map(srv => {
      const vehiculo = db.vehiculos.find(v => v.id === srv.vehiculo_id);
      const conductor = db.conductores.find(c => c.usuario_id === srv.conductor_id);
      const ruta = db.rutas.find(r => r.id === srv.ruta_id);
      const gps = [...db.posiciones_gps]
        .reverse()
        .find(g => g.servicio_id === srv.id);

      const capMax = vehiculo?.capacidad_maxima || 35;
      const nivel = db.getNivelOcupacion(srv.pasajeros_actuales, capMax);

      return {
        id: srv.id,
        vehiculo_id: srv.vehiculo_id,
        placa: vehiculo?.placa || 'V8Z-954',
        conductor_id: srv.conductor_id,
        conductor_nombre: conductor ? `${conductor.nombres} ${conductor.apellidos}` : 'Conductor SIT',
        ruta_id: srv.ruta_id,
        ruta_codigo: ruta?.codigo || 'C-1',
        ruta_nombre: ruta?.nombre || 'Troncal SIT',
        estado: srv.estado,
        pasajeros_actuales: srv.pasajeros_actuales,
        capacidad_maxima: capMax,
        nivel_ocupacion: nivel,
        latitud: gps?.latitud || -16.3988,
        longitud: gps?.longitud || -71.5369,
        velocidad_kmh: gps?.velocidad_kmh || 25,
        rumbo_grados: gps?.rumbo_grados || 140,
        ultima_actualizacion: gps?.timestamp || srv.hora_inicio
      };
    });

  return res.json(resultado);
});

apiRouter.post('/servicios/:id/gps', (req: Request, res: Response) => {
  const { id } = req.params;
  const { latitud, longitud, velocidad_kmh, rumbo_grados } = req.body;

  if (latitud === undefined || longitud === undefined) {
    return res.status(400).json({ error: 'latitud y longitud son requeridas' });
  }

  try {
    const pos = db.registrarGPS(
      id,
      Number(latitud),
      Number(longitud),
      Number(velocidad_kmh || 0),
      Number(rumbo_grados || 0)
    );
    return res.status(201).json(pos);
  } catch (err: any) {
    return res.status(404).json({ error: err.message });
  }
});

apiRouter.patch('/servicios/:id/aforo', (req: Request, res: Response) => {
  const { id } = req.params;
  const { pasajeros_actuales } = req.body;

  if (pasajeros_actuales === undefined) {
    return res.status(400).json({ error: 'pasajeros_actuales es requerido' });
  }

  try {
    const aforo = db.actualizarAforo(id, Number(pasajeros_actuales));
    return res.json(aforo);
  } catch (err: any) {
    return res.status(404).json({ error: err.message });
  }
});

// ==========================================
// 5. CONDUCTORES, VEHÍCULOS Y EMPRESAS
// ==========================================

apiRouter.get('/conductores', (_req: Request, res: Response) => {
  return res.json(db.conductores);
});

apiRouter.get('/vehiculos', (_req: Request, res: Response) => {
  return res.json(db.vehiculos);
});

apiRouter.get('/empresas', (_req: Request, res: Response) => {
  return res.json(db.empresas);
});

// ==========================================
// 6. AUDITORÍA Y SALUD
// ==========================================

apiRouter.get('/auditoria', (_req: Request, res: Response) => {
  return res.json(db.registros_auditoria);
});

const startTime = Date.now();
apiRouter.get('/health', (_req: Request, res: Response) => {
  return res.json({
    status: 'ok',
    uptime_segundos: Math.floor((Date.now() - startTime) / 1000),
    servicios_activos: db.servicios_activos.length,
    base_datos: '3FN_POSTGIS_IN_MEMORY'
  });
});
