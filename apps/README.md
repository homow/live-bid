# 📦 Backend Applications

Backend services overview for the Live Bid monorepo. This folder contains three NestJS applications forming a single system: one public GraphQL gateway and two internal
microservices communicating over Redis.

> 📖 For full backend setup, environment, and database details, see [`../README.SERVER.md`](../README.SERVER.md).
> 📖 For project overview and client information, see the [main README](../README.md).

---

## 🧭 Architecture Overview

<!-- @formatter:off -->
```mermaid
flowchart TB
    subgraph CLIENT["Client Layer"]
        WEB["clients/web<br/>Next.js · Apollo GraphQL"]
    end

    subgraph APPS["NestJS Applications"]
        GW["Gateway<br/>HTTP · GraphQL · WebSocket"]
        AUTH["Auth<br/>Authentication · Users · Roles"]
        CORE["Core<br/>Wallets · Notifications · WordPress"]
    end

    subgraph PACKAGES["Shared Packages"]
        CONTRACTS["@live-bid/contracts<br/>Schemas · Enums · Messages"]
        SERVICES["@live-bid/services<br/>Database · Cache · Bootstrap · Types"]
    end

    subgraph INFRA["Infrastructure"]
        REDIS[("Redis<br/>Microservice Transport · Cache")]
        POSTGRES[("PostgreSQL<br/>Drizzle ORM")]
        WP["WordPress<br/>External GraphQL API"]
        MAIL["Mail Transport"]
    end

    WEB -->|"GraphQL"| GW

    GW -->|"Redis Client"| REDIS
    REDIS <-->|"Redis Transport"| AUTH
    REDIS <-->|"Redis Transport"| CORE

    AUTH --> POSTGRES
    AUTH --> REDIS

    CORE --> POSTGRES
    CORE --> REDIS
    CORE --> WP
    CORE --> MAIL

    GW -.-> CONTRACTS
    GW -.-> SERVICES
    AUTH -.-> CONTRACTS
    AUTH -.-> SERVICES
    CORE -.-> CONTRACTS
    CORE -.-> SERVICES
```
<!-- @formatter:on -->

---

## 🧩 Applications

| Application | Type | Entry Point | Responsibility |
|---|---|---|---|
| **Gateway** | HTTP · GraphQL | `gateway/src/main.ts` | Public API, GraphQL resolvers, guards, caching, throttling |
| **Auth** | Redis microservice | `auth/src/main.ts` | Authentication, user operations, roles, token management |
| **Core** | Redis microservice | `core/src/main.ts` | Wallets, notifications, WordPress integration |

### Gateway

The public entry point of the backend.

- Runs an HTTP server using NestJS Express.
- Exposes the GraphQL API.
- Registers Redis clients for Auth and Core.
- Handles API-level concerns such as authentication, authorization, caching, and request throttling.
- Configures HTTP security using Helmet, CORS, and cookie parsing.

**GraphQL resolvers:**

| Resolver | Responsibility |
|---|---|
| `AuthResolver` | Registration, login, and authentication operations |
| `UserResolver` | User queries and profile operations |
| `RolesResolver` | Role-related operations |
| `HealthResolver` | Health checks |
| `WordpressResolver` | WordPress content queries |

### Auth

An internal Redis-based microservice responsible for authentication and user-related operations.

- Does not expose an HTTP server or GraphQL API.
- Handles incoming requests through NestJS message patterns.
- Manages user and refresh-token persistence.
- Provides user caching through Redis.

**Modules:**

| Module | Responsibility |
|---|---|
| `auth` | Registration, login, refresh-token rotation, logout |
| `users` | User repository, user services, and user caching |
| `roles` | Role-related operations |

### Core

An internal Redis-based microservice responsible for application domains outside authentication.

- Does not expose an HTTP server.
- Receives requests through Redis transport.
- Uses Drizzle for database access.
- Imports shared cache and mail modules.
- Integrates with the external WordPress API.

**Modules:**

| Module | Responsibility |
|---|---|
| `wallets` | Wallet operations and persistence |
| `notification` | Notification handling |
| `wordpress` | WordPress API integration and content operations |

---

## 🔗 Communication

Gateway communicates with Auth and Core through NestJS `ClientProxy` clients using Redis transport.

The clients are registered in:

`apps/gateway/src/graphql/graphql.module.ts`

Their service identifiers are imported from:

`@live-bid/services/names`

```ts
ClientsModule.registerAsync([
  {
    name: AUTH_SERVICE_NAME,
    // Redis transport configuration
  },
  {
    name: CORE_SERVICE_NAME,
    // Redis transport configuration
  },
])
```

For request-response communication, use `send()`:

```ts
authClient.send(AUTH_PATTERNS.LOGIN, {
  userData,
  clientInfo,
});
```

For event-based communication, use `emit()`:

```ts
authClient.emit(AUTH_PATTERNS.LOGOUT, {
  rawRefreshTokenId,
});
```

Message patterns and service identifiers are maintained in `packages/services`.

| File | Purpose |
|---|---|
| `packages/services/src/messages/` | Microservice message patterns |
| `packages/services/src/names/service.names.ts` | Service identifiers |
| `packages/services/src/names/token.names.ts` | Authentication cookie and token names |

> ⚠️ Never hardcode message patterns or service identifiers. Import them from `@live-bid/services`.

---

## 🧱 Shared Packages

Backend applications use two workspace packages for shared functionality.

| Package | Responsibility |
|---|---|
| `@live-bid/contracts` | Zod schemas, enums, and shared message definitions |
| `@live-bid/services` | Database schemas, Drizzle, cache, bootstrap utilities, shared modules, messages, names, and types |

### Path Aliases

The root TypeScript configuration provides aliases for applications and packages.

```ts
import {AUTH_PATTERNS} from "@live-bid/services/messages";
import {UserRoleEnum} from "@live-bid/contracts/enums";
import {AccessGuard} from "@app/gateway/common";
import {TokenUtil} from "@app/auth/lib";
```

| Alias | Maps to |
|---|---|
| `@app/gateway/*` | `apps/gateway/src/*` |
| `@app/auth/*` | `apps/auth/src/*` |
| `@app/core/*` | `apps/core/src/*` |
| `@live-bid/contracts` | `packages/contracts/src` |
| `@live-bid/services` | `packages/services/src` |

> ⚠️ Avoid direct imports from another application's `src` directory. Shared functionality should be exposed through workspace packages.

---

## 📁 Folder Structure

```text
apps/
├── gateway/
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── common/
│       │   ├── decorators/
│       │   ├── enums/
│       │   ├── filters/
│       │   ├── guards/
│       │   ├── inputs/
│       │   ├── interceptors/
│       │   ├── outputs/
│       │   ├── pipes/
│       │   └── strategies/
│       ├── graphql/
│       │   ├── graphql.module.ts
│       │   └── resolvers/
│       │       ├── auth/
│       │       ├── core/
│       │       └── health/
│       ├── lib/
│       └── types/
│
├── auth/
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── common/
│       ├── lib/
│       │   ├── config/
│       │   └── utils/
│       ├── modules/
│       │   ├── auth/
│       │   ├── roles/
│       │   └── users/
│       └── types/
│
└── core/
    └── src/
        ├── main.ts
        ├── app.module.ts
        ├── common/
        ├── lib/
        ├── modules/
        │   ├── notification/
        │   ├── wallets/
        │   └── wordpress/
        └── types/
```

Each application has its own `tsconfig.app.json` referenced by `nest-cli.json`, following NestJS monorepo mode.

---

## 🧭 NestJS Monorepo Configuration

`nest-cli.json` declares the three NestJS applications:

```json
{
  "monorepo": true,
  "projects": {
    "gateway": {
      "root": "apps/gateway",
      "sourceRoot": "apps/gateway/src"
    },
    "auth": {
      "root": "apps/auth",
      "sourceRoot": "apps/auth/src"
    },
    "core": {
      "root": "apps/core",
      "sourceRoot": "apps/core/src"
    }
  }
}
```

Build and run individual applications:

```bash
nest build gateway
nest start gateway --watch
```

Or use the corresponding workspace scripts:

```bash
npm run build:gateway
npm run dev:gateway
```

---

## 📖 Per-Application Documentation

| Application | Documentation |
|---|---|
| **Gateway** | [`apps/gateway/README.md`](./gateway/README.md) |
| **Auth** | [`apps/auth/README.md`](./auth/README.md) |
| **Core** | [`apps/core/README.md`](./core/README.md) |

---

## 🗺️ Adding a New Application

When introducing a new NestJS application:

1. Create its directory under `apps/` with `src/main.ts` and `src/app.module.ts`.
2. Register it in `nest-cli.json`.
3. Add its TypeScript path alias in the root `tsconfig.json`.
4. Define its service identifier in `packages/services/src/names/`.
5. Define message patterns in `packages/services/src/messages/` if required.
6. Register its Redis client in the Gateway if the Gateway needs to communicate with it.
7. Add the required build and development scripts to the root `package.json`.
8. Update Docker Compose configurations and backend documentation.

---

## 🛡️ Conventions

- **No direct cross-application imports** — use shared workspace packages.
- **No direct database access from Gateway** — delegate data operations to backend microservices.
- **Redis transport for internal microservices** — Gateway communicates with Auth and Core through Redis clients.
- **Centralized message patterns** — import patterns from `@live-bid/services/messages`.
- **Centralized service identifiers** — import names from `@live-bid/services/names`.
- **Consistent bootstrap logging** — use the shared bootstrap utilities from `@live-bid/services/bootstrap`.
