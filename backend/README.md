# ServerManager — Backend

API REST para la gestión de servidores Proxmox, máquinas virtuales y credenciales cifradas, con autenticación JWT y control de acceso basado en roles.

## Stack tecnológico

| Tecnología | Versión |
|---|---|
| Node.js | >= 18 |
| TypeScript | 5.5 |
| Express | 4.19 |
| PostgreSQL | 14+ |
| JWT | jsonwebtoken 9.0 |
| Cifrado | AES-256 (bcryptjs + crypto) |

## Requisitos previos

- Node.js 18+
- PostgreSQL 14+
- npm 9+

## Instalación

```bash
cd backend
npm install
```

## Configuración

Crea un archivo `.env` en la raíz de `/backend`:

```env
NODE_ENV=development
PORT=3500

# Base de datos
DB_HOST=localhost
DB_PORT=5432
DB_NAME=server_manager
DB_USER=postgres
DB_PASSWORD=tu_password

# JWT
JWT_SECRET=tu_secreto_jwt_muy_largo
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=tu_secreto_refresh
JWT_REFRESH_EXPIRES_IN=7d

# Cifrado de credenciales (exactamente 32 caracteres)
VAULT_ENCRYPTION_KEY=12345678901234567890123456789012

# CORS
ALLOWED_ORIGINS=http://localhost:4200
```

## Base de datos

```bash
# Ejecutar migraciones
npm run migrate

# (Opcional) Cargar datos de prueba
npm run seed
```

## Scripts

```bash
npm run dev      # Servidor con hot-reload (ts-node-dev)
npm run build    # Compilar TypeScript
npm start        # Ejecutar build compilado
npm run migrate  # Crear tablas en la base de datos
npm run seed     # Insertar datos de ejemplo
```

## API Endpoints

### Autenticación — `/api/auth`

> Rate limit: 20 peticiones / 15 min

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/login` | Login, devuelve `accessToken` y `refreshToken` | No |
| POST | `/refresh` | Renueva el access token | No |
| POST | `/logout` | Cierra la sesión | Si |
| GET | `/me` | Perfil del usuario autenticado | Si |

### Servidores Proxmox — `/api/servers`

| Método | Ruta | Descripción | Rol mínimo |
|---|---|---|---|
| GET | `/` | Listar servidores | viewer |
| GET | `/summary` | Resumen del dashboard (servidores, VMs, costos) | viewer |
| GET | `/:id` | Detalle de un servidor | viewer |
| POST | `/` | Crear servidor | editor |
| PUT | `/:id` | Actualizar servidor | editor |
| DELETE | `/:id` | Baja lógica (soft delete) | editor |
| DELETE | `/:id/hard` | Eliminar permanentemente | admin |
| GET | `/:serverId/vms` | Listar VMs del servidor | viewer |
| POST | `/:serverId/vms` | Crear VM en el servidor | editor |

### Máquinas Virtuales — `/api/vms`

| Método | Ruta | Descripción | Rol mínimo |
|---|---|---|---|
| GET | `/` | Listar todas las VMs | viewer |
| GET | `/:id` | Detalle de una VM | viewer |
| PUT | `/:id` | Actualizar VM | editor |
| DELETE | `/:id` | Eliminar VM | editor |

### Credenciales — `/api/credentials`

| Método | Ruta | Descripción | Rol mínimo |
|---|---|---|---|
| GET | `/` | Listar credenciales (contraseña cifrada) | viewer |
| GET | `/:id` | Detalle de credencial | viewer |
| POST | `/` | Crear credencial | editor |
| PUT | `/:id` | Actualizar credencial | editor |
| DELETE | `/:id` | Eliminar credencial | admin |
| POST | `/:id/reveal` | Descifrar y revelar contraseña | viewer |

## Esquema de base de datos

```
users               — Usuarios con rol: admin | editor | viewer
refresh_tokens      — Tokens de refresco JWT
proxmox_servers     — Inventario de servidores
virtual_machines    — VMs asociadas a cada servidor
credentials         — Bóveda de contraseñas cifradas (AES-256)
```

Todas las tablas usan UUID como clave primaria y soft delete mediante el campo `is_active`.

## Seguridad

- **Helmet** — Headers HTTP de seguridad
- **CORS** — Whitelist de orígenes configurable
- **Rate Limiting** — Auth: 20 req/15 min · API: 100 req/15 min
- **JWT** — Access token (15 min) + Refresh token (7 días)
- **AES-256** — Cifrado de contraseñas en la bóveda
- **bcrypt** — Hash de contraseñas de usuarios
- **RBAC** — Roles: `admin`, `editor`, `viewer`

## Estructura del proyecto

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts      # Pool de conexiones PostgreSQL
│   │   └── env.ts           # Variables de entorno validadas
│   ├── controllers/         # Lógica de request/response
│   ├── db/
│   │   ├── schema.sql       # DDL de la base de datos
│   │   ├── migrate.ts       # Runner de migraciones
│   │   └── seed.ts          # Datos iniciales
│   ├── middlewares/
│   │   ├── auth.middleware.ts   # Validación JWT + RBAC
│   │   └── error.middleware.ts  # Manejo global de errores
│   ├── routes/              # Definición de rutas por dominio
│   ├── services/            # Lógica de negocio y acceso a DB
│   ├── types/               # Tipos TypeScript compartidos
│   ├── utils/
│   │   ├── crypto.ts        # Cifrado/descifrado AES-256
│   │   └── response.ts      # Helper de respuestas estándar
│   └── index.ts             # Entry point
├── package.json
└── tsconfig.json
```

## Formato de respuesta

Todas las respuestas siguen el mismo envelope:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operación exitosa",
  "meta": { "total": 10, "page": 1 }
}
```
