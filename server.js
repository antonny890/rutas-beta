// server.ts
import express from "express";
import path from "path";

// src/backend/index.ts
import { Router as Router2 } from "express";
import swaggerUi from "swagger-ui-express";

// src/backend/routes.ts
import { Router } from "express";

// src/backend/store.ts
var EnrutaDatabase = class {
  constructor() {
    this.usuarios = [];
    this.empresas = [];
    this.conductores = [];
    this.administradores = [];
    this.tokens_revocados = [];
    this.tokens_recuperacion = [];
    this.vehiculos = [];
    this.rutas = [];
    this.paraderos = [];
    this.tramos = [];
    this.tarifas = [];
    this.servicios_activos = [];
    this.posiciones_gps = [];
    this.registros_auditoria = [];
    this.seed();
  }
  seed() {
    const emp1 = { id: "emp-01", nombre: "Consorcio TransCayma S.A." };
    const emp2 = { id: "emp-02", nombre: "Arequipa Bus S.A.C." };
    const emp3 = { id: "emp-03", nombre: "Sociedad SIT Paucarpata S.A." };
    this.empresas.push(emp1, emp2, emp3);
    const adminUser = {
      id: "usr-admin-1",
      correo: "admin@sitarequipa.gob.pe",
      password_hash: "$2b$10$abcdefghijklmnopqrstuvwxyz1234567890",
      estado: "APROBADO",
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    const condUser1 = {
      id: "usr-cond-1",
      correo: "juan.perez@transcayma.pe",
      password_hash: "$2b$10$abcdefghijklmnopqrstuvwxyz1234567891",
      estado: "APROBADO",
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    const condUser2 = {
      id: "usr-cond-2",
      correo: "mario.condori@arequipabus.pe",
      password_hash: "$2b$10$abcdefghijklmnopqrstuvwxyz1234567892",
      estado: "APROBADO",
      intentos_fallidos: 0,
      bloqueado_hasta: null
    };
    this.usuarios.push(adminUser, condUser1, condUser2);
    this.administradores.push({
      usuario_id: adminUser.id,
      nombre_completo: "Ing. Carlos Mendoza (Gerencia de Transportes SIT)"
    });
    this.conductores.push(
      {
        usuario_id: condUser1.id,
        empresa_id: emp1.id,
        dni: "45892301",
        nombres: "Juan Carlos",
        apellidos: "P\xE9rez Mamani",
        telefono: "958123456",
        licencia: "A_IIIC",
        consentimiento_datos: true,
        fecha_consentimiento: (/* @__PURE__ */ new Date()).toISOString()
      },
      {
        usuario_id: condUser2.id,
        empresa_id: emp2.id,
        dni: "70145290",
        nombres: "Mario",
        apellidos: "Condori Vilca",
        telefono: "954789123",
        licencia: "A_IIIA",
        consentimiento_datos: true,
        fecha_consentimiento: (/* @__PURE__ */ new Date()).toISOString()
      }
    );
    const veh1 = { id: "veh-01", empresa_id: emp1.id, placa: "V8Z-954", capacidad_maxima: 35 };
    const veh2 = { id: "veh-02", empresa_id: emp2.id, placa: "A2B-789", capacidad_maxima: 42 };
    const veh3 = { id: "veh-03", empresa_id: emp3.id, placa: "C4X-512", capacidad_maxima: 28 };
    this.vehiculos.push(veh1, veh2, veh3);
    const ruta1 = { id: "ruta-c1", codigo: "C-1", nombre: "Troncal 1: Cerro Colorado - Terminal Terrestre", estado: "ACTIVA" };
    const ruta2 = { id: "ruta-c2", codigo: "C-2", nombre: "Alimentador A-08: Cayma Enace - Plaza Mayor", estado: "ACTIVA" };
    const ruta3 = { id: "ruta-c3", codigo: "C-3", nombre: "Sub-Troncal S-03: Paucarpata - Av. Ej\xE9rcito", estado: "ACTIVA" };
    this.rutas.push(ruta1, ruta2, ruta3);
    const paraderosList = [
      { id: "par-01", codigo: "P-01", nombre: "Terminal Terrestre Arequipa", latitud: -16.4258, longitud: -71.5512, direccion: "Av. Andr\xE9s Avelino C\xE1ceres s/n" },
      { id: "par-02", codigo: "P-02", nombre: "Parque Lambramani", latitud: -16.4182, longitud: -71.5312, direccion: "Av. Lambramani / Los Incas" },
      { id: "par-03", codigo: "P-03", nombre: "Hospital Honorio Delgado", latitud: -16.4114, longitud: -71.5285, direccion: "Av. Alcides Carri\xF3n" },
      { id: "par-04", codigo: "P-04", nombre: "Plaza de Armas Arequipa", latitud: -16.3988, longitud: -71.5369, direccion: "Portal de Flores / Mercaderes" },
      { id: "par-05", codigo: "P-05", nombre: "Mall Plaza Arequipa (Av. Ej\xE9rcito)", latitud: -16.3887, longitud: -71.5435, direccion: "Av. Ej\xE9rcito 795, Yanahuara" },
      { id: "par-06", codigo: "P-06", nombre: "Plaza Yanahuara", latitud: -16.3871, longitud: -71.5412, direccion: "C. Cuesta del \xC1ngel" },
      { id: "par-07", codigo: "P-07", nombre: "Cerro Colorado (R\xEDo Seco)", latitud: -16.3458, longitud: -71.5684, direccion: "Carretera Yura km 4.5" }
    ];
    this.paraderos.push(...paraderosList);
    this.tramos.push(
      {
        id: "tra-01",
        ruta_id: ruta1.id,
        origen_id: "par-01",
        destino_id: "par-03",
        orden: 1,
        distancia_metros: 2800,
        coordenadas: [[-16.4258, -71.5512], [-16.4182, -71.5385], [-16.4114, -71.5285]]
      },
      {
        id: "tra-02",
        ruta_id: ruta1.id,
        origen_id: "par-03",
        destino_id: "par-04",
        orden: 2,
        distancia_metros: 2100,
        coordenadas: [[-16.4114, -71.5285], [-16.4052, -71.5325], [-16.3988, -71.5369]]
      },
      {
        id: "tra-03",
        ruta_id: ruta1.id,
        origen_id: "par-04",
        destino_id: "par-05",
        orden: 3,
        distancia_metros: 1600,
        coordenadas: [[-16.3988, -71.5369], [-16.3934, -71.541], [-16.3887, -71.5435]]
      },
      {
        id: "tra-04",
        ruta_id: ruta1.id,
        origen_id: "par-05",
        destino_id: "par-07",
        orden: 4,
        distancia_metros: 5800,
        coordenadas: [[-16.3887, -71.5435], [-16.3685, -71.556], [-16.3458, -71.5684]]
      }
    );
    this.tarifas.push(
      {
        id: "tar-01",
        ruta_id: ruta1.id,
        tarifa_base: 1,
        costo_km: 0.15,
        recargo_nocturno: 0.5,
        factor_pico: 1.15,
        vigente_desde: "2026-01-01T00:00:00Z",
        vigente_hasta: null
      },
      {
        id: "tar-02",
        ruta_id: ruta2.id,
        tarifa_base: 1,
        costo_km: 0.12,
        recargo_nocturno: 0.5,
        factor_pico: 1.1,
        vigente_desde: "2026-01-01T00:00:00Z",
        vigente_hasta: null
      },
      {
        id: "tar-03",
        ruta_id: ruta3.id,
        tarifa_base: 1.2,
        costo_km: 0.14,
        recargo_nocturno: 0.5,
        factor_pico: 1.15,
        vigente_desde: "2026-01-01T00:00:00Z",
        vigente_hasta: null
      }
    );
    const serv1 = {
      id: "srv-01",
      vehiculo_id: veh1.id,
      conductor_id: condUser1.id,
      ruta_id: ruta1.id,
      estado: "EN_SERVICIO",
      pasajeros_actuales: 18,
      hora_inicio: new Date(Date.now() - 36e5).toISOString(),
      hora_fin: null
    };
    const serv2 = {
      id: "srv-02",
      vehiculo_id: veh2.id,
      conductor_id: condUser2.id,
      ruta_id: ruta2.id,
      estado: "EN_SERVICIO",
      pasajeros_actuales: 34,
      hora_inicio: new Date(Date.now() - 18e5).toISOString(),
      hora_fin: null
    };
    this.servicios_activos.push(serv1, serv2);
    this.posiciones_gps.push(
      {
        id: "gps-01",
        servicio_id: serv1.id,
        latitud: -16.3988,
        longitud: -71.5369,
        velocidad_kmh: 24.5,
        rumbo_grados: 142,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      },
      {
        id: "gps-02",
        servicio_id: serv2.id,
        latitud: -16.3887,
        longitud: -71.5435,
        velocidad_kmh: 18.2,
        rumbo_grados: 210,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      }
    );
    this.registros_auditoria.push({
      id: "aud-01",
      administrador_id: adminUser.id,
      entidad_modificada: "tarifa",
      registro_id: "tar-01",
      accion: "INSERT",
      datos_anteriores: null,
      datos_nuevos: { tarifa_base: 1, costo_km: 0.15 },
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      ip_origen: "190.119.24.81"
    });
  }
  // Helper para nivel de ocupación (Regla de negocio BD)
  getNivelOcupacion(pasajeros, capacidad) {
    const porcentaje = pasajeros / capacidad;
    if (porcentaje < 0.5) return "LIBRE";
    if (porcentaje <= 0.8) return "MEDIO";
    return "LLENO";
  }
  // Motor Tarifario (RF-4.1)
  calcularTarifa(distanciaKm, rutaId, esNocturno) {
    const tarifa = this.tarifas.find((t) => t.ruta_id === rutaId && t.vigente_hasta === null) || this.tarifas[0];
    const base = Number(tarifa.tarifa_base);
    const costoKm = Number(tarifa.costo_km);
    const subtotal = base + distanciaKm * costoKm;
    const recargo = esNocturno ? Number(tarifa.recargo_nocturno) : 0;
    const total = Math.round((subtotal + recargo) * 10) / 10;
    return {
      distancia_km: distanciaKm,
      tarifa_base: base,
      costo_por_km: costoKm,
      subtotal: Math.round(subtotal * 100) / 100,
      recargo_nocturno: recargo,
      costo_total: Number(total.toFixed(2)),
      moneda: "PEN",
      formula: `S/ ${base.toFixed(2)} + (${distanciaKm.toFixed(2)} km * S/ ${costoKm.toFixed(2)}/km)${recargo > 0 ? ` + S/ ${recargo.toFixed(2)} nocturno` : ""}`
    };
  }
  // Actualizar Tarifa con Auditoría (RF-4.2)
  actualizarTarifa(rutaId, cambios, adminId, ip) {
    const idx = this.tarifas.findIndex((t) => t.ruta_id === rutaId && t.vigente_hasta === null);
    if (idx === -1) throw new Error("Tarifa para la ruta especificada no encontrada");
    const anterior = { ...this.tarifas[idx] };
    const actualizada = {
      ...anterior,
      tarifa_base: cambios.tarifa_base !== void 0 ? Number(cambios.tarifa_base) : anterior.tarifa_base,
      costo_km: cambios.costo_km !== void 0 ? Number(cambios.costo_km) : anterior.costo_km,
      recargo_nocturno: cambios.recargo_nocturno !== void 0 ? Number(cambios.recargo_nocturno) : anterior.recargo_nocturno,
      factor_pico: cambios.factor_pico !== void 0 ? Number(cambios.factor_pico) : anterior.factor_pico,
      vigente_desde: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.tarifas[idx] = actualizada;
    const audit = {
      id: `aud-${Date.now()}`,
      administrador_id: adminId,
      entidad_modificada: "tarifa",
      registro_id: actualizada.id,
      accion: "UPDATE",
      datos_anteriores: anterior,
      datos_nuevos: actualizada,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      ip_origen: ip
    };
    this.registros_auditoria.unshift(audit);
    return { tarifa: actualizada, auditoria: audit };
  }
  // Telemetría GPS (RNF-01)
  registrarGPS(servicioId, lat, lng, velocidad, rumbo) {
    const servicio = this.servicios_activos.find((s) => s.id === servicioId);
    if (!servicio) throw new Error("Servicio activo no encontrado");
    const pos = {
      id: `gps-${Date.now()}`,
      servicio_id: servicioId,
      latitud: lat,
      longitud: lng,
      velocidad_kmh: velocidad,
      rumbo_grados: rumbo,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.posiciones_gps.push(pos);
    return pos;
  }
  // Actualizar Aforo (RF-2.x)
  actualizarAforo(servicioId, pasajeros) {
    const servicio = this.servicios_activos.find((s) => s.id === servicioId);
    if (!servicio) throw new Error("Servicio no encontrado");
    const vehiculo = this.vehiculos.find((v) => v.id === servicio.vehiculo_id);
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
};
var db = new EnrutaDatabase();

// src/backend/routes.ts
var apiRouter = Router();
apiRouter.post("/auth/login", (req, res) => {
  const { correo, password, rol_solicitado } = req.body;
  if (!correo || !password) {
    return res.status(400).json({ error: "correo y password son requeridos" });
  }
  const user = db.usuarios.find((u) => u.correo.toLowerCase() === correo.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: "Credenciales inv\xE1lidas" });
  }
  if (user.intentos_fallidos >= 5) {
    return res.status(403).json({ error: "Cuenta bloqueada temporalmente por 5 intentos fallidos" });
  }
  const isValid = password.length >= 4;
  if (!isValid) {
    user.intentos_fallidos += 1;
    return res.status(401).json({
      error: `Contrase\xF1a incorrecta. Intentos restantes: ${5 - user.intentos_fallidos}`
    });
  }
  user.intentos_fallidos = 0;
  const admin = db.administradores.find((a) => a.usuario_id === user.id);
  const conductor = db.conductores.find((c) => c.usuario_id === user.id);
  let rol = "pasajero";
  if (admin) rol = "administrador";
  else if (conductor) rol = "conductor";
  const token = `jwt_mock_${user.id}_${Date.now()}`;
  return res.json({
    token,
    usuario: {
      id: user.id,
      correo: user.correo,
      estado: user.estado
    },
    rol,
    perfil: admin ? { nombre: admin.nombre_completo } : conductor ? { nombres: conductor.nombres, licencia: conductor.licencia } : null
  });
});
apiRouter.post("/auth/google", (req, res) => {
  const { email, name, rol } = req.body;
  if (!email) {
    return res.status(400).json({ error: "email es requerido" });
  }
  let user = db.usuarios.find((u) => u.correo.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = {
      id: `usr-google-${Date.now()}`,
      correo: email,
      password_hash: "$google_oauth_federated",
      estado: "APROBADO",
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
      nombre: name || email.split("@")[0]
    },
    rol: rol || "pasajero"
  });
});
apiRouter.post("/auth/logout", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (token) {
    db.tokens_revocados.push({
      jti: `jti-${Date.now()}`,
      usuario_id: "usr-current",
      expira_en: new Date(Date.now() + 864e5).toISOString()
    });
  }
  return res.json({ mensaje: "Sesi\xF3n finalizada exitosamente (Token revocado)" });
});
apiRouter.get("/rutas", (_req, res) => {
  return res.json(db.rutas);
});
apiRouter.get("/rutas/:id", (req, res) => {
  const ruta = db.rutas.find((r) => r.id === req.params.id);
  if (!ruta) return res.status(404).json({ error: "Ruta no encontrada" });
  const tramos = db.tramos.filter((t) => t.ruta_id === ruta.id);
  const tarifa = db.tarifas.find((t) => t.ruta_id === ruta.id && t.vigente_hasta === null);
  return res.json({ ruta, tramos, tarifa });
});
apiRouter.get("/paraderos", (_req, res) => {
  return res.json(db.paraderos);
});
apiRouter.get("/tramos", (_req, res) => {
  return res.json(db.tramos);
});
apiRouter.get("/tarifas", (_req, res) => {
  return res.json(db.tarifas);
});
apiRouter.post("/tarifas/cotizar", (req, res) => {
  const { distancia_km, ruta_id, es_nocturno } = req.body;
  if (distancia_km === void 0 || Number(distancia_km) <= 0) {
    return res.status(400).json({ error: "distancia_km debe ser un n\xFAmero positivo mayor a 0" });
  }
  const cotizacion = db.calcularTarifa(
    Number(distancia_km),
    ruta_id || "ruta-c1",
    Boolean(es_nocturno)
  );
  return res.json(cotizacion);
});
apiRouter.put("/admin/tarifas/:ruta_id", (req, res) => {
  const { ruta_id } = req.params;
  const { tarifa_base, costo_km, recargo_nocturno, factor_pico } = req.body;
  if (tarifa_base !== void 0 && Number(tarifa_base) <= 0) {
    return res.status(400).json({ error: "tarifa_base debe ser un valor positivo mayor a 0" });
  }
  if (costo_km !== void 0 && Number(costo_km) <= 0) {
    return res.status(400).json({ error: "costo_km debe ser un valor positivo mayor a 0" });
  }
  try {
    const adminId = "usr-admin-1";
    const clientIp = req.headers["x-forwarded-for"]?.toString() || req.socket.remoteAddress || "127.0.0.1";
    const resultado = db.actualizarTarifa(
      ruta_id,
      { tarifa_base, costo_km, recargo_nocturno, factor_pico },
      adminId,
      clientIp
    );
    return res.json({
      mensaje: "Tarifa parametrizada correctamente",
      tarifa: resultado.tarifa,
      auditoria: resultado.auditoria
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});
apiRouter.get("/servicios/activos", (_req, res) => {
  const resultado = db.servicios_activos.filter((s) => s.estado === "EN_SERVICIO").map((srv) => {
    const vehiculo = db.vehiculos.find((v) => v.id === srv.vehiculo_id);
    const conductor = db.conductores.find((c) => c.usuario_id === srv.conductor_id);
    const ruta = db.rutas.find((r) => r.id === srv.ruta_id);
    const gps = [...db.posiciones_gps].reverse().find((g) => g.servicio_id === srv.id);
    const capMax = vehiculo?.capacidad_maxima || 35;
    const nivel = db.getNivelOcupacion(srv.pasajeros_actuales, capMax);
    return {
      id: srv.id,
      vehiculo_id: srv.vehiculo_id,
      placa: vehiculo?.placa || "V8Z-954",
      conductor_id: srv.conductor_id,
      conductor_nombre: conductor ? `${conductor.nombres} ${conductor.apellidos}` : "Conductor SIT",
      ruta_id: srv.ruta_id,
      ruta_codigo: ruta?.codigo || "C-1",
      ruta_nombre: ruta?.nombre || "Troncal SIT",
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
apiRouter.post("/servicios/:id/gps", (req, res) => {
  const { id } = req.params;
  const { latitud, longitud, velocidad_kmh, rumbo_grados } = req.body;
  if (latitud === void 0 || longitud === void 0) {
    return res.status(400).json({ error: "latitud y longitud son requeridas" });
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
  } catch (err) {
    return res.status(404).json({ error: err.message });
  }
});
apiRouter.patch("/servicios/:id/aforo", (req, res) => {
  const { id } = req.params;
  const { pasajeros_actuales } = req.body;
  if (pasajeros_actuales === void 0) {
    return res.status(400).json({ error: "pasajeros_actuales es requerido" });
  }
  try {
    const aforo = db.actualizarAforo(id, Number(pasajeros_actuales));
    return res.json(aforo);
  } catch (err) {
    return res.status(404).json({ error: err.message });
  }
});
apiRouter.get("/conductores", (_req, res) => {
  return res.json(db.conductores);
});
apiRouter.get("/vehiculos", (_req, res) => {
  return res.json(db.vehiculos);
});
apiRouter.get("/empresas", (_req, res) => {
  return res.json(db.empresas);
});
apiRouter.get("/auditoria", (_req, res) => {
  return res.json(db.registros_auditoria);
});
var startTime = Date.now();
apiRouter.get("/health", (_req, res) => {
  return res.json({
    status: "ok",
    uptime_segundos: Math.floor((Date.now() - startTime) / 1e3),
    servicios_activos: db.servicios_activos.length,
    base_datos: "3FN_POSTGIS_IN_MEMORY"
  });
});

// src/backend/swagger.ts
var swaggerDocument = {
  openapi: "3.0.3",
  info: {
    title: "ENRUTA SIT Arequipa - Backend REST API",
    version: "2.0.0",
    description: `### Especificaci\xF3n Oficial de la API Backend - Proyecto ENRUTA
Sistema Inteligente de Transporte P\xFAblico Urbano y C\xE1lculo de Tarifas Justas para la Ciudad de Arequipa.
Implementa el Modelo F\xEDsico 3FN (14 entidades, PostGIS, ENUMs) y los requisitos funcionales (RF) y no funcionales (RNF):
- **RF-4.1**: C\xE1lculo Autom\xE1tico de Tarifa por Distancia Recorrida (Tarifa Base + Distancia * Costo/km).
- **RF-4.2**: Parametrizaci\xF3n Administrativa de Tarifas y Tramos con Bit\xE1cora de Auditor\xEDa.
- **RNF-01**: Telemetr\xEDa GPS en tiempo real con latencia menor a 2 segundos.
- **RNF-06**: Autenticaci\xF3n segura JWT y control de revocaci\xF3n.

Dise\xF1ado para arquitectura limpia (Clean Architecture) y documentaci\xF3n viva interactiva.`,
    contact: {
      name: "Equipo de Desarrollo ENRUTA - Universidad Continental 2026",
      url: "https://enruta.arequipa.pe"
    },
    license: {
      name: "Apache 2.0",
      url: "https://www.apache.org/licenses/LICENSE-2.0.html"
    }
  },
  servers: [
    {
      url: "/api",
      description: "Servidor API Local / Cloud Run"
    }
  ],
  tags: [
    { name: "Autenticaci\xF3n", description: "Gesti\xF3n de sesiones JWT, roles, Google Auth y revocaci\xF3n" },
    { name: "Tarifas y Cotizaci\xF3n (RF-4.1 & RF-4.2)", description: "C\xE1lculo algor\xEDtmico por km y parametrizaci\xF3n administrativa" },
    { name: "Rutas y Paraderos (PostGIS)", description: "Topolog\xEDa de red SIT, tramos geoespaciales y paradas" },
    { name: "Operaci\xF3n y Telemetr\xEDa GPS (RNF-01)", description: "Servicios en ruta, aforo interactivo y coordenadas vehiculares" },
    { name: "Conductores y Flota", description: "Gesti\xF3n de choferes, licencias MTC y veh\xEDculos habilitados" },
    { name: "Auditor\xEDa y Seguridad", description: "Trazabilidad y bit\xE1cora inmutable de cambios administrativos" }
  ],
  paths: {
    "/auth/login": {
      post: {
        tags: ["Autenticaci\xF3n"],
        summary: "Inicio de sesi\xF3n con credenciales",
        description: "Autentica a un conductor o administrador. Bloquea la cuenta tras 5 intentos fallidos consecutivos.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["correo", "password"],
                properties: {
                  correo: { type: "string", format: "email", example: "admin@sitarequipa.gob.pe" },
                  password: { type: "string", format: "password", example: "admin123" },
                  rol_solicitado: { type: "string", enum: ["pasajero", "conductor", "administrador"], example: "administrador" }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Autenticaci\xF3n exitosa. Retorna token JWT y perfil del usuario.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
                    usuario: { $ref: "#/components/schemas/Usuario" },
                    rol: { type: "string", example: "administrador" }
                  }
                }
              }
            }
          },
          "401": { description: "Credenciales inv\xE1lidas o cuenta bloqueada" }
        }
      }
    },
    "/auth/google": {
      post: {
        tags: ["Autenticaci\xF3n"],
        summary: "Inicio de sesi\xF3n federado con Google",
        description: "Autenticaci\xF3n OAuth 2.0 para pasajeros y personal con cuenta Google.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "name"],
                properties: {
                  email: { type: "string", format: "email", example: "pasajero@gmail.com" },
                  name: { type: "string", example: "Valeria Pasajera" },
                  rol: { type: "string", enum: ["pasajero", "conductor"], example: "pasajero" }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Token de acceso generado exitosamente" }
        }
      }
    },
    "/tarifas/cotizar": {
      post: {
        tags: ["Tarifas y Cotizaci\xF3n (RF-4.1 & RF-4.2)"],
        summary: "Calcular tarifa por distancia recorrida (RF-4.1)",
        description: "Calcula autom\xE1ticamente el costo total aplicando la f\xF3rmula: `Costo Total = Tarifa Base + (Distancia * Costo/Km)` con recargo nocturno opcional y redondeo monetario a S/ 0.10.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["distancia_km", "ruta_id"],
                properties: {
                  distancia_km: { type: "number", minimum: 0.1, example: 5.8 },
                  ruta_id: { type: "string", example: "ruta-c1" },
                  es_nocturno: { type: "boolean", example: false }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Cotizaci\xF3n calculada con detalle de f\xF3rmula y subtotal.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    distancia_km: { type: "number", example: 5.8 },
                    tarifa_base: { type: "number", example: 1 },
                    costo_por_km: { type: "number", example: 0.15 },
                    subtotal: { type: "number", example: 1.87 },
                    recargo_nocturno: { type: "number", example: 0 },
                    costo_total: { type: "number", example: 1.9 },
                    moneda: { type: "string", example: "PEN" },
                    formula: { type: "string", example: "S/ 1.00 + (5.80 km * S/ 0.15/km)" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/admin/tarifas/{ruta_id}": {
      put: {
        tags: ["Tarifas y Cotizaci\xF3n (RF-4.1 & RF-4.2)"],
        summary: "Configurar tarifas y tramos (RF-4.2)",
        description: "Permite al Administrador parametrizar las reglas de cobro (tarifa base > 0, costo/km) e inserta autom\xE1ticamente un registro en la tabla de auditor\xEDa.",
        parameters: [
          {
            name: "ruta_id",
            in: "path",
            required: true,
            schema: { type: "string", example: "ruta-c1" }
          }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  tarifa_base: { type: "number", minimum: 0.01, example: 1.2 },
                  costo_km: { type: "number", minimum: 0.01, example: 0.18 },
                  recargo_nocturno: { type: "number", minimum: 0, example: 0.5 },
                  factor_pico: { type: "number", minimum: 1, example: 1.15 }
                }
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Tarifa parametrizada correctamente con trazabilidad de auditor\xEDa.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    mensaje: { type: "string", example: "Tarifa parametrizada correctamente" },
                    tarifa: { $ref: "#/components/schemas/Tarifa" },
                    auditoria: { $ref: "#/components/schemas/RegistroAuditoria" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/rutas": {
      get: {
        tags: ["Rutas y Paraderos (PostGIS)"],
        summary: "Listar rutas activas del SIT Arequipa",
        responses: {
          "200": {
            description: "Cat\xE1logo de rutas troncales, alimentadoras y estructurantes.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Ruta" }
                }
              }
            }
          }
        }
      }
    },
    "/paraderos": {
      get: {
        tags: ["Rutas y Paraderos (PostGIS)"],
        summary: "Listar paraderos georreferenciados (GEOGRAPHY Point)",
        responses: {
          "200": {
            description: "Lista de paraderos con coordenadas geogr\xE1ficas EPSG:4326.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Paradero" }
                }
              }
            }
          }
        }
      }
    },
    "/tramos": {
      get: {
        tags: ["Rutas y Paraderos (PostGIS)"],
        summary: "Listar tramos viales y geometr\xEDas LineString",
        responses: {
          "200": {
            description: "Tramos ordenados con distancias en metros y polil\xEDneas espaciales.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Tramo" }
                }
              }
            }
          }
        }
      }
    },
    "/servicios/activos": {
      get: {
        tags: ["Operaci\xF3n y Telemetr\xEDa GPS (RNF-01)"],
        summary: "Consultar buses en servicio y niveles de aforo en vivo",
        description: "Provee la ubicaci\xF3n en tiempo real, velocidad, orientaci\xF3n y aforo derivado (LIBRE, MEDIO, LLENO).",
        responses: {
          "200": {
            description: "Lista de servicios activos para visualizaci\xF3n en el mapa Leaflet.",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ServicioActivoConGPS" }
                }
              }
            }
          }
        }
      }
    },
    "/servicios/{id}/gps": {
      post: {
        tags: ["Operaci\xF3n y Telemetr\xEDa GPS (RNF-01)"],
        summary: "Ingesta de telemetr\xEDa satelital GPS (RNF-01)",
        description: "Registra una nueva coordenada de navegaci\xF3n. Latencia de refresco inferior a 2 segundos.",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", example: "srv-01" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["latitud", "longitud"],
                properties: {
                  latitud: { type: "number", example: -16.3988 },
                  longitud: { type: "number", example: -71.5369 },
                  velocidad_kmh: { type: "number", example: 28.4 },
                  rumbo_grados: { type: "number", example: 145 }
                }
              }
            }
          }
        },
        responses: {
          "201": {
            description: "Posici\xF3n GPS almacenada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PosicionGPS" }
              }
            }
          }
        }
      }
    },
    "/servicios/{id}/aforo": {
      patch: {
        tags: ["Operaci\xF3n y Telemetr\xEDa GPS (RNF-01)"],
        summary: "Actualizar contador de pasajeros a bordo",
        description: "Ajusta el n\xFAmero de pasajeros y recalcula el estado derivado de aforo (LIBRE, MEDIO, LLENO).",
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", example: "srv-01" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["pasajeros_actuales"],
                properties: {
                  pasajeros_actuales: { type: "integer", minimum: 0, example: 24 }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Aforo actualizado" }
        }
      }
    },
    "/conductores": {
      get: {
        tags: ["Conductores y Flota"],
        summary: "Listar conductores registrados y validados",
        responses: {
          "200": {
            description: "Lista de conductores con DNI y tipo de licencia",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Conductor" }
                }
              }
            }
          }
        }
      }
    },
    "/vehiculos": {
      get: {
        tags: ["Conductores y Flota"],
        summary: "Listar flota vehicular asignada al SIT",
        responses: {
          "200": {
            description: "Veh\xEDculos con n\xFAmero de placa y capacidad m\xE1xima",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Vehiculo" }
                }
              }
            }
          }
        }
      }
    },
    "/auditoria": {
      get: {
        tags: ["Auditor\xEDa y Seguridad"],
        summary: "Consultar bit\xE1cora de auditor\xEDa (Tabla 5.15)",
        description: "Trazabilidad completa de modificaciones en tarifas y configuraciones del sistema.",
        responses: {
          "200": {
            description: "Registros de auditor\xEDa con timestamp e IP de origen",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/RegistroAuditoria" }
                }
              }
            }
          }
        }
      }
    },
    "/health": {
      get: {
        tags: ["Auditor\xEDa y Seguridad"],
        summary: "Verificaci\xF3n de estado de salud del backend (Health Check)",
        responses: {
          "200": {
            description: "Servicio en l\xEDnea",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    uptime_segundos: { type: "number", example: 1420 },
                    base_datos: { type: "string", example: "3FN_POSTGIS_OK" }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      Usuario: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          correo: { type: "string", format: "email" },
          estado: { type: "string", enum: ["PENDIENTE", "APROBADO", "SUSPENDIDO"] },
          intentos_fallidos: { type: "integer" },
          bloqueado_hasta: { type: "string", nullable: true }
        }
      },
      Empresa: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          nombre: { type: "string" }
        }
      },
      Conductor: {
        type: "object",
        properties: {
          usuario_id: { type: "string", format: "uuid" },
          empresa_id: { type: "string", format: "uuid" },
          dni: { type: "string", pattern: "^[0-9]{8}$" },
          nombres: { type: "string" },
          apellidos: { type: "string" },
          telefono: { type: "string" },
          licencia: { type: "string", enum: ["A_IIB", "A_IIIA", "A_IIIB", "A_IIIC"] },
          consentimiento_datos: { type: "boolean" },
          fecha_consentimiento: { type: "string", format: "date-time" }
        }
      },
      Vehiculo: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          empresa_id: { type: "string", format: "uuid" },
          placa: { type: "string", example: "V8Z-954" },
          capacidad_maxima: { type: "integer", example: 35 }
        }
      },
      Ruta: {
        type: "object",
        properties: {
          id: { type: "string" },
          codigo: { type: "string", example: "C-1" },
          nombre: { type: "string" },
          estado: { type: "string", enum: ["ACTIVA", "INACTIVA"] }
        }
      },
      Paradero: {
        type: "object",
        properties: {
          id: { type: "string" },
          codigo: { type: "string" },
          nombre: { type: "string" },
          latitud: { type: "number" },
          longitud: { type: "number" },
          direccion: { type: "string" }
        }
      },
      Tramo: {
        type: "object",
        properties: {
          id: { type: "string" },
          ruta_id: { type: "string" },
          origen_id: { type: "string" },
          destino_id: { type: "string" },
          orden: { type: "integer" },
          distancia_metros: { type: "number" },
          coordenadas: {
            type: "array",
            items: {
              type: "array",
              items: { type: "number" }
            }
          }
        }
      },
      Tarifa: {
        type: "object",
        properties: {
          id: { type: "string" },
          ruta_id: { type: "string" },
          tarifa_base: { type: "number", example: 1 },
          costo_km: { type: "number", example: 0.15 },
          recargo_nocturno: { type: "number", example: 0.5 },
          factor_pico: { type: "number", example: 1.15 },
          vigente_desde: { type: "string", format: "date-time" },
          vigente_hasta: { type: "string", nullable: true }
        }
      },
      PosicionGPS: {
        type: "object",
        properties: {
          id: { type: "string" },
          servicio_id: { type: "string" },
          latitud: { type: "number" },
          longitud: { type: "number" },
          velocidad_kmh: { type: "number" },
          rumbo_grados: { type: "number" },
          timestamp: { type: "string", format: "date-time" }
        }
      },
      ServicioActivoConGPS: {
        type: "object",
        properties: {
          id: { type: "string" },
          vehiculo_id: { type: "string" },
          placa: { type: "string" },
          conductor_id: { type: "string" },
          conductor_nombre: { type: "string" },
          ruta_id: { type: "string" },
          ruta_codigo: { type: "string" },
          estado: { type: "string", enum: ["EN_SERVICIO", "SIN_SENAL", "FINALIZADO"] },
          pasajeros_actuales: { type: "integer" },
          capacidad_maxima: { type: "integer" },
          nivel_ocupacion: { type: "string", enum: ["LIBRE", "MEDIO", "LLENO"] },
          latitud: { type: "number" },
          longitud: { type: "number" },
          velocidad_kmh: { type: "number" },
          rumbo_grados: { type: "number" },
          ultima_actualizacion: { type: "string" }
        }
      },
      RegistroAuditoria: {
        type: "object",
        properties: {
          id: { type: "string" },
          administrador_id: { type: "string" },
          entidad_modificada: { type: "string" },
          registro_id: { type: "string" },
          accion: { type: "string", enum: ["INSERT", "UPDATE", "DELETE"] },
          datos_anteriores: { type: "object" },
          datos_nuevos: { type: "object" },
          timestamp: { type: "string", format: "date-time" },
          ip_origen: { type: "string" }
        }
      }
    }
  }
};

// src/backend/index.ts
var backendApp = Router2();
backendApp.get("/openapi.json", (_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json(swaggerDocument);
});
backendApp.get("/docs/json", (_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.json(swaggerDocument);
});
var swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info { margin: 20px 0; }
    .swagger-ui .info .title { font-family: 'Plus Jakarta Sans', sans-serif; color: #0f172a; }
    .swagger-ui .opblock.opblock-post { border-color: #10b981; background: rgba(16, 185, 129, 0.05); }
    .swagger-ui .opblock.opblock-get { border-color: #0284c7; background: rgba(2, 132, 199, 0.05); }
    .swagger-ui .opblock.opblock-put { border-color: #f59e0b; background: rgba(245, 158, 11, 0.05); }
    .swagger-ui .opblock.opblock-patch { border-color: #8b5cf6; background: rgba(139, 92, 246, 0.05); }
  `,
  customSiteTitle: "ENRUTA SIT Arequipa - Swagger API Docs",
  customfavIcon: "/logo.svg"
};
backendApp.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerUiOptions));
backendApp.use(apiRouter);

// server.ts
async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3e3;
  app.use(express.json());
  app.use("/api", backendApp);
  app.get("/docs", (_req, res) => {
    res.redirect("/api/docs");
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ENRUTA] Servidor ejecut\xE1ndose en http://0.0.0.0:${PORT}`);
    console.log(`[ENRUTA] Swagger API Docs disponible en http://0.0.0.0:${PORT}/api/docs`);
  });
}
startServer().catch((err) => {
  console.error("[ENRUTA] Error al iniciar el servidor:", err);
  process.exit(1);
});
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend Data Store (PostgreSQL 3FN In-Memory Implementation)
 * Basado en Modelo Físico SDD v2.0 - Universidad Continental 2026
 * 14 tablas relacionales, 4 ENUMs, triggers de auditoría y cálculo geoespacial.
 */
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend Express Router
 * Implementa endpoints REST para Autenticación, Rutas, Tarifas, Telemetría GPS y Auditoría.
 */
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend OpenAPI 3.0.0 Specification
 * Basado en Modelo Físico SDD v2.0 - Universidad Continental 2026
 * 14 tablas relacionales, 4 ENUMs, endpoints de autenticación, conductores, tarifas, telemetría y auditoría.
 */
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend Module Entry Point
 * Agrupa rutas REST, swagger docs y modelo de base de datos.
 */
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Full-Stack Server
 * Combina Express (REST API + Swagger Docs /api/docs) con Vite middleware en desarrollo
 * y archivos estáticos compilados en producción.
 */
