# Gateway

The Gateway is the public HTTP entry point of Live Bid. It exposes the GraphQL API, handles request-level concerns, and delegates business operations to internal microservices
through Redis.

> For the overall backend architecture, see [apps/README.md](../README.md).
>
> For backend setup and environment configuration, see [README.SERVER.md](../../README.SERVER.md).
>
> For authentication internals, see [apps/auth/README.md](../auth/README.md).
>
> For Core modules, see [apps/core/README.md](../core/README.md).

---

## Overview

<!-- @formatter:off -->
```mermaid
flowchart TB
    Client["Web Client"] -->|"HTTP / GraphQL"| Gateway["Gateway"]

    subgraph GatewayInternals["Gateway"]
        GraphQL["Apollo GraphQL"]
        Guards["Guards"]
        Interceptors["Interceptors"]
        Resolvers["Resolvers"]
    end

    Gateway --> GraphQL
    GraphQL --> Guards
    Guards --> Resolvers
    Resolvers -->|"Redis ClientProxy"| Auth["Auth Microservice"]
    Resolvers -->|"Redis ClientProxy"| Core["Core Microservice"]

    Auth --> AuthDB[("PostgreSQL")]
    Core --> CoreDB[("PostgreSQL")]
    Gateway --> Redis[("Redis")]
```
<!-- @formatter:on -->

### Responsibilities

- Exposes the public GraphQL API.
- Applies authentication, authorization, and request throttling.
- Validates GraphQL inputs using Zod.
- Handles request metadata and authentication cookies.
- Provides caching and cache invalidation through interceptors.
- Delegates business logic and persistence to Auth and Core.

Gateway does not own application database operations.

## Structure

```text
apps/gateway/src/
├── main.ts
├── app.module.ts
│
├── common/
│   ├── decorators/
│   ├── enums/
│   ├── filters/
│   ├── guards/
│   ├── inputs/
│   ├── interceptors/
│   ├── modules/
│   ├── outputs/
│   └── pipes/
│
├── graphql/
│   ├── graphql.module.ts
│   └── resolvers/
│       ├── auth/
│       ├── core/
│       ├── health/
│       ├── roles/
│       └── users/
│
├── lib/
│   ├── configs/
│   └── utils/
│
└── types/
```

## Resolvers

Resolvers expose the GraphQL operations and communicate with the relevant microservice.

| Resolver | Responsibility |
|---|---|
| `AuthResolver` | Registration, login, refresh, logout, and password operations |
| `UserResolver` | User profile and user-related operations |
| `RolesResolver` | Role management |
| `WordpressResolver` | WordPress content queries |
| `HealthResolver` | GraphQL health checks |

Resolvers should remain thin: validate input, delegate the operation, and shape the response. Business logic belongs in the target microservice.

## Microservice Communication

`graphql.module.ts` registers Redis clients for the internal services:

- `AUTH_SERVICE_NAME`
- `CORE_SERVICE_NAME`

Resolvers use the corresponding `ClientProxy` to send messages.

```ts
const result = await firstValueFrom(
  this.authClient.send(AUTH_PATTERNS.LOGIN, payload),
);
```

Use `send()` for request-response operations and `emit()` for event-based communication.

Keep message patterns and shared request/response types in `packages/services`, rather than defining duplicated contracts inside Gateway.

## Request Pipeline

The Gateway bootstrap configures the HTTP application with:

- Global API prefix and URI versioning.
- Cookie parsing.
- Pino logging.
- Helmet security headers.
- CORS configuration.
- Shutdown hooks and proxy settings.

GraphQL requests then pass through the applicable guards, pipes, interceptors, and resolver logic.

<!-- @formatter:off -->
```mermaid
flowchart TD
    Request["Incoming GraphQL Request"]
    Throttle["GraphQL Throttle Guard"]
    Access["Access Token Guard"]
    Role["Role Guard"]
    Validation["Zod Validation"]
    Resolver["GraphQL Resolver"]
    Service["Auth / Core via Redis"]
    Response["GraphQL Response"]

    Request --> Throttle
    Throttle --> Access
    Access --> Role
    Role --> Validation
    Validation --> Resolver
    Resolver --> Service
    Service --> Response
```
<!-- @formatter:on -->

The exact guards applied depend on the resolver and its decorators. Public operations can opt out of the relevant authentication or authorization guards.

## Guards

| Guard | Responsibility |
|---|---|
| `AccessTokenGuard` | Authenticates requests using the access-token strategy |
| `RefreshGuard` | Handles refresh-token request validation for protected refresh flows |
| `RoleGuard` | Enforces role metadata |
| `GraphqlThrottleGuard` | Applies GraphQL request throttling |

### Access and Role Guards

`AccessTokenGuard` uses the access-token Passport strategy.

`RoleGuard` checks the current user's role against the metadata defined by `@Role()`.

Use `@Public()` for operations that should bypass the applicable authentication or role checks. Use `@Role()` when an operation requires a specific role.

### Throttling

`GraphqlThrottleGuard` applies request rate limits. Its configuration is maintained in:

```text
apps/gateway/src/lib/configs/throttle.config.ts
```

The throttling configuration can differ between development and production environments.

## Decorators

Common decorators keep resolver implementations consistent.

| Decorator | Purpose |
|---|---|
| `@Public()` | Marks an operation as public |
| `@Role()` | Defines required role metadata |
| `@CurrentUser()` | Retrieves the authenticated user |
| `@NormalizeClientInfo()` | Extracts and normalizes client metadata |
| `@Cacheable()` | Enables response caching |
| `@CacheEvict()` | Invalidates matching cache entries |

Auth-specific composite decorators are defined alongside the Auth resolver. They combine the relevant public metadata and guards for individual authentication operations.

## Validation

GraphQL inputs are validated using Zod through `ZodPipe`.

```ts
@Args(
  "input",
  {type: () => LoginUserInput},
  new ZodPipe(LoginUserSchema),
)
input
:
LoginUserSchemaType
```

Keep validation schemas in `packages/contracts` when they are shared across applications.

## Caching

Gateway provides caching through two decorators and their corresponding interceptors.

### `@Cacheable()`

Caches resolver results using keys generated by the shared cache utilities.

### `@CacheEvict()`

Invalidates matching cache entries after successful operations.

Cache key generation and Redis access are handled through `packages/services`, so cache behavior can be shared across applications.

## GraphQL Configuration

GraphQL configuration is maintained in:

```text
apps/gateway/src/lib/configs/
├── apollo-driver.config.ts
├── throttle.config.ts
└── complexity-custom.ts
```

The configuration covers Apollo, request throttling, and query complexity.

The Gateway also uses a GraphQL exception filter to normalize errors returned by internal services and expose them through the GraphQL API.

## HTTP Endpoints

The Gateway also exposes HTTP endpoints outside the GraphQL API:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | Basic API response |
| `GET` | `/health` | HTTP health check |

These endpoints are useful for basic availability checks.

## Conventions

- Keep resolvers focused on API concerns; put business logic in microservices.
- Validate incoming data with Zod.
- Use shared message patterns from `packages/services`.
- Use shared contracts from `packages/contracts`.
- Use `@Public()` and `@Role()` explicitly to describe access requirements.
- Use `@Cacheable()` for cacheable queries and `@CacheEvict()` when mutations invalidate cached data.
- Use `ClientProxy.send()` for request-response operations and `ClientProxy.emit()` for events.
- Do not access PostgreSQL directly from Gateway.
- Keep shared utilities in `packages/services` instead of importing implementation details from another application.

---

See the [main README](../../README.md), [backend setup guide](../../README.SERVER.md), and [applications overview](../README.md) for more information.
