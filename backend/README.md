# ServerManager — Backend API

**Stack:** Node.js · Express · TypeScript · PostgreSQL · JWT · Zod · AES-256-GCM

**Puerto:** `3500` — activo y verificado en vivo

---

## Arquitectura en capas

| Capa | Archivos | Líneas | Responsabilidad |
|---|---|---|---|
| `config/` | 2 | 92 | Pool PostgreSQL, variables de entorno |
| `types/` | 1 | 85 | Interfaces: User, ProxmoxServer, VirtualMachine, Credential, AuthRequest |
| `db/` | 3 | 229 | schema.sql, migrate.ts, seed.ts |
| `services/` | 4 | 298 | Lógica de negocio — AuthService, ServerService, VmService, CredentialService |
| `controllers/` | 4 | 245 | Validación Zod + respuesta HTTP |
| `middlewares/` | 2 | 51 | authenticate, authorize, errorHandler |
| `routes/` | 4 | 61 | Registro de rutas + guards de rol |
| `utils/` | 2 | 66 | encrypt/decrypt (AES-256-GCM), helpers de respuesta |

---

## Instalación

```bash
cd backend
npm install
```

### Variables de entorno

Crea un archivo `.env` en `/backend`:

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

### Scripts

```bash
npm run dev      # Servidor con hot-reload (ts-node-dev)
npm run build    # Compilar TypeScript
npm start        # Ejecutar build compilado
npm run migrate  # Crear tablas en la base de datos
npm run seed     # Insertar datos de ejemplo
```

---

## Endpoints disponibles

### Auth — `/api/auth`
> Rate limit: 20 req / 15 min

```
POST /login      → JWT access token (15min) + refresh cookie (7d)
POST /refresh    → renueva access token
POST /logout     → revoca refresh token
GET  /me         → usuario autenticado
```

### Servidores Proxmox — `/api/servers`

```
GET    /summary        → total_servers, total_vms, costo_mensual, total_ips
GET    /               → lista completa con filtro activo
GET    /:id            → detalle + VMs anidadas
POST   /               → crear (rol: admin/editor)
PUT    /:id            → editar (rol: admin/editor)
DELETE /:id            → soft delete (rol: admin/editor)
DELETE /:id/hard       → hard delete (rol: admin)
```

### VMs — `/api/servers/:serverId/vms` + `/api/vms`

```
GET    /api/vms              → todas las VMs con JOIN a servidor
GET    /:serverId/vms        → VMs de un servidor específico
POST   /:serverId/vms        → crear VM
GET    /api/vms/:id          → detalle
PUT    /api/vms/:id          → editar
DELETE /api/vms/:id          → soft delete
```

### Bóveda — `/api/credentials`

```
GET    /           → lista (sin exponer password_enc)
GET    /:id        → detalle seguro
POST   /:id/reveal → devuelve contraseña descifrada (requiere JWT válido)
POST   /           → crear (cifra AES-256-GCM automáticamente)
PUT    /:id        → editar
DELETE /:id        → eliminar permanente (rol: admin)
```

---

## Seguridad implementada (verificada)

| Mecanismo | Detalle |
|---|---|
| JWT | Access token 15min · Refresh token 7d en cookie HttpOnly |
| Roles | `admin` / `editor` / `viewer` — guards por endpoint |
| AES-256-GCM | Contraseñas en bóveda cifradas, `password_enc` nunca se expone en responses |
| Helmet | 7 cabeceras de seguridad HTTP (CSP, HSTS, etc.) |
| CORS | Orígenes permitidos configurables por env |
| Rate limiting | `/api/auth` → 20 req/15min · `/api/*` → 100 req/15min |
| Validación | Zod en todos los controllers — rechaza inputs inválidos con 400 |
| Errores | Stack trace solo en `NODE_ENV=development` |

---

## Base de datos (PostgreSQL — `server_manager`)

**5 tablas:** `users` · `proxmox_servers` · `virtual_machines` · `credentials` · `refresh_tokens`

- Índices en todas las FKs y columnas de búsqueda frecuente
- Trigger `updated_at` automático en todas las tablas
- UUID como clave primaria en todas las tablas
- Soft delete mediante campo `is_active`

---

## Estructura del proyecto

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # Pool de conexiones PostgreSQL (max 20)
│   │   └── env.ts               # Variables de entorno validadas
│   ├── controllers/             # Validación Zod + respuesta HTTP
│   ├── db/
│   │   ├── schema.sql           # DDL completo
│   │   ├── migrate.ts           # Runner de migraciones
│   │   └── seed.ts              # Datos iniciales (servidores y VMs Fibex)
│   ├── middlewares/
│   │   ├── auth.middleware.ts   # authenticate + authorize (RBAC)
│   │   └── error.middleware.ts  # errorHandler global
│   ├── routes/                  # Registro de rutas + guards de rol
│   ├── services/                # Lógica de negocio y acceso a DB
│   ├── types/                   # Interfaces TypeScript compartidas
│   ├── utils/
│   │   ├── crypto.ts            # encrypt/decrypt AES-256-GCM
│   │   └── response.ts          # Helper de respuestas estándar
│   └── index.ts                 # Entry point
├── package.json
└── tsconfig.json
```

## Formato de respuesta

Todas las respuestas siguen el mismo envelope:

```json
{
  "success": true,
  "data": { },
  "message": "Operación exitosa",
  "meta": { "total": 10, "page": 1 }
}
```
