# Server Structure

A high-level map of the Live Bid backend monorepo. This document focuses on the server-side applications, shared backend packages, infrastructure, and database migrations. It is an
architectural map, not an exhaustive file listing.

> For installation, environment configuration, and running the backend, see [README.SERVER.md](./README.SERVER.md).
> For service responsibilities and communication, see [apps/README.md](./apps/README.md) and the individual service READMEs.

---

## Backend Overview

<!-- @formatter:off -->
```mermaid
flowchart TB
  ROOT(["LIVE BID · BACKEND"])

  ROOT --> APPS["Applications"]
  ROOT --> PACKAGES["Shared Packages"]
  ROOT --> INFRA["Infrastructure"]
  ROOT --> MIGRATIONS["Database Migrations"]
  ROOT --> CONFIG["Root Configuration"]

  subgraph APPLICATIONS["Backend Applications"]
    direction LR
    GW["Gateway<br/>GraphQL API"]
    AUTH["Auth<br/>Authentication · Users · Roles"]
    CORE["Core<br/>Wallets · Notifications · WordPress"]

    GW -->|"Redis Transport"| AUTH
    GW -->|"Redis Transport"| CORE
  end

  APPS --> APPLICATIONS

  subgraph SHARED["Shared Backend Packages"]
    direction LR
    CONTRACTS["Contracts<br/>Schemas · Enums · Messages"]
    SERVICES["Services<br/>Database · Drizzle · Shared Modules"]
  end

  PACKAGES --> SHARED

  AUTH -->|"Database Access"| DB[("PostgreSQL")]
  CORE -->|"Database Access"| DB

  INFRA --> COMPOSE["Docker Compose<br/>Development · Host · Test"]
  MIGRATIONS --> SQL["SQL Migrations<br/>Drizzle Metadata"]

  SERVICES -.->|"Database Layer"| DB

  classDef root fill:#312e81,stroke:#818cf8,color:#fff,stroke-width:2px
  classDef app fill:#172554,stroke:#60a5fa,color:#fff
  classDef shared fill:#164e63,stroke:#22d3ee,color:#fff
  classDef infra fill:#3f3f46,stroke:#a1a1aa,color:#fff
  classDef database fill:#422006,stroke:#f59e0b,color:#fff

  class ROOT root
  class GW,AUTH,CORE app
  class CONTRACTS,SERVICES shared
  class COMPOSE,SQL,CONFIG infra
  class DB database

  style APPLICATIONS fill:#0f172a,stroke:#475569,color:#e2e8f0
  style SHARED fill:#0f172a,stroke:#475569,color:#e2e8f0
```
<!-- @formatter:on -->

## Repository Layout

```text
live-bid/
├── apps/
│   ├── gateway/             # Public GraphQL API
│   ├── auth/                # Authentication and identity microservice
│   └── core/                # Core domain microservice
│
├── packages/
│   ├── contracts/           # Shared enums, schemas, and contracts
│   └── services/            # Backend-only shared infrastructure and utilities
│
├── infra/                   # Docker Compose configurations
│
├── migrations/              # Drizzle SQL migrations and metadata
│
└── Root configuration      # Workspace, NestJS, TypeScript, and Drizzle config
```

---

## `apps/`

The backend consists of three NestJS applications: one HTTP/GraphQL gateway and two microservices.

```text
apps/
├── gateway/
├── auth/
└── core/
```

### `apps/gateway/`

The Gateway is the backend's public HTTP entry point and exposes the GraphQL API. It contains request-level concerns such as authentication and authorization guards, validation,
caching, exception handling, and GraphQL configuration.

```text
gateway/
├── src/
│   ├── common/
│   │   ├── decorators/
│   │   ├── enums/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── inputs/
│   │   ├── interceptors/
│   │   ├── modules/
│   │   ├── outputs/
│   │   ├── pipes/
│   │   └── strategies/
│   │
│   ├── graphql/
│   │   ├── graphql.module.ts
│   │   └── resolvers/
│   │       ├── auth/
│   │       ├── core/
│   │       └── health/
│   │
│   ├── lib/
│   │   ├── configs/
│   │   └── utils/
│   │
│   ├── types/
│   ├── app.controller.ts
│   ├── app.module.ts
│   └── main.ts
│
├── Dockerfile
└── tsconfig.app.json
```

Key areas:

- `common/` — shared HTTP/GraphQL concerns, including decorators, guards, filters, interceptors, pipes, inputs, and outputs.
- `graphql/resolvers/` — GraphQL resolver domains.
- `graphql/graphql.module.ts` — GraphQL module and microservice client registration.
- `lib/configs/` — GraphQL driver, environment, complexity, and throttling configuration.
- `lib/utils/` — request/response and client-information utilities.
- `types/` — Gateway-specific GraphQL and response types.

### `apps/auth/`

The Auth application is a Redis-transport NestJS microservice. Its modules cover authentication, users, and roles.

```text
auth/
├── src/
│   ├── common/
│   │   ├── constants/
│   │   └── modules/
│   │       └── config/
│   │
│   ├── lib/
│   │   ├── config/
│   │   └── utils/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── services/
│   │   │   └── utils/
│   │   ├── roles/
│   │   │   └── services/
│   │   └── users/
│   │       └── services/
│   │
│   ├── types/
│   │   ├── auth/
│   │   └── users/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── Dockerfile
└── tsconfig.app.json
```

Key areas:

- `modules/auth/` — authentication message handlers, repository, services, and supporting utilities.
- `modules/users/` — user-related handlers, repository, and services.
- `modules/roles/` — role-related handlers and services.
- `common/constants/` — shared column selections and other Auth application constants.
- `common/modules/config/` — NestJS configuration module.
- `lib/` — environment-loading and utility code.
- `types/` — Auth application-specific types.

### `apps/core/`

The Core application is a Redis-transport NestJS microservice. Its current domain modules cover notifications, wallets, and WordPress integration.

```text
core/
├── src/
│   ├── common/
│   │   └── modules/
│   │       └── config/
│   │
│   ├── lib/
│   │   └── config/
│   │
│   ├── modules/
│   │   ├── notification/
│   │   ├── wallets/
│   │   │   └── services/
│   │   └── wordpress/
│   │       ├── document/
│   │       └── services/
│   │
│   ├── types/
│   │   └── wordpress/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── Dockerfile
└── tsconfig.app.json
```

Key areas:

- `modules/notification/` — notification controller and service.
- `modules/wallets/` — wallet controller, repository, and services.
- `modules/wordpress/` — WordPress controller, module, documents, and services.
- `types/wordpress/` — WordPress integration types.
- `common/modules/config/` — NestJS configuration module.

---

## `packages/`

Shared code is organized into two workspaces.

```text
packages/
├── contracts/
└── services/
```

### `packages/contracts/`

Contains shared contracts such as enums, Zod schemas, and message-related exports.

```text
contracts/
└── src/
    ├── enums/
    ├── messages/
    └── schemas/
        ├── auth/
        ├── common/
        └── core/
```

This package contains reusable validation schemas and enums for application contracts.

### `packages/services/`

Contains backend-only shared infrastructure, database definitions, message patterns, internal types, and utilities.

```text
services/
└── src/
    ├── bootstrap/
    ├── cache/
    ├── common/
    │   ├── filters/
    │   ├── object-types/
    │   └── schemas/
    ├── database/
    │   ├── schema/
    │   └── seed/
    ├── enums/
    ├── events/
    ├── lib/
    │   ├── auth/
    │   ├── configs/
    │   └── utils/
    ├── messages/
    │   ├── auth/
    │   └── core/
    ├── modules/
    │   ├── drizzle/
    │   └── mail/
    ├── names/
    └── types/
        ├── auth/
        ├── database/
        ├── gateway/
        ├── services-request/
        ├── services-response/
        └── wordpress/
```

Key areas:

- `bootstrap/` — shared NestJS bootstrap configuration.
- `cache/` — Redis cache module, service, and cache-key utilities.
- `common/` — shared filters, object types, and environment schemas.
- `database/` — Drizzle schema definitions, seed utilities, and database helpers.
- `events/` — application event definitions.
- `lib/` — shared authentication helpers, logger configuration, exceptions, cryptographic utilities, and other helpers.
- `messages/` — inter-service message patterns.
- `modules/` — reusable backend modules, including Drizzle and mail.
- `names/` — service and token names.
- `types/` — internal request/response and domain types.

---

## Application Boundaries and Communication

The applications communicate through the Gateway and Redis-based microservice transport. Shared backend code is imported through workspace packages rather than directly from
another application's `src/` directory.

```mermaid
graph LR
    CLIENT["HTTP / GraphQL client"]
    GW["apps/gateway"]
    REDIS["Redis transport"]
    AUTH["apps/auth"]
    CORE["apps/core"]
    CONTRACTS["packages/contracts"]
    SERVICES["packages/services"]
    DB["PostgreSQL"]
    CLIENT --> GW
    GW <--> REDIS
    REDIS <--> AUTH
    REDIS <--> CORE
    GW --> CONTRACTS
    AUTH --> CONTRACTS
    CORE --> CONTRACTS
    GW --> SERVICES
    AUTH --> SERVICES
    CORE --> SERVICES
    AUTH --> DB
    CORE --> DB
```

Boundary guidelines:

- `packages/contracts/` contains reusable application contracts, including schemas and enums.
- `packages/services/` contains backend-only shared infrastructure and internal types.
- Backend applications should not import implementation files directly from another application's `src/` directory. Shared functionality belongs in the appropriate workspace
  package.

---

## Database and Migrations

Database schema definitions live in:

```text
packages/services/src/database/schema/
```

The migration history is maintained in the root `migrations/` directory:

```text
migrations/
├── *.sql
└── meta/
    ├── *_snapshot.json
    └── _journal.json
```

Drizzle migration files and metadata should be managed through the project's database scripts and Drizzle configuration. Keep schema definitions and generated migration history in
sync.

---

## Infrastructure

Docker Compose configurations are stored in `infra/`:

```text
infra/
├── docker-compose.yaml
├── docker-compose.host.yaml
├── docker-compose.dev.yaml
└── docker-compose.test.yaml
```

These files define the Docker-based infrastructure and application environments used by the project. See [README.SERVER.md](./README.SERVER.md) for the commands and environment
setup for each supported development mode.

---

## Where to Make Changes

| Change                                 | Location                                                 |
|----------------------------------------|----------------------------------------------------------|
| Add or update a GraphQL resolver       | `apps/gateway/src/graphql/resolvers/`                    |
| Add a backend domain module            | `apps/auth/src/modules/` or `apps/core/src/modules/`     |
| Add a shared enum or validation schema | `packages/contracts/src/`                                |
| Add or update a database table schema  | `packages/services/src/database/schema/`                 |
| Add a migration                        | Root `migrations/`, using the project's Drizzle workflow |
| Add an inter-service message pattern   | `packages/services/src/messages/`                        |
| Add a shared backend module or utility | `packages/services/src/`                                 |
| Change Docker Compose configuration    | `infra/`                                                 |

---

## See Also

- [README.SERVER.md](./README.SERVER.md) — backend setup, environment, database, and API workflow.
- [apps/README.md](./apps/README.md) — backend application responsibilities and communication.
- [apps/gateway/README.md](./apps/gateway/README.md) — Gateway internals.
- [apps/auth/README.md](./apps/auth/README.md) — authentication service internals.
- [apps/core/README.md](./apps/core/README.md) — Core service internals.
- [CONTRIBUTING.md](./CONTRIBUTING.md) — contribution workflow and conventions.
