# ServerManager — Frontend

Aplicación móvil y web para gestionar servidores Proxmox, máquinas virtuales y credenciales. Construida con Ionic + Angular, con soporte de autenticación biométrica mediante Capacitor.

## Stack tecnológico

| Tecnología | Versión |
|---|---|
| Angular | 20.0 |
| Ionic | 8.0 |
| Capacitor | 8.3 |
| TypeScript | 5.9 |
| RxJS | — |
| Biometric Auth | @aparajita/capacitor-biometric-auth 10.0 |

## Requisitos previos

- Node.js 18+
- npm 9+
- Angular CLI (`npm install -g @angular/cli`)
- Ionic CLI (`npm install -g @ionic/cli`)
- Para compilar móvil: Android Studio o Xcode

## Instalación

```bash
cd frontend
npm install
```

## Configuración

Edita `src/environments/environment.ts` con la URL de tu backend:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3500/api'
};
```

Para producción, edita `src/environments/environment.prod.ts`.

## Scripts

```bash
npm start              # Servidor de desarrollo (http://localhost:4200)
npm run build          # Build de producción
npm test               # Tests unitarios (Karma)

# Móvil con Capacitor
npx cap add android    # Añadir plataforma Android
npx cap add ios        # Añadir plataforma iOS
npx cap sync           # Sincronizar plugins y assets
npx cap open android   # Abrir en Android Studio
npx cap open ios       # Abrir en Xcode
```

## Estructura del proyecto

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   └── services/
│   │   │       ├── api.service.ts        # Cliente HTTP genérico
│   │   │       ├── auth.service.ts       # JWT + sesión de usuario
│   │   │       ├── server.service.ts     # CRUD de servidores y VMs
│   │   │       ├── vm.service.ts         # Operaciones sobre VMs
│   │   │       └── biometric.service.ts  # Autenticación biométrica
│   │   ├── home/                         # Página principal (lazy-loaded)
│   │   ├── models/
│   │   │   ├── proxmox-server.model.ts   # Servidor con getters (costoTotal, vmCount)
│   │   │   ├── virtual-machine.model.ts  # VM con getters (specs, hasLoad)
│   │   │   ├── user.model.ts             # Usuario con getters (isAdmin, canEdit)
│   │   │   └── credential.model.ts       # Credencial con icono por categoría
│   │   ├── app-routing.module.ts
│   │   ├── app.component.ts
│   │   └── app.module.ts
│   ├── environments/
│   │   ├── environment.ts
│   │   └── environment.prod.ts
│   ├── theme/
│   │   └── variables.scss               # Variables de color Ionic
│   └── index.html
├── capacitor.config.ts
├── ionic.config.json
├── angular.json
└── package.json
```

## Servicios principales

### ApiService
Wrapper genérico sobre `HttpClient`. Desenvuelve automáticamente el envelope `ApiResponse<T>` del backend y expone métodos tipados:

```typescript
get<T>(path): Observable<T>
post<T>(path, body): Observable<T>
put<T>(path, body): Observable<T>
delete<T>(path): Observable<T>
```

### AuthService
Gestión completa de sesión JWT:

- Almacena `accessToken`, `refreshToken` y datos de usuario en `localStorage`
- Expone `currentUser$` como `BehaviorSubject` para reactividad
- Claves de almacenamiento: `sm_access_token`, `sm_refresh_token`, `sm_user`

### BiometricService
Autenticación nativa (huella / face ID) vía Capacitor:

- Detecta automáticamente si la plataforma es nativa
- En web, aplica un fallback (PIN modal en construcción)
- Método principal: `authenticate(reason?): Promise<boolean>`

## Modelos y getters destacados

### ProxmoxServer
```typescript
get costoTotal(): number   // costo + (costo_ip × cantidad_ips)
get vmCount(): number      // total de VMs asociadas
get statusBadge(): string  // 'success' | 'warning' | 'danger'
```

### VirtualMachine
```typescript
get specs(): string     // "16 GB RAM | 100 GB | 4 vCPU"
get hasLoad(): boolean  // true si hay cuentas activas o dominios apuntados
```

### User
```typescript
get isAdmin(): boolean  // role === 'admin'
get canEdit(): boolean  // role === 'admin' || 'editor'
```

### Credential
```typescript
get categoryIcon(): string  // ionicon según categoría (key, server, terminal…)
// Categorías: general, servidor, ssh, panel, database, api
```

## Rutas

| Ruta | Módulo | Descripción |
|---|---|---|
| `/home` | HomePageModule | Página principal |
| `/` | — | Redirige a `/home` |

Estrategia de precarga: `PreloadAllModules`.

## Autenticación

El flujo de autenticación sigue estos pasos:

1. Login con email/password → backend devuelve `accessToken` (15 min) y `refreshToken` (7 días)
2. El `accessToken` se envía en el header `Authorization: Bearer <token>`
3. Al expirar, el cliente renueva automáticamente vía `/api/auth/refresh`
4. En dispositivos móviles, se puede requerir validación biométrica adicional

## Compilar para Android / iOS

```bash
# 1. Build de producción
npm run build

# 2. Sincronizar con Capacitor
npx cap sync

# 3. Abrir en el IDE nativo
npx cap open android   # o ios
```

El ID de la aplicación es `io.ionic.starter` (actualízalo en `capacitor.config.ts` antes de publicar).
