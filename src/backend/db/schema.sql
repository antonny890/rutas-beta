-- ============================================================================
-- PROYECTO ENRUTA - SISTEMA DE TRANSPORTE PÚBLICO DE AREQUIPA
-- MODELO FÍSICO DE BASE DE DATOS (POSTGRESQL 15+ CON EXTENSIÓN POSTGIS)
-- Basado en SDD v2.0, SRS-V4 y Modelo Físico 3FN (Universidad Continental 2026)
-- 14 tablas, 4 tipos ENUM, claves foráneas e índices espaciales GiST
-- ============================================================================

-- Extensión espacial
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ----------------------------------------------------------------------------
-- 6.1 TIPOS ENUMERADOS
-- ----------------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE estado_cuenta AS ENUM ('PENDIENTE', 'APROBADO', 'SUSPENDIDO');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE tipo_licencia AS ENUM ('A_IIB', 'A_IIIA', 'A_IIIB', 'A_IIIC');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE estado_servicio AS ENUM ('EN_SERVICIO', 'SIN_SENAL', 'FINALIZADO');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    CREATE TYPE estado_ruta AS ENUM ('ACTIVA', 'INACTIVA');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- ----------------------------------------------------------------------------
-- 5.2 TABLA usuario (Supertipo de cuentas)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuario (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    correo VARCHAR(120) NOT NULL,
    password_hash VARCHAR(60) NOT NULL,
    estado estado_cuenta NOT NULL DEFAULT 'PENDIENTE',
    intentos_fallidos SMALLINT NOT NULL DEFAULT 0,
    bloqueado_hasta TIMESTAMPTZ NULL,
    CONSTRAINT uq_usuario_correo UNIQUE (correo),
    CONSTRAINT ck_usuario_intentos CHECK (intentos_fallidos BETWEEN 0 AND 5)
);

-- ----------------------------------------------------------------------------
-- 5.7 TABLA empresa (Empresas operadoras de transporte en Arequipa)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS empresa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(120) NOT NULL,
    CONSTRAINT uq_empresa_nombre UNIQUE (nombre)
);

-- ----------------------------------------------------------------------------
-- 5.3 TABLA conductor (Subtipo de usuario)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS conductor (
    usuario_id UUID PRIMARY KEY,
    empresa_id UUID NOT NULL,
    dni CHAR(8) NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    telefono VARCHAR(15) NOT NULL,
    licencia tipo_licencia NOT NULL,
    consentimiento_datos BOOLEAN NOT NULL,
    fecha_consentimiento TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT fk_conductor_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
    CONSTRAINT fk_conductor_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id) ON DELETE RESTRICT,
    CONSTRAINT uq_conductor_dni UNIQUE (dni),
    CONSTRAINT ck_conductor_dni CHECK (dni ~ '^[0-9]{8}$'),
    CONSTRAINT ck_conductor_consentimiento CHECK (consentimiento_datos = TRUE)
);

-- ----------------------------------------------------------------------------
-- 5.4 TABLA administrador (Subtipo de usuario - GRTC Arequipa)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS administrador (
    usuario_id UUID PRIMARY KEY,
    nombre_completo VARCHAR(120) NOT NULL,
    CONSTRAINT fk_administrador_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
);

-- ----------------------------------------------------------------------------
-- 5.5 TABLA token_revocado (Lista de revocación de JWT)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS token_revocado (
    jti VARCHAR(64) PRIMARY KEY,
    usuario_id UUID NOT NULL,
    expira_en TIMESTAMPTZ NOT NULL,
    CONSTRAINT fk_token_revocado_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS ix_token_revocado_expira ON token_revocado (expira_en);

-- ----------------------------------------------------------------------------
-- 5.6 TABLA token_recuperacion (Recuperación de contraseña en 1 solo uso, 15m)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS token_recuperacion (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expira_en TIMESTAMPTZ NOT NULL,
    usado BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_token_recuperacion_usuario FOREIGN KEY (usuario_id) REFERENCES usuario(id) ON DELETE CASCADE,
    CONSTRAINT uq_token_recuperacion_hash UNIQUE (token_hash)
);

-- ----------------------------------------------------------------------------
-- 5.8 TABLA vehiculo (Unidad de transporte de conductor único 1 a 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vehiculo (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conductor_id UUID NOT NULL,
    placa VARCHAR(10) NOT NULL,
    marca VARCHAR(40) NOT NULL,
    modelo VARCHAR(40) NOT NULL,
    capacidad_maxima SMALLINT NOT NULL,
    asientos SMALLINT NOT NULL,
    CONSTRAINT fk_vehiculo_conductor FOREIGN KEY (conductor_id) REFERENCES conductor(usuario_id) ON DELETE RESTRICT,
    CONSTRAINT uq_vehiculo_conductor UNIQUE (conductor_id),
    CONSTRAINT uq_vehiculo_placa UNIQUE (placa),
    CONSTRAINT ck_vehiculo_capacidad CHECK (capacidad_maxima BETWEEN 1 AND 65),
    CONSTRAINT ck_vehiculo_asientos CHECK (asientos BETWEEN 0 AND 35)
);

-- ----------------------------------------------------------------------------
-- 5.9 TABLA ruta (Trazado geográfico oficial con PostGIS LineString)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ruta (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    empresa_id UUID NOT NULL,
    codigo VARCHAR(10) NOT NULL,
    polilinea GEOGRAPHY(LineString, 4326) NOT NULL,
    estado estado_ruta NOT NULL DEFAULT 'ACTIVA',
    CONSTRAINT fk_ruta_empresa FOREIGN KEY (empresa_id) REFERENCES empresa(id) ON DELETE RESTRICT,
    CONSTRAINT uq_ruta_codigo UNIQUE (codigo)
);
CREATE INDEX IF NOT EXISTS ix_ruta_polilinea_gist ON ruta USING GIST (polilinea);

-- ----------------------------------------------------------------------------
-- 5.10 TABLA paradero (Puntos autorizados en la ruta)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS paradero (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ruta_id UUID NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    latitud DOUBLE PRECISION NOT NULL,
    longitud DOUBLE PRECISION NOT NULL,
    orden INTEGER NOT NULL,
    CONSTRAINT fk_paradero_ruta FOREIGN KEY (ruta_id) REFERENCES ruta(id) ON DELETE CASCADE,
    CONSTRAINT uq_paradero_ruta_orden UNIQUE (ruta_id, orden),
    CONSTRAINT uq_paradero_id_ruta UNIQUE (id, ruta_id),
    CONSTRAINT ck_paradero_latitud CHECK (latitud BETWEEN -90 AND 90),
    CONSTRAINT ck_paradero_longitud CHECK (longitud BETWEEN -180 AND 180),
    CONSTRAINT ck_paradero_orden CHECK (orden > 0)
);
CREATE INDEX IF NOT EXISTS ix_paradero_geo_gist ON paradero USING GIST (
    ST_SetSRID(ST_MakePoint(longitud, latitud), 4326)
);

-- ----------------------------------------------------------------------------
-- 5.11 TABLA tramo (Segmento entre dos paraderos de la misma ruta)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tramo (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ruta_id UUID NOT NULL,
    paradero_origen_id UUID NOT NULL,
    paradero_destino_id UUID NOT NULL,
    CONSTRAINT fk_tramo_ruta FOREIGN KEY (ruta_id) REFERENCES ruta(id) ON DELETE CASCADE,
    CONSTRAINT fk_tramo_paradero_origen FOREIGN KEY (paradero_origen_id, ruta_id) 
        REFERENCES paradero(id, ruta_id) ON DELETE RESTRICT,
    CONSTRAINT fk_tramo_paradero_destino FOREIGN KEY (paradero_destino_id, ruta_id) 
        REFERENCES paradero(id, ruta_id) ON DELETE RESTRICT,
    CONSTRAINT ck_tramo_paraderos_distintos CHECK (paradero_origen_id <> paradero_destino_id),
    CONSTRAINT uq_tramo_ruta_origen_destino UNIQUE (ruta_id, paradero_origen_id, paradero_destino_id)
);

-- ----------------------------------------------------------------------------
-- 5.12 TABLA tarifa (Importes vigentes en soles con historial)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tarifa (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tramo_id UUID NOT NULL,
    tarifa_general NUMERIC(6,2) NOT NULL,
    tarifa_medio_pasaje NUMERIC(6,2) NOT NULL,
    vigente_desde DATE NOT NULL,
    horario_especial VARCHAR(60) NULL,
    CONSTRAINT fk_tarifa_tramo FOREIGN KEY (tramo_id) REFERENCES tramo(id) ON DELETE RESTRICT,
    CONSTRAINT ck_tarifa_general_positiva CHECK (tarifa_general > 0),
    CONSTRAINT ck_tarifa_medio_pasaje CHECK (tarifa_medio_pasaje >= 0)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_tarifa_tramo_vigencia ON tarifa (
    tramo_id, vigente_desde, COALESCE(horario_especial, '')
);
CREATE INDEX IF NOT EXISTS ix_tarifa_tramo_vigente_desc ON tarifa (
    tramo_id, vigente_desde DESC
);

-- ----------------------------------------------------------------------------
-- 5.13 TABLA servicio_activo (Jornada operativa del conductor)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS servicio_activo (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conductor_id UUID NOT NULL,
    vehiculo_id UUID NOT NULL,
    ruta_id UUID NOT NULL,
    estado estado_servicio NOT NULL DEFAULT 'EN_SERVICIO',
    fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT now(),
    fecha_fin TIMESTAMPTZ NULL,
    ultima_posicion_en TIMESTAMPTZ NULL,
    cantidad_pasajeros SMALLINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_servicio_conductor FOREIGN KEY (conductor_id) REFERENCES conductor(usuario_id) ON DELETE RESTRICT,
    CONSTRAINT fk_servicio_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculo(id) ON DELETE RESTRICT,
    CONSTRAINT fk_servicio_ruta FOREIGN KEY (ruta_id) REFERENCES ruta(id) ON DELETE RESTRICT,
    CONSTRAINT ck_servicio_pasajeros CHECK (cantidad_pasajeros BETWEEN 0 AND 65),
    CONSTRAINT ck_servicio_fechas CHECK (fecha_fin IS NULL OR fecha_fin >= fecha_inicio)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_servicio_conductor_activo ON servicio_activo (conductor_id)
WHERE estado <> 'FINALIZADO';

-- ----------------------------------------------------------------------------
-- 5.14 TABLA posicion_gps (Lecturas inmutables con retención)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posicion_gps (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    servicio_id UUID NOT NULL,
    latitud DOUBLE PRECISION NOT NULL,
    longitud DOUBLE PRECISION NOT NULL,
    velocidad_kmh DOUBLE PRECISION NOT NULL,
    precision_m DOUBLE PRECISION NOT NULL,
    marca_tiempo TIMESTAMPTZ NOT NULL DEFAULT now(),
    ubicacion_simulada BOOLEAN NOT NULL DEFAULT FALSE,
    es_historica BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_posicion_servicio FOREIGN KEY (servicio_id) REFERENCES servicio_activo(id) ON DELETE CASCADE,
    CONSTRAINT ck_posicion_latitud CHECK (latitud BETWEEN -90 AND 90),
    CONSTRAINT ck_posicion_longitud CHECK (longitud BETWEEN -180 AND 180),
    CONSTRAINT ck_posicion_velocidad CHECK (velocidad_kmh >= 0),
    CONSTRAINT ck_posicion_precision CHECK (precision_m >= 0)
);
CREATE INDEX IF NOT EXISTS ix_posicion_servicio_tiempo ON posicion_gps (
    servicio_id, marca_tiempo DESC
);

-- ----------------------------------------------------------------------------
-- 5.15 TABLA registro_auditoria (Bitácora inmutable de cambios administrativos)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registro_auditoria (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL,
    fecha_hora TIMESTAMPTZ NOT NULL DEFAULT now(),
    modulo VARCHAR(40) NOT NULL,
    accion VARCHAR(60) NOT NULL,
    valor_anterior TEXT NULL,
    valor_nuevo TEXT NULL,
    CONSTRAINT fk_auditoria_usuario FOREIGN KEY (usuario_id) REFERENCES administrador(usuario_id) ON DELETE RESTRICT
);
CREATE INDEX IF NOT EXISTS ix_auditoria_filtros ON registro_auditoria (
    fecha_hora, modulo, usuario_id
);
