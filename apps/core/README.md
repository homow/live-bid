# Core Microservice

The Core microservice handles application features outside the authentication domain. It communicates with the Gateway through Redis and currently contains the Wallets, WordPress,
and Notification modules.

> For the overall backend architecture, see [apps/README.md](../README.md).
>
> For backend setup and environment configuration, see [README.SERVER.md](../../README.SERVER.md).
>
> For the authentication service, see [apps/auth/README.md](../auth/README.md).

---

## Overview

<!-- @formatter:off -->
```mermaid
flowchart TB
    Gateway["Gateway<br/>GraphQL API"] -->|"Redis"| Core["Core Microservice"]

    Core --> Wallets["WalletsModule"]
    Core --> Wordpress["WordpressModule"]
    Core --> Notification["NotificationModule"]

    Core --> Config["ConfigModule"]
    Core --> Logger["LoggerModule"]
    Core --> Cache["CacheModule"]
    Core --> Drizzle["DrizzleModule"]
    Core --> Mail["MailModule"]

    Wallets --> DB[("PostgreSQL")]
    Wordpress --> WP["WordPress API"]
    Notification --> Mail
    Drizzle --> DB
    Cache --> Redis[("Redis")]
```
<!-- @formatter:on -->

## Structure

```text
apps/core/src/
├── main.ts
├── app.module.ts
│
├── modules/
│   ├── notification/
│   │   ├── notification.controller.ts
│   │   ├── notification.module.ts
│   │   └── services/
│   │       └── notification.service.ts
│   │
│   ├── wallets/
│   │   ├── wallets.controller.ts
│   │   ├── wallets.module.ts
│   │   ├── wallets.repository.ts
│   │   └── services/
│   │       └── wallets.service.ts
│   │
│   └── wordpress/
│       ├── controllers/
│       ├── documents/
│       ├── services/
│       └── wordpress.module.ts
│
├── common/
│   └── modules/
│       └── config/
│
├── lib/
│   └── config/
│       └── env.ts
│
└── types/
    └── wordpress/
```

## Modules

| Module | Responsibility |
|---|---|
| `WalletsModule` | Wallet-related operations and persistence |
| `WordpressModule` | Integration with the WordPress API |
| `NotificationModule` | Notification-related operations |

Each module is registered in `AppModule`.

### Wallets

The Wallets module contains a controller, service, and repository. It is responsible for wallet operations and database access.

### WordPress

The WordPress module integrates with the WordPress API. Its implementation is organized around controllers, services, and GraphQL documents.

### Notification

The Notification module handles notification-related operations and is part of Core rather than a separate microservice.

## Bootstrap and Infrastructure

Core runs as a NestJS Redis microservice.

<!-- @formatter:off -->
```ts
await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
  transport: Transport.REDIS,
  options: {
    host: REDS_HOST,
    port: REDS_PORT,
    retryAttempts: 5,
    retryDelay: 1000,
    retryStrategy: () => 1000,
  },
});
```
<!-- @formatter:on -->

The bootstrap also registers `DbExceptionFilter` globally and uses `microserviceBootstraps` for startup logging.

### AppModule

The root module wires the shared infrastructure and Core domain modules.

| Module | Responsibility |
|---|---|
| `ConfigModule` | Loads Core environment configuration |
| `LoggerModule` | Application logging through Pino |
| `CacheModule` | Redis-backed caching |
| `DrizzleModule` | Database access through Drizzle ORM |
| `MailModule` | Email functionality |
| `WalletsModule` | Wallet operations |
| `WordpressModule` | WordPress integration |
| `NotificationModule` | Notification functionality |

## Database

Core uses the shared Drizzle schemas from:

```ts
import * as drizzleSchemas from "@live-bid/services/database/schema";
```

Schema definitions are maintained in:

```text
packages/services/src/database/schema/
```

Do not define shared database schemas inside `apps/core`.

The migration configuration is maintained at the repository root:

```ts
schema: "./packages/services/src/database/schema/index.ts",
  out
:
"./migrations",
```

To generate and apply migrations, use the repository scripts:

```bash
npm run db:sync
npm run db:migrate-dev
```

## Communication

The Gateway communicates with Core through a Redis `ClientProxy`.

Core exposes message handlers through its module controllers. When adding a new operation:

1. Define its message pattern in `packages/services`.
2. Add the corresponding handler in the relevant Core controller.
3. Implement business logic in the service.
4. Add database operations to the repository when needed.
5. Connect the operation to a Gateway resolver.

Keep message patterns and shared request/response types in the shared packages rather than defining them separately in Gateway and Core.

## Adding a New Module

Use the existing Core modules as the reference when introducing a new feature.

A typical module structure:

```text
modules/
└── example/
    ├── example.module.ts
    ├── example.controller.ts
    ├── example.repository.ts
    └── services/
        └── example.service.ts
```

Register the module in `apps/core/src/app.module.ts`.

For features that require shared contracts or database changes, also update the corresponding files in `packages/contracts` and `packages/services`.

## Conventions

- Keep business logic inside services.
- Keep database queries inside repositories.
- Define shared Drizzle schemas in `packages/services`.
- Define message patterns in the shared messages package.
- Keep request and response types in shared packages.
- Keep validation schemas in `packages/contracts`.
- Register new modules in `AppModule`.
- Use the global `DbExceptionFilter` for database exception handling.
- Follow the existing module structure instead of introducing a separate architecture.

## Known Configuration Issue

The Core bootstrap currently reads `REDS_HOST` and `REDS_PORT`, while the environment example uses `REDIS_HOST` and `REDIS_PORT`.

These names should be made consistent. Otherwise, the values provided through the documented environment variables will not be used by the bootstrap.

---

See the [main README](../../README.md), [backend setup guide](../../README.SERVER.md), and [applications overview](../README.md) for more information.
