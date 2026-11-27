/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * ENRUTA Backend OpenAPI 3.0.0 Specification
 * Basado en Modelo Físico SDD v2.0 - Universidad Continental 2026
 * 14 tablas relacionales, 4 ENUMs, endpoints de autenticación, conductores, tarifas, telemetría y auditoría.
 */

export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'ENRUTA SIT Arequipa - Backend REST API',
    version: '2.0.0',
    description: `### Especificación Oficial de la API Backend - Proyecto ENRUTA
Sistema Inteligente de Transporte Público Urbano y Cálculo de Tarifas Justas para la Ciudad de Arequipa.
Implementa el Modelo Físico 3FN (14 entidades, PostGIS, ENUMs) y los requisitos funcionales (RF) y no funcionales (RNF):
- **RF-4.1**: Cálculo Automático de Tarifa por Distancia Recorrida (Tarifa Base + Distancia * Costo/km).
- **RF-4.2**: Parametrización Administrativa de Tarifas y Tramos con Bitácora de Auditoría.
- **RNF-01**: Telemetría GPS en tiempo real con latencia menor a 2 segundos.
- **RNF-06**: Autenticación segura JWT y control de revocación.

Diseñado para arquitectura limpia (Clean Architecture) y documentación viva interactiva.`,
    contact: {
      name: 'Equipo de Desarrollo ENRUTA - Universidad Continental 2026',
      url: 'https://enruta.arequipa.pe'
    },
    license: {
      name: 'Apache 2.0',
      url: 'https://www.apache.org/licenses/LICENSE-2.0.html'
    }
  },
  servers: [
    {
      url: '/api',
      description: 'Servidor API Local / Cloud Run'
    }
  ],
  tags: [
    { name: 'Autenticación', description: 'Gestión de sesiones JWT, roles, Google Auth y revocación' },
    { name: 'Tarifas y Cotización (RF-4.1 & RF-4.2)', description: 'Cálculo algorítmico por km y parametrización administrativa' },
    { name: 'Rutas y Paraderos (PostGIS)', description: 'Topología de red SIT, tramos geoespaciales y paradas' },
    { name: 'Operación y Telemetría GPS (RNF-01)', description: 'Servicios en ruta, aforo interactivo y coordenadas vehiculares' },
    { name: 'Conductores y Flota', description: 'Gestión de choferes, licencias MTC y vehículos habilitados' },
    { name: 'Auditoría y Seguridad', description: 'Trazabilidad y bitácora inmutable de cambios administrativos' }
  ],
  paths: {
    '/auth/login': {
      post: {
        tags: ['Autenticación'],
        summary: 'Inicio de sesión con credenciales',
        description: 'Autentica a un conductor o administrador. Bloquea la cuenta tras 5 intentos fallidos consecutivos.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['correo', 'password'],
                properties: {
                  correo: { type: 'string', format: 'email', example: 'admin@sitarequipa.gob.pe' },
                  password: { type: 'string', format: 'password', example: 'admin123' },
                  rol_solicitado: { type: 'string', enum: ['pasajero', 'conductor', 'administrador'], example: 'administrador' }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Autenticación exitosa. Retorna token JWT y perfil del usuario.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                    usuario: { $ref: '#/components/schemas/Usuario' },
                    rol: { type: 'string', example: 'administrador' }
                  }
                }
              }
            }
          },
          '401': { description: 'Credenciales inválidas o cuenta bloqueada' }
        }
      }
    },
    '/auth/google': {
      post: {
        tags: ['Autenticación'],
        summary: 'Inicio de sesión federado con Google',
        description: 'Autenticación OAuth 2.0 para pasajeros y personal con cuenta Google.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'name'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'pasajero@gmail.com' },
                  name: { type: 'string', example: 'Valeria Pasajera' },
                  rol: { type: 'string', enum: ['pasajero', 'conductor'], example: 'pasajero' }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Token de acceso generado exitosamente' }
        }
      }
    },
    '/tarifas/cotizar': {
      post: {
        tags: ['Tarifas y Cotización (RF-4.1 & RF-4.2)'],
        summary: 'Calcular tarifa por distancia recorrida (RF-4.1)',
        description: 'Calcula automáticamente el costo total aplicando la fórmula: `Costo Total = Tarifa Base + (Distancia * Costo/Km)` con recargo nocturno opcional y redondeo monetario a S/ 0.10.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['distancia_km', 'ruta_id'],
                properties: {
                  distancia_km: { type: 'number', minimum: 0.1, example: 5.8 },
                  ruta_id: { type: 'string', example: 'ruta-c1' },
                  es_nocturno: { type: 'boolean', example: false }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Cotización calculada con detalle de fórmula y subtotal.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    distancia_km: { type: 'number', example: 5.8 },
                    tarifa_base: { type: 'number', example: 1.00 },
                    costo_por_km: { type: 'number', example: 0.15 },
                    subtotal: { type: 'number', example: 1.87 },
                    recargo_nocturno: { type: 'number', example: 0.00 },
                    costo_total: { type: 'number', example: 1.90 },
                    moneda: { type: 'string', example: 'PEN' },
                    formula: { type: 'string', example: 'S/ 1.00 + (5.80 km * S/ 0.15/km)' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/admin/tarifas/{ruta_id}': {
      put: {
        tags: ['Tarifas y Cotización (RF-4.1 & RF-4.2)'],
        summary: 'Configurar tarifas y tramos (RF-4.2)',
        description: 'Permite al Administrador parametrizar las reglas de cobro (tarifa base > 0, costo/km) e inserta automáticamente un registro en la tabla de auditoría.',
        parameters: [
          {
            name: 'ruta_id',
            in: 'path',
            required: true,
            schema: { type: 'string', example: 'ruta-c1' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  tarifa_base: { type: 'number', minimum: 0.01, example: 1.20 },
                  costo_km: { type: 'number', minimum: 0.01, example: 0.18 },
                  recargo_nocturno: { type: 'number', minimum: 0, example: 0.50 },
                  factor_pico: { type: 'number', minimum: 1.0, example: 1.15 }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'Tarifa parametrizada correctamente con trazabilidad de auditoría.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    mensaje: { type: 'string', example: 'Tarifa parametrizada correctamente' },
                    tarifa: { $ref: '#/components/schemas/Tarifa' },
                    auditoria: { $ref: '#/components/schemas/RegistroAuditoria' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/rutas': {
      get: {
        tags: ['Rutas y Paraderos (PostGIS)'],
        summary: 'Listar rutas activas del SIT Arequipa',
        responses: {
          '200': {
            description: 'Catálogo de rutas troncales, alimentadoras y estructurantes.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Ruta' }
                }
              }
            }
          }
        }
      }
    },
    '/paraderos': {
      get: {
        tags: ['Rutas y Paraderos (PostGIS)'],
        summary: 'Listar paraderos georreferenciados (GEOGRAPHY Point)',
        responses: {
          '200': {
            description: 'Lista de paraderos con coordenadas geográficas EPSG:4326.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Paradero' }
                }
              }
            }
          }
        }
      }
    },
    '/tramos': {
      get: {
        tags: ['Rutas y Paraderos (PostGIS)'],
        summary: 'Listar tramos viales y geometrías LineString',
        responses: {
          '200': {
            description: 'Tramos ordenados con distancias en metros y polilíneas espaciales.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Tramo' }
                }
              }
            }
          }
        }
      }
    },
    '/servicios/activos': {
      get: {
        tags: ['Operación y Telemetría GPS (RNF-01)'],
        summary: 'Consultar buses en servicio y niveles de aforo en vivo',
        description: 'Provee la ubicación en tiempo real, velocidad, orientación y aforo derivado (LIBRE, MEDIO, LLENO).',
        responses: {
          '200': {
            description: 'Lista de servicios activos para visualización en el mapa Leaflet.',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/ServicioActivoConGPS' }
                }
              }
            }
          }
        }
      }
    },
    '/servicios/{id}/gps': {
      post: {
        tags: ['Operación y Telemetría GPS (RNF-01)'],
        summary: 'Ingesta de telemetría satelital GPS (RNF-01)',
        description: 'Registra una nueva coordenada de navegación. Latencia de refresco inferior a 2 segundos.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'srv-01' } }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['latitud', 'longitud'],
                properties: {
                  latitud: { type: 'number', example: -16.3988 },
                  longitud: { type: 'number', example: -71.5369 },
                  velocidad_kmh: { type: 'number', example: 28.4 },
                  rumbo_grados: { type: 'number', example: 145 }
                }
              }
            }
          }
        },
        responses: {
          '201': {
            description: 'Posición GPS almacenada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PosicionGPS' }
              }
            }
          }
        }
      }
    },
    '/servicios/{id}/aforo': {
      patch: {
        tags: ['Operación y Telemetría GPS (RNF-01)'],
        summary: 'Actualizar contador de pasajeros a bordo',
        description: 'Ajusta el número de pasajeros y recalcula el estado derivado de aforo (LIBRE, MEDIO, LLENO).',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', example: 'srv-01' } }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['pasajeros_actuales'],
                properties: {
                  pasajeros_actuales: { type: 'integer', minimum: 0, example: 24 }
                }
              }
            }
          }
        },
        responses: {
          '200': { description: 'Aforo actualizado' }
        }
      }
    },
    '/conductores': {
      get: {
        tags: ['Conductores y Flota'],
        summary: 'Listar conductores registrados y validados',
        responses: {
          '200': {
            description: 'Lista de conductores con DNI y tipo de licencia',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Conductor' }
                }
              }
            }
          }
        }
      }
    },
    '/vehiculos': {
      get: {
        tags: ['Conductores y Flota'],
        summary: 'Listar flota vehicular asignada al SIT',
        responses: {
          '200': {
            description: 'Vehículos con número de placa y capacidad máxima',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Vehiculo' }
                }
              }
            }
          }
        }
      }
    },
    '/auditoria': {
      get: {
        tags: ['Auditoría y Seguridad'],
        summary: 'Consultar bitácora de auditoría (Tabla 5.15)',
        description: 'Trazabilidad completa de modificaciones en tarifas y configuraciones del sistema.',
        responses: {
          '200': {
            description: 'Registros de auditoría con timestamp e IP de origen',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/RegistroAuditoria' }
                }
              }
            }
          }
        }
      }
    },
    '/health': {
      get: {
        tags: ['Auditoría y Seguridad'],
        summary: 'Verificación de estado de salud del backend (Health Check)',
        responses: {
          '200': {
            description: 'Servicio en línea',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    uptime_segundos: { type: 'number', example: 1420 },
                    base_datos: { type: 'string', example: '3FN_POSTGIS_OK' }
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
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          correo: { type: 'string', format: 'email' },
          estado: { type: 'string', enum: ['PENDIENTE', 'APROBADO', 'SUSPENDIDO'] },
          intentos_fallidos: { type: 'integer' },
          bloqueado_hasta: { type: 'string', nullable: true }
        }
      },
      Empresa: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          nombre: { type: 'string' }
        }
      },
      Conductor: {
        type: 'object',
        properties: {
          usuario_id: { type: 'string', format: 'uuid' },
          empresa_id: { type: 'string', format: 'uuid' },
          dni: { type: 'string', pattern: '^[0-9]{8}$' },
          nombres: { type: 'string' },
          apellidos: { type: 'string' },
          telefono: { type: 'string' },
          licencia: { type: 'string', enum: ['A_IIB', 'A_IIIA', 'A_IIIB', 'A_IIIC'] },
          consentimiento_datos: { type: 'boolean' },
          fecha_consentimiento: { type: 'string', format: 'date-time' }
        }
      },
      Vehiculo: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          empresa_id: { type: 'string', format: 'uuid' },
          placa: { type: 'string', example: 'V8Z-954' },
          capacidad_maxima: { type: 'integer', example: 35 }
        }
      },
      Ruta: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          codigo: { type: 'string', example: 'C-1' },
          nombre: { type: 'string' },
          estado: { type: 'string', enum: ['ACTIVA', 'INACTIVA'] }
        }
      },
      Paradero: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          codigo: { type: 'string' },
          nombre: { type: 'string' },
          latitud: { type: 'number' },
          longitud: { type: 'number' },
          direccion: { type: 'string' }
        }
      },
      Tramo: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          ruta_id: { type: 'string' },
          origen_id: { type: 'string' },
          destino_id: { type: 'string' },
          orden: { type: 'integer' },
          distancia_metros: { type: 'number' },
          coordenadas: {
            type: 'array',
            items: {
              type: 'array',
              items: { type: 'number' }
            }
          }
        }
      },
      Tarifa: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          ruta_id: { type: 'string' },
          tarifa_base: { type: 'number', example: 1.00 },
          costo_km: { type: 'number', example: 0.15 },
          recargo_nocturno: { type: 'number', example: 0.50 },
          factor_pico: { type: 'number', example: 1.15 },
          vigente_desde: { type: 'string', format: 'date-time' },
          vigente_hasta: { type: 'string', nullable: true }
        }
      },
      PosicionGPS: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          servicio_id: { type: 'string' },
          latitud: { type: 'number' },
          longitud: { type: 'number' },
          velocidad_kmh: { type: 'number' },
          rumbo_grados: { type: 'number' },
          timestamp: { type: 'string', format: 'date-time' }
        }
      },
      ServicioActivoConGPS: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          vehiculo_id: { type: 'string' },
          placa: { type: 'string' },
          conductor_id: { type: 'string' },
          conductor_nombre: { type: 'string' },
          ruta_id: { type: 'string' },
          ruta_codigo: { type: 'string' },
          estado: { type: 'string', enum: ['EN_SERVICIO', 'SIN_SENAL', 'FINALIZADO'] },
          pasajeros_actuales: { type: 'integer' },
          capacidad_maxima: { type: 'integer' },
          nivel_ocupacion: { type: 'string', enum: ['LIBRE', 'MEDIO', 'LLENO'] },
          latitud: { type: 'number' },
          longitud: { type: 'number' },
          velocidad_kmh: { type: 'number' },
          rumbo_grados: { type: 'number' },
          ultima_actualizacion: { type: 'string' }
        }
      },
      RegistroAuditoria: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          administrador_id: { type: 'string' },
          entidad_modificada: { type: 'string' },
          registro_id: { type: 'string' },
          accion: { type: 'string', enum: ['INSERT', 'UPDATE', 'DELETE'] },
          datos_anteriores: { type: 'object' },
          datos_nuevos: { type: 'object' },
          timestamp: { type: 'string', format: 'date-time' },
          ip_origen: { type: 'string' }
        }
      }
    }
  }
};
