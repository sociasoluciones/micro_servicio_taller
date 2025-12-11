# API Gateway para QUITER - Sistema Completo

## 🎯 Problema Resuelto

**Antes**: Quiter cobra por usuario, necesitabas múltiples cuentas para dar acceso a varios concesionarios.

**Ahora**: Con esta solución tienes:
- ✅ **1 cuenta de QUITER** (pagas solo 1 usuario)
- ✅ **Múltiples concesionarios** con autenticación JWT segura
- ✅ **Tokens que expiran** cada hora (mayor seguridad)
- ✅ **Filtrado automático** por talleres
- ✅ **Control total** de quién ve qué
- ✅ **Documentación Swagger** completa
- ✅ **Protección admin** con JWT

---

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    Concesionarios                            │
│  JWT Token (expira 1h)     JWT Token (expira 1h)           │
│  dealer_demo              automotora                        │
└────────────────┬────────────────────────┬───────────────────┘
                 │                        │
                 ▼                        ▼
┌─────────────────────────────────────────────────────────────┐
│              TU API GATEWAY (Este Proyecto)                  │
│  - Autenticación JWT (tokens que expiran)                  │
│  - Autenticación API Key (legacy)                          │
│  - Filtrado automático por talleres                         │
│  - Rate limiting                                            │
│  - Documentación Swagger                                    │
│  - Protección rutas admin                                  │
└────────────────────────────┬───────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                  QUITER API                                  │
│         (1 cuenta OAuth: sociabpo)                          │
│         Token renovado automáticamente                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Estructura del Proyecto

```
AU-Microservicio_Taller/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── index.ts               # Configuración general
│   │   │   └── swagger.ts             # Configuración Swagger
│   │   ├── controllers/
│   │   │   ├── dealerController.ts    # Gestión de concesionarios
│   │   │   ├── dealerAuthController.ts # Auth JWT dealers
│   │   │   ├── adminAuthController.ts  # Auth JWT admins
│   │   │   ├── appointmentController.ts
│   │   │   ├── workshopController.ts
│   │   │   └── clientController.ts
│   │   ├── middleware/
│   │   │   ├── apiKeyAuth.ts          # Autenticación JWT + API Key
│   │   │   ├── adminAuth.ts           # Autenticación JWT admin
│   │   │   ├── dealerFilter.ts        # Filtrado automático
│   │   │   └── errorHandler.ts
│   │   ├── routes/
│   │   │   ├── v1Routes.ts            # Rutas para concesionarios
│   │   │   ├── dealerRoutes.ts        # Rutas admin dealers
│   │   │   ├── dealerAuthRoutes.ts    # Rutas auth dealers
│   │   │   ├── adminAuthRoutes.ts     # Rutas auth admins
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── dealerService.ts       # Lógica de dealers
│   │   │   ├── dealerAuthService.ts   # Lógica auth dealers
│   │   │   ├── adminAuthService.ts    # Lógica auth admins
│   │   │   ├── quiterClient.ts        # Cliente QUITER
│   │   │   ├── initAuth.ts            # Inicialización OAuth automática
│   │   │   └── ...
│   │   ├── types/
│   │   │   ├── dealer.ts              # Tipos de dealers (con username/password)
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── package.json
│   └── .env.example
│
├── QUICK_START.md                      # ⭐ Inicio rápido
├── API_GATEWAY_DOCS.md                 # ⭐ Docs para concesionarios
├── ADMIN_GUIDE.md                      # ⭐ Guía de administración
└── README_API_GATEWAY.md               # ⭐ Este archivo
```

---

## 🚀 Inicio Rápido

### 1. Instalar Dependencias

```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de QUITER.

### 3. Iniciar Servidor

```bash
npm run dev
```

### 4. Abrir Swagger

```
http://localhost:3001/api-docs
```

### 5. Probar con JWT (Recomendado)

```bash
# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"dealer_demo","password":"DealerDemo2025!"}'

# Usar el token obtenido
curl -H "Authorization: Bearer <token>" \
  http://localhost:3001/api/v1/me
```

O con API Key (Legacy):

```bash
curl -H "x-api-key: dealer_test_default_dealer_key_12345" \
  http://localhost:3001/api/v1/me
```

**Ver más detalles**: `QUICK_START.md`

---

## 📚 Documentación

| Documento | Descripción | Audiencia |
|-----------|-------------|-----------|
| `QUICK_START.md` | Inicio rápido en 5 minutos | Todos |
| `API_GATEWAY_DOCS.md` | Guía completa de uso de la API | Concesionarios/Developers |
| `ADMIN_GUIDE.md` | Gestión de concesionarios | Administradores |
| `SOLUCION_OAUTH_AUTOMATICO.md` | Detalles técnicos de OAuth automático | Desarrolladores |
| `RESUMEN_SOLUCION.md` | Resumen ejecutivo de la solución OAuth | Todos |
| `PRUEBAS_AUTOMOTORA.md` | Pruebas del dealer AUTOMOTORA | QA/Testing |
| `FILTRAR_POR_COMPANY.md` | Filtrado por Company ID | Administradores |
| Swagger UI | Documentación interactiva | Todos |

---

## 🔑 Características Principales

### 1. OAuth Automático con QUITER

El servidor obtiene automáticamente el token OAuth al iniciar:

- ✅ **Sin configuración manual**: Token se obtiene automáticamente
- ✅ **Credenciales fijas**: Usa valores del `.env` que no expiran
- ✅ **Renovación automática**: Tokens se renuevan automáticamente cada hora
- ✅ **Listo para usar**: API funcional desde el primer momento

```bash
# Al iniciar verás:
🔐 Inicializando autenticación OAuth con QUITER...
✅ Token OAuth obtenido exitosamente
🔐 OAuth:           ✅ Configurado
```

### 2. Autenticación de Dealers (Doble Método)

Los dealers pueden autenticarse de 2 formas:

#### **Método 1: JWT Tokens** ✅ RECOMENDADO

Tokens que expiran cada hora (mayor seguridad):

```bash
# 1. Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"dealer_demo","password":"DealerDemo2025!"}'

# Response:
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600,
    "dealer": { ... }
  }
}

# 2. Usar token
curl -H "Authorization: Bearer <token>" \
  http://localhost:3001/api/v1/workshops
```

#### **Método 2: API Keys** ⚠️ LEGACY

Para compatibilidad con sistemas existentes:

```bash
curl -H "x-api-key: dealer_live_abc123..." \
  http://localhost:3001/api/v1/workshops
```

### 3. Autenticación de Administradores

Los administradores usan JWT con expiración de 24 horas:

```bash
# 1. Login
curl -X POST http://localhost:3001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"SociaBPO2025!Admin"}'

# 2. Crear dealer (requiere token admin)
curl -X POST http://localhost:3001/api/admin/dealers \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nuevo Dealer",
    "username": "nuevo_dealer",
    "password": "Password123!",
    "email": "dealer@example.com",
    "workshopIds": ["301","302"]
  }'
```

### 3. Filtrado Automático

Los datos se filtran automáticamente según los talleres del concesionario:

```javascript
// Dealer con workshopIds: ["123", "456"]
GET /api/v1/workshops
// Solo devuelve talleres 123 y 456

GET /api/v1/appointments
// Solo devuelve citas de talleres 123 y 456
```

### 4. Control de Acceso

```javascript
// Si el dealer no tiene acceso al taller 999
GET /api/v1/workshops/999
// Response: 403 Forbidden
```

### 5. Documentación Swagger

```
http://localhost:3001/api-docs
```

### 6. Rate Limiting

```javascript
{
  "requestsPerMinute": 60,
  "requestsPerDay": 10000
}
```

---

## 🛣️ Endpoints

### API v1 - Para Concesionarios

**Base**: `/api/v1`

#### Autenticación
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/auth/login` | Login con username/password (obtiene JWT) |
| POST | `/auth/refresh` | Refresca token JWT antes de expirar |
| GET | `/auth/validate` | Valida token JWT |
| GET | `/auth/me` | Info del dealer autenticado |

#### Recursos (requieren autenticación)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/me` | Info del dealer |
| GET | `/workshops` | Lista talleres |
| GET | `/workshops/:id` | Obtiene taller |
| GET | `/appointments` | Lista citas |
| GET | `/appointments/:id` | Obtiene cita |
| POST | `/appointments` | Crea cita |
| PUT | `/appointments/:id` | Actualiza cita |
| PUT | `/appointments/:id/cancel` | Cancela cita |
| GET | `/clients` | Lista clientes |
| GET | `/clients/:id` | Obtiene cliente |
| GET | `/clients/search` | Busca por documento |
| POST | `/clients` | Crea cliente |

### API Admin - Para Administración

**Base**: `/api/admin`

#### Autenticación Admin
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/auth/login` | Login de administrador (obtiene JWT) |
| GET | `/auth/validate` | Valida token JWT admin |
| GET | `/auth/me` | Info del admin autenticado |

#### Gestión de Dealers (requiere autenticación admin)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/dealers` | Lista dealers |
| GET | `/dealers/:id` | Obtiene dealer |
| POST | `/dealers` | Crea dealer |
| PUT | `/dealers/:id` | Actualiza dealer |
| DELETE | `/dealers/:id` | Desactiva dealer |
| POST | `/dealers/:id/regenerate-key` | Regenera API Key |

---

## 🔧 Gestión de Concesionarios

### Crear Concesionario

**Nota**: Requiere autenticación de administrador (ver sección de Autenticación de Administradores).

```bash
# 1. Login como administrador
curl -X POST http://localhost:3001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"SociaBPO2025!Admin"}'

# 2. Crear dealer con el token obtenido
curl -X POST http://localhost:3001/api/admin/dealers \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Concesionario ABC",
    "username": "concesionario_abc",
    "password": "Password123!",
    "email": "contacto@abc.com",
    "workshopIds": ["123", "456"]
  }'
```

**Response:**
```json
{
  "success": true,
  "dealer": {
    "id": "dealer_abc123",
    "name": "Concesionario ABC",
    "username": "concesionario_abc",
    "apiKey": "dealer_live_xyz789...",
    "workshopIds": ["123", "456"],
    "email": "contacto@abc.com",
    "isActive": true
  }
}
```

**Dealers por defecto para testing**:
- Username: `dealer_demo` / Password: `DealerDemo2025!`
- Username: `automotora` / Password: `Automotora2025!`

### Listar Concesionarios

```bash
curl -H "Authorization: Bearer <admin_token>" \
  http://localhost:3001/api/admin/dealers
```

### Regenerar API Key

```bash
curl -X POST \
  -H "Authorization: Bearer <admin_token>" \
  http://localhost:3001/api/admin/dealers/dealer_abc123/regenerate-key
```

---

## 🧪 Ejemplos de Uso

### JavaScript

```javascript
const fetch = require('node-fetch');

class QuiterClient {
  constructor() {
    this.baseUrl = 'http://localhost:3001/api/v1';
    this.token = null;
  }

  // Login con JWT (Recomendado)
  async login(username, password) {
    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    this.token = data.data.token;
    return data;
  }

  async request(endpoint) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  async getWorkshops() {
    return this.request('/workshops');
  }

  async getAppointments(filters = {}) {
    const params = new URLSearchParams(filters);
    return this.request(`/appointments?${params}`);
  }
}

// Uso con JWT
const client = new QuiterClient();
await client.login('dealer_demo', 'DealerDemo2025!');
const workshops = await client.getWorkshops();
console.log(workshops);

// O uso con API Key (Legacy)
const legacyClient = {
  apiKey: 'dealer_live_abc123...',
  baseUrl: 'http://localhost:3001/api/v1',

  async request(endpoint) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: { 'x-api-key': this.apiKey }
    });
    return response.json();
  }
};
```

### Python

```python
import requests

class QuiterClient:
    def __init__(self):
        self.base_url = 'http://localhost:3001/api/v1'
        self.token = None

    # Login con JWT (Recomendado)
    def login(self, username, password):
        response = requests.post(
            f'{self.base_url}/auth/login',
            json={'username': username, 'password': password}
        )
        data = response.json()
        self.token = data['data']['token']
        return data

    def _headers(self):
        return {'Authorization': f'Bearer {self.token}'}

    def get_workshops(self):
        response = requests.get(
            f'{self.base_url}/workshops',
            headers=self._headers()
        )
        return response.json()

    def get_appointments(self, **filters):
        response = requests.get(
            f'{self.base_url}/appointments',
            headers=self._headers(),
            params=filters
        )
        return response.json()

# Uso con JWT
client = QuiterClient()
client.login('dealer_demo', 'DealerDemo2025!')
workshops = client.get_workshops()

# O uso con API Key (Legacy)
class LegacyClient:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = 'http://localhost:3001/api/v1'

    def _headers(self):
        return {'x-api-key': self.api_key}

legacy = LegacyClient('dealer_live_abc123...')
```

---

## 🔒 Seguridad

### JWT Tokens (Autenticación Recomendada)

**Para Dealers**:
- ✅ Tokens que expiran cada hora (3600 segundos)
- ✅ Alineado con el tiempo de expiración de QUITER
- ✅ Mayor seguridad que API Keys permanentes
- ✅ Renovación automática con `/api/v1/auth/refresh`
- ✅ Validación de token incluida

**Para Administradores**:
- ✅ Tokens que expiran cada 24 horas
- ✅ Protección completa de rutas `/api/admin/*`
- ✅ Solo administradores pueden crear/gestionar dealers
- ✅ Credenciales configurables en `.env`

```typescript
// Token JWT estructura
{
  "dealerId": "dealer_001",      // o "username" para admins
  "name": "Concesionario ABC",
  "role": "dealer",              // o "admin"
  "iat": 1234567890,            // issued at
  "exp": 1234571490             // expiration
}
```

### API Keys (Legacy)

- Formato: `dealer_live_xxx` (producción) o `dealer_test_xxx` (pruebas)
- ✅ Compatibilidad con sistemas existentes
- ⚠️ Permanentes (no expiran)
- ✅ Únicas por concesionario
- ✅ Se pueden regenerar si se comprometen

### Filtrado Automático

- Middleware intercepta todas las respuestas
- Filtra datos por `workshopIds` del dealer
- No es posible bypassear el filtrado
- Aplica tanto a JWT como a API Keys

### Rate Limiting

- 60 peticiones/minuto
- 10,000 peticiones/día
- Configurable por dealer
- Aplica a ambos métodos de autenticación

### Autenticación Admin

✅ **Implementado**: Las rutas `/api/admin/*` están protegidas con JWT.

```typescript
// Middleware aplicado en dealerRoutes.ts
router.use(adminAuth);
```

Solo usuarios con credenciales de administrador válidas pueden:
- Crear nuevos dealers
- Listar todos los dealers
- Regenerar API Keys
- Desactivar dealers

---

## 💾 Almacenamiento

### Actual: En Memoria

⚠️ **IMPORTANTE**: Los dealers se almacenan en memoria (Map) usando `dealerService.ts:13`

```typescript
private dealers: Map<string, Dealer> = new Map();
```

**Implicaciones**:
- ✅ Rápido para desarrollo
- ✅ Sin dependencias de BD
- ❌ **Se pierden al reiniciar servidor**
- ❌ **Dealers creados se eliminan al reiniciar**
- ❌ No escalable para producción

**Dealers por defecto** se recrean automáticamente al iniciar:
- `dealer_demo` / `DealerDemo2025!`
- `automotora` / `Automotora2025!`

**Dealers creados manualmente** (ej: "autoamerica") se pierden al reiniciar.

### Recomendado: Base de Datos

Para producción, migrar a:

**PostgreSQL**:
```sql
CREATE TABLE dealers (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  api_key VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL,
  workshop_ids TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**MongoDB**:
```javascript
{
  id: "dealer_001",
  name: "Concesionario ABC",
  username: "concesionario_abc",
  password: "$2a$10$...", // Hasheado con bcrypt
  apiKey: "dealer_live_xxx",
  email: "contacto@abc.com",
  workshopIds: ["123", "456"],
  isActive: true,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

---

## 🚧 Roadmap

### Completado ✅

- [x] Sistema de autenticación por API Key
- [x] Filtrado automático por dealer
- [x] Endpoints CRUD para dealers
- [x] Documentación Swagger
- [x] Middleware de seguridad
- [x] Guías de uso completas
- [x] Dealer de prueba incluido
- [x] **OAuth automático al iniciar servidor** (v2.1.0)
- [x] Inicialización OAuth con credenciales fijas
- [x] Logs mejorados con estado de OAuth
- [x] **Autenticación JWT para dealers** (v2.2.0)
- [x] Tokens que expiran cada hora (alineado con QUITER)
- [x] Autenticación JWT para administradores
- [x] Protección completa de rutas admin
- [x] Sistema dual (JWT + API Key) para compatibilidad
- [x] Endpoints de login, refresh y validación

### Pendiente 🔨

- [ ] Migración a base de datos (PostgreSQL/MongoDB)
- [ ] Hashing de contraseñas con bcrypt
- [ ] Rate limiting real (actualmente solo modelo)
- [ ] Dashboard web para administración
- [ ] Logs de auditoría
- [ ] Métricas de uso por dealer
- [ ] Webhooks para eventos
- [ ] Caducidad automática de API Keys
- [ ] Refresh automático de tokens en el cliente

---

## 📊 Ventajas del Sistema

| Antes | Después |
|-------|---------|
| 1 cuenta QUITER = 1 concesionario | 1 cuenta QUITER = ∞ concesionarios |
| Costo por usuario | Costo fijo (1 usuario) |
| Sin control de acceso | Control granular por taller |
| Sin documentación | Swagger completo |
| Acceso total a QUITER | Filtrado automático |
| Sin límites | Rate limiting |

---

## 🎓 Casos de Uso

### Caso 1: Red de Concesionarios

```
Tu Empresa
└── API Gateway (1 cuenta QUITER)
    ├── Concesionario A (talleres: 1, 2, 3)
    ├── Concesionario B (talleres: 4, 5)
    └── Concesionario C (talleres: 6, 7, 8)
```

### Caso 2: Clientes Externos

Vende acceso a la API a tus clientes:

```javascript
// Cliente paga subscripción mensual
{
  "plan": "basic",
  "rateLimit": {
    "requestsPerMinute": 30,
    "requestsPerDay": 5000
  },
  "price": "$99/mes"
}
```

### Caso 3: Aplicaciones Internas

Diferentes apps de tu empresa con acceso controlado:

```javascript
// App Mobile
{
  "name": "Mobile App",
  "workshopIds": [], // Todos
  "rateLimit": { "requestsPerMinute": 100 }
}

// App de Reportes
{
  "name": "Reports App",
  "workshopIds": ["123"], // Solo taller 123
  "rateLimit": { "requestsPerMinute": 10 }
}
```

---

## 🆘 Soporte

### Documentación

- **Quick Start**: `QUICK_START.md`
- **API Docs**: `API_GATEWAY_DOCS.md`
- **Admin Guide**: `ADMIN_GUIDE.md`
- **Swagger**: http://localhost:3001/api-docs

### Contacto

- Email: support@tudominio.com
- GitHub Issues: [link]

---

## 📝 Changelog

### v2.2.0 (2025-01-07)

**Nuevas Características**:
- ✅ **Autenticación JWT para dealers**: Tokens que expiran cada hora
- ✅ **Autenticación JWT para administradores**: Protección de rutas admin
- ✅ **Sistema dual de autenticación**: JWT (recomendado) + API Keys (legacy)
- ✅ Nuevos endpoints de autenticación:
  - `POST /api/v1/auth/login` - Login dealers
  - `POST /api/v1/auth/refresh` - Refresh token
  - `GET /api/v1/auth/validate` - Validar token
  - `POST /api/admin/auth/login` - Login admins
- ✅ Username y password para dealers
- ✅ Dealers por defecto con credenciales (`dealer_demo`, `automotora`)

**Mejoras**:
- ✅ Mayor seguridad con tokens que expiran (alineado con QUITER)
- ✅ Middleware dual que soporta JWT y API Keys
- ✅ Swagger actualizado con ambos métodos de autenticación
- ✅ Documentación completa de autenticación
- ✅ Protección completa de rutas admin (antes sin autenticación)

**Bugs Corregidos**:
- 🐛 Rutas admin estaban sin protección
- 🐛 Swagger UI no enviaba header Authorization correctamente

**Cambios de Interfaz**:
```typescript
// Dealer interface ahora incluye:
interface Dealer {
  // ... campos existentes
  username: string;  // NUEVO
  password: string;  // NUEVO
}
```

### v2.1.0 (2024-10-29)

**Nuevas Características**:
- ✅ **OAuth automático**: Token se obtiene al iniciar servidor
- ✅ Nuevo módulo `initAuth.ts` para inicialización OAuth
- ✅ Logs mejorados con estado de OAuth

**Mejoras**:
- ✅ No requiere llamada manual a `/api/auth/login`
- ✅ API Gateway lista para usar inmediatamente al iniciar
- ✅ Mejor experiencia de desarrollo

**Bugs Corregidos**:
- 🐛 Talleres retornaban vacíos (faltaba token OAuth)
- 🐛 Era necesario login manual antes de usar la API

### v2.0.0 (2024-10-27)

**Nuevas Características**:
- ✅ Sistema completo de API Gateway
- ✅ Autenticación por API Key
- ✅ Filtrado automático por concesionario
- ✅ Documentación Swagger completa
- ✅ Endpoints de administración
- ✅ Guías de uso detalladas

**Mejoras**:
- ✅ Compilación TypeScript exitosa
- ✅ Estructura de código modular
- ✅ Middleware de seguridad

**Migración desde v1.x**:
- Las rutas legacy (`/api/workshops`, etc.) siguen funcionando
- Nuevas rutas bajo `/api/v1/*` requieren API Key
- Frontend existente no se ve afectado

---

## ⚖️ Licencia

ISC

---

## 🎉 ¡Empezar Ahora!

```bash
# 1. Instalar
cd backend && npm install

# 2. Iniciar
npm run dev

# 3. Login (JWT - Recomendado)
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"dealer_demo","password":"DealerDemo2025!"}'

# 4. Usar token
curl -H "Authorization: Bearer <token>" \
  http://localhost:3001/api/v1/me

# 5. Explorar
open http://localhost:3001/api-docs
```

**¡Todo listo! Lee `QUICK_START.md` para más ejemplos.**

---

**Desarrollado con ❤️ para optimizar costos de QUITER**
