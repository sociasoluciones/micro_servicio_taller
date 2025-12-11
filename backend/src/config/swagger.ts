import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'QUITER API Gateway',
      version: '2.0.0',
      description: `
# API Gateway para QUITER

Esta API permite a los concesionarios acceder a la información de QUITER de manera controlada y segura.

## Autenticación

La API soporta dos métodos de autenticación:

### Método 1: JWT Token (Recomendado - Mayor Seguridad)

Tokens que expiran cada hora (igual que QUITER):

1. **Login**: POST /api/v1/auth/login con username y contraseña
2. **Usar el token**: Incluya el token en cada petición:
   \`\`\`
   Authorization: Bearer <jwt_token>
   \`\`\`
3. **Refrescar**: POST /api/v1/auth/refresh antes de que expire

### Método 2: API Key (Legacy)

Para compatibilidad con sistemas existentes:

\`\`\`
x-api-key: dealer_live_your_api_key_here
\`\`\`

o

\`\`\`
Authorization: Bearer dealer_live_your_api_key_here
\`\`\`

## Filtrado Automático

Todas las peticiones a \`/api/v1/*\` son filtradas automáticamente según los talleres (workshops)
a los que su concesionario tiene acceso. No necesita preocuparse por filtrar manualmente.

## Rate Limiting

Cada concesionario tiene límites de peticiones:
- **Por minuto**: 60 peticiones
- **Por día**: 10,000 peticiones

## Endpoints

### API v1 (Para Concesionarios)
- \`GET /api/v1/me\` - Información de su cuenta
- \`GET /api/v1/workshops\` - Lista de talleres
- \`GET /api/v1/appointments\` - Lista de citas
- \`GET /api/v1/clients\` - Lista de clientes

### API Admin (Uso Interno)
- \`POST /api/admin/dealers\` - Crear concesionario
- \`POST /api/admin/dealers/:id/regenerate-key\` - Regenerar API Key

## Soporte

Para obtener su API Key o soporte técnico, contacte al equipo de administración.
      `,
      contact: {
        name: 'Soporte API',
        email: 'support@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Servidor de desarrollo'
      },
      {
        url: 'https://api.yourdomain.com',
        description: 'Servidor de producción'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: '✅ RECOMENDADO: Token JWT del dealer (obtenido via POST /api/v1/auth/login, expira cada hora para mayor seguridad)'
        },
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: '⚠️ LEGACY: API Key permanente (formato: dealer_live_xxx). Recomendamos usar JWT tokens en su lugar.'
        },
        AdminBearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT de administrador (obtenido mediante POST /api/admin/auth/login)'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            error: {
              type: 'string',
              example: 'Error message'
            },
            message: {
              type: 'string',
              example: 'Detailed error description'
            }
          }
        },
        Dealer: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              example: 'dealer_001'
            },
            name: {
              type: 'string',
              example: 'Concesionario ABC'
            },
            email: {
              type: 'string',
              example: 'contact@concesionario.com'
            },
            workshopIds: {
              type: 'array',
              items: {
                type: 'string'
              },
              example: ['123', '456']
            },
            isActive: {
              type: 'boolean',
              example: true
            },
            createdAt: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        Workshop: {
          type: 'object',
          properties: {
            id: {
              type: 'string'
            },
            name: {
              type: 'string'
            },
            address: {
              type: 'string'
            },
            phone: {
              type: 'string'
            }
          }
        },
        Appointment: {
          type: 'object',
          properties: {
            id: {
              type: 'string'
            },
            workshopId: {
              type: 'string'
            },
            clientId: {
              type: 'string'
            },
            date: {
              type: 'string',
              format: 'date-time'
            },
            status: {
              type: 'string',
              enum: ['pending', 'confirmed', 'cancelled', 'completed']
            }
          }
        },
        Client: {
          type: 'object',
          properties: {
            id: {
              type: 'string'
            },
            name: {
              type: 'string'
            },
            email: {
              type: 'string'
            },
            phone: {
              type: 'string'
            },
            documentType: {
              type: 'string'
            },
            documentNumber: {
              type: 'string'
            }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'API Key no proporcionada o inválida',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'API Key inválida',
                message: 'La API Key proporcionada no es válida o está inactiva'
              }
            }
          }
        },
        ForbiddenError: {
          description: 'Acceso denegado a este recurso',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                success: false,
                error: 'Acceso denegado',
                message: 'No tiene permiso para acceder a este recurso'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Recurso no encontrado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Dealer Auth',
        description: 'Autenticación de dealers con JWT (tokens que expiran cada hora)'
      },
      {
        name: 'Dealer Info',
        description: 'Información del concesionario autenticado'
      },
      {
        name: 'Workshops',
        description: 'Gestión de talleres mecánicos'
      },
      {
        name: 'Appointments',
        description: 'Gestión de citas y reservas'
      },
      {
        name: 'Admin - Auth',
        description: 'Autenticación de administradores (uso interno)'
      },
      {
        name: 'Admin - Dealers',
        description: 'Administración de concesionarios (uso interno)'
      }
    ]
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};

export const swaggerSpec = swaggerJsdoc(options);
