# ⚙️ Server --- Backend

Detailed documentation for the Live Bid backend: a **NestJS
microservices** system with a public GraphQL gateway, internal Auth and
Core services, Redis-based transport, PostgreSQL with Drizzle ORM, and
WordPress integration for blog content.

> 📖 For the project overview and client documentation, see the [main
> README](./README.md). 📖 Service-specific docs:
> [gateway](./apps/gateway/README.md) · [auth](./apps/auth/README.md) ·
> [core](./apps/core/README.md) · [apps overview](./apps/README.md)

------------------------------------------------------------------------

## 📑 Table of Contents

- [Architecture](#-architecture)
- [Services](#-services)
- [Project Structure](#-project-structure)
- [Shared Packages](#-shared-packages)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Environment Configuration](#-environment-configuration)
- [Getting Started](#-getting-started)
- [Database](#-database)
- [GraphQL API](#-graphql-api)
- [WordPress Integration](#-wordpress-integration)
- [Authentication Flow](#-authentication-flow)
- [Inter-Service Communication](#-inter-service-communication)
- [Development Guidelines](#-development-guidelines)
- [Available Scripts](#-available-scripts)
- [Backend Highlights](#-backend-highlights)
- [Backend Roadmap](#-backend-roadmap)

------------------------------------------------------------------------

## 🏗️ Architecture

The backend consists of three NestJS services:

- **Gateway** is the public entry point and exposes the GraphQL API to
  the web client.
- **Auth** handles registration, login, users, roles, and
  authentication tokens.
- **Core** contains domain-level functionality, including
  wallet-related features and the WordPress integration used to
  retrieve blog content.

Gateway communicates with Auth and Core through NestJS `ClientProxy`
over Redis Transport. Redis is also used for caching and Pub/Sub.
PostgreSQL stores application data and is accessed through Drizzle ORM.

WordPress is an external platform. Core communicates with it through its
REST API and WPGraphQL.

```{=html}
<!-- @formatter:off -->
```
``` mermaid
flowchart TB
    subgraph APP["Application Services"]
        direction LR
        Gateway["Gateway<br/>GraphQL API"]
        Auth["Auth<br/>Users · Roles · Tokens"]
        Core["Core<br/>Wallet · WordPress Integration"]
    end

    WordPress["WordPress<br/>REST API · WPGraphQL"]
    Redis[("Redis<br/>Transport · Cache · Pub/Sub")]
    DB[("PostgreSQL<br/>Drizzle ORM")]

    Gateway -->|ClientProxy| Auth
    Gateway -->|ClientProxy| Core
    Core -->|REST API / WPGraphQL| WordPress

    Gateway <-->|Redis Transport / PubSub| Redis
    Auth <-->|Redis Transport| Redis
    Core <-->|Redis Transport| Redis

    Gateway --> DB
    Auth --> DB
    Core --> DB

    classDef gateway fill:#1E3A5F,stroke:#60A5FA,color:#EFF6FF,stroke-width:2px;
    classDef service fill:#263449,stroke:#64748B,color:#E2E8F0,stroke-width:1.5px;
    classDef external fill:#3B2F24,stroke:#D6A76C,color:#FEF3C7,stroke-width:1.5px;
    classDef cache fill:#302B4A,stroke:#A78BFA,color:#EDE9FE,stroke-width:1.5px;
    classDef database fill:#203B35,stroke:#6EE7B7,color:#D1FAE5,stroke-width:1.5px;

    class Gateway gateway;
    class Auth,Core service;
    class WordPress external;
    class Redis cache;
    class DB database;

    linkStyle default stroke:#94A3B8,stroke-width:1.5px;
```

```{=html}
<!-- @formatter:on -->
```

- **Gateway** exposes the public GraphQL API and forwards internal
  requests to Auth and Core.
- **Auth** and **Core** run as internal microservices and receive
  messages through Redis Transport.
- **Redis** supports microservice transport, caching, and Pub/Sub used
  by the real-time infrastructure.
- **PostgreSQL** is the primary relational database, accessed through
  Drizzle ORM.
- **WordPress** is an external content platform accessed by Core
  through REST API and WPGraphQL.

> The diagram shows the logical service relationships. Verify database
> and Redis connections against each service's runtime configuration
> when changing deployment topology.

------------------------------------------------------------------------

## 🧩 Services

  -----------------------------------------------------------------------
Service Mode Responsibility
  ----------------------- ----------------------- -----------------------
**gateway**             HTTP + GraphQL Public API, resolvers,
guards, cache, rate
limiting, and WebSocket
infrastructure

**auth**                Redis microservice Registration, login,
users, roles, JWT, and
refresh-token
management

**core**                Redis microservice Domain functionality,
wallet features, and
WordPress integration
for blog content
  -----------------------------------------------------------------------

### Gateway

Gateway is the public entry point for backend requests. It:

- Exposes the GraphQL API to the client.
- Validates incoming data using the project's Zod validation pipeline.
- Forwards authentication-related requests to Auth.
- Forwards domain and blog-related requests to Core.
- Applies API-level guards, caching, and request throttling.
- Provides the GraphQL and WebSocket infrastructure.

### Auth

Auth is an internal microservice. It receives requests through Redis
Transport rather than exposing a public HTTP or GraphQL API.

Its responsibilities include:

- User registration and login.
- Credential validation.
- Access-token generation and verification.
- Refresh-token validation and rotation.
- User and role management.

### Core

Core contains backend domain functionality and is no longer just the
skeleton described in earlier documentation.

Its currently documented responsibilities include:

- Wallet-related functionality.
- WordPress integration for retrieving blog content.
- Handling internal requests from Gateway related to Core
  functionality and blog content.

Auction and per-auction chat features should not be considered
implemented merely because they appear in the future roadmap.

------------------------------------------------------------------------

## 📁 Project Structure

The following is a high-level view of the backend and shared packages:

``` text
apps/
├── gateway/                 # Public GraphQL API
│   └── src/
│       ├── common/          # Guards, pipes, interceptors, decorators, config
│       ├── graphql/         # GraphQL module and resolvers
│       └── ...
│
├── auth/                    # Authentication microservice
│   └── src/
│       ├── common/          # Shared modules and config
│       └── modules/         # Auth, users, and related modules
│
└── core/                    # Domain services
    └── src/
        ├── common/          # Shared modules and config
        └── modules/
            ├── wallet/      # Wallet functionality
            └── wordpress/   # WordPress integration

packages/
├── contracts/               # Shared client/server contracts
└── services/                # Backend-only shared modules and types

infra/
└── docker-compose.yaml      # Local infrastructure

migrations/                  # Database migrations
```

> This is a high-level overview, not an exhaustive listing of every
> source file. Refer to each service's own README and source tree for
> implementation details.

### 📚 Shared Packages

  -------------------------------------------------------------------------
Package Used By Purpose
  ------------------------- ----------------------- -----------------------
**@live-bid/contracts**   Client + Server Shared Zod schemas,
enums, and contracts

**@live-bid/services**    Backend services Drizzle database
schema, cache, message
patterns, and internal
types
  -------------------------------------------------------------------------

**Rule of thumb:**

- Shared validation schemas, enums, and contracts required by both the
  client and server belong in `packages/contracts`.
- Backend-only code, such as database schemas, internal messaging, and
  service types, belongs in `packages/services`.

------------------------------------------------------------------------

## 📚 Tech Stack

The exact dependency versions are defined in the relevant `package.json`
files. The following table lists the main technologies used by the
backend.

Area Technology
  --------------------- ----------------------------------------------------
Framework NestJS
API GraphQL, Apollo Server
Microservices NestJS Microservices, Redis Transport
Authentication JWT, Passport, bcrypt
Database PostgreSQL, Drizzle ORM
Cache and Messaging Redis, ioredis
Validation Zod, nestjs-zod
Real-time WebSocket, graphql-ws, graphql-redis-subscriptions
Logging nestjs-pino, Pino
Security Helmet, NestJS Throttler

------------------------------------------------------------------------

## ✅ Prerequisites

To run the backend locally, you need:

- Node.js compatible with the project's workspace configuration.
- npm with Workspaces support.
- Docker and Docker Compose.
- PostgreSQL.
- Redis.

The project's Docker Compose configuration can be used to start the
local PostgreSQL and Redis infrastructure.

------------------------------------------------------------------------

## ⚙️ Environment Configuration

Each backend service has its own Config module. Environment variables
are validated using the schema defined for that service and exposed
through its `ConfigService`.

The Config module follows this structure:

``` text
apps/
├── gateway/src/common/modules/config/
│   ├── config.module.ts
│   ├── config.service.ts
│   ├── env.schema.ts
│   └── index.ts
├── auth/src/common/modules/config/
│   ├── config.module.ts
│   ├── config.service.ts
│   ├── env.schema.ts
│   └── index.ts
└── core/src/common/modules/config/
    ├── config.module.ts
    ├── config.service.ts
    ├── env.schema.ts
    └── index.ts
```

  -----------------------------------------------------------------------
File Responsibility
  ----------------------------------- -----------------------------------
`config.module.ts`                  Registers and provides the
service's configuration module

`config.service.ts`                 Exposes typed access to
configuration values

`env.schema.ts`                     Defines and validates environment
variables

`index.ts`                          Exports the public Config module
API
  -----------------------------------------------------------------------

Each service loads its own environment file:

``` text
apps/gateway/.env
apps/auth/.env
apps/core/.env
```

Use the corresponding service's `ConfigService` to access configuration
in application code. Keep direct `process.env` access inside the
configuration layer.

### WordPress Environment Variables

The WordPress integration is configured in Core:

  -----------------------------------------------------------------------
Variable Purpose
  ----------------------------------- -----------------------------------
`WORDPRESS_HTTP_URL`                Base WordPress URL used for REST
API requests

`WORDPRESS_GRAPHQL_URL`             WPGraphQL endpoint URL

`WORDPRESS_API_SECRET`              Secret used for authenticated
integration, according to the
project's configuration
  -----------------------------------------------------------------------

Keep actual credentials and secrets in local environment files or the
deployment platform's secret manager. Never commit real secrets to Git.

------------------------------------------------------------------------

## 🚀 Getting Started

### 1. Install dependencies

Run from the repository root:

``` bash
npm install
```

### 2. Prepare environment files

Copy the example environment files where available:

``` bash
cp .env.example .env
cp apps/gateway/.env.example apps/gateway/.env
cp apps/auth/.env.example apps/auth/.env
cp apps/core/.env.example apps/core/.env
```

Fill in the values for your local environment. Check PostgreSQL, Redis,
and, if you use the blog integration, WordPress settings.

### 3. Start infrastructure

``` bash
docker compose -f infra/docker-compose.yaml up -d
```

This starts the infrastructure services defined in the Compose file,
including PostgreSQL and Redis.

### 4. Run database migrations

``` bash
npm run db:migrate-dev
```

### 5. Start the project

To run the backend services and their required packages:

``` bash
npm run dev:microservices
```

To start the full development environment, including the web client,
use:

``` bash
npm run dev
```

> The root `package.json` is the source of truth for available scripts
> and their exact behavior.

------------------------------------------------------------------------

## 🗄️ Database

Database schemas are defined using Drizzle ORM and are maintained in the
shared backend package:

``` text
packages/services/src/database/schema/
```

Generated migrations are stored in:

``` text
migrations/
```

### Common Commands

``` bash
# Generate a migration from schema changes
npm run db:generate

# Apply pending migrations in development
npm run db:migrate-dev

# Push the schema directly (development only; no migration file)
npm run db:push

# Open Drizzle Studio
npm run db:studio
```

If the combined synchronization script is defined in the root
`package.json`, it can also be used:

``` bash
npm run db:sync
```

> Do not use `db:push` as a replacement for a controlled migration
> workflow in production.

------------------------------------------------------------------------

## 🔌 GraphQL API

Gateway exposes the public backend API through GraphQL.

### Endpoint

The documented default endpoint is:

``` text
http://localhost:3001/api/v1/graphql
```

The final path depends on the configured `BASE_URL` and `API_VERSION`.

### WebSocket

The Gateway includes GraphQL WebSocket infrastructure for subscriptions.
The actual connection URL should match the GraphQL and WebSocket
configuration in the running Gateway.

### Currently Exposed Functionality

The current Gateway resolvers cover these areas:

- Authentication and user operations.
- Health checks.
- Retrieving blog posts from WordPress.
- Retrieving a single blog post.
- Retrieving blog categories.
- Retrieving blog tags.

For exact Query, Mutation, and Type names, refer to the generated
GraphQL schema in the project. Do not infer operation names from this
overview.

------------------------------------------------------------------------

## 📰 WordPress Integration

The Live Bid blog is managed through WordPress, and its content is
displayed in the platform.

The integration module is located at:

``` text
apps/core/src/modules/wordpress/
```

Core communicates with WordPress through:

- **WordPress REST API**
- **WPGraphQL**

### Request Flow

``` text
Web Client
    ↓
Gateway GraphQL Resolver
    ↓
Core Microservice
    ↓
WordPress API
    ↓
Core
    ↓
Gateway
    ↓
Web Client
```

### Operations Exposed Through Gateway

The currently exposed operations include:

- Retrieve a list of posts.
- Retrieve a single post.
- Retrieve categories.
- Retrieve tags.

The integration is configured using Core's `ConfigService` and these
environment variables:

- `WORDPRESS_HTTP_URL`
- `WORDPRESS_GRAPHQL_URL`
- `WORDPRESS_API_SECRET`

WordPress is an independent external service, not part of the NestJS
microservice codebase.

------------------------------------------------------------------------

## 🔐 Authentication Flow

Authentication requests enter through Gateway and are handled by Auth.

### Login Flow

``` text
Client
  │
  │ GraphQL Mutation
  ▼
Gateway AuthResolver
  │
  │ Validate input
  ▼
Auth Microservice
  │
  │ Verify credentials and manage tokens
  ▼
PostgreSQL
  │
  ▼
Auth Response
  │
  ▼
Gateway
  │
  │ Set authentication cookies
  ▼
Client
```

### Token Management

The backend uses Access Tokens and Refresh Tokens. Details such as token
lifetime, cookie attributes, and refresh-token rotation should be
checked against the current Auth implementation and its environment
configuration.

The current design uses HTTP-only cookies so that authentication tokens
are not directly accessible to client-side JavaScript.

### Guards

Gateway uses guards to control access to protected requests. These
include:

- Request throttling.
- Access-token validation.
- Role-based authorization.

Endpoints that do not require authentication are marked using the
project's `Public` mechanism.

------------------------------------------------------------------------

## 🔌 Inter-Service Communication

Internal microservice communication uses NestJS `ClientProxy` with Redis
Transport.

Shared message patterns are defined under:

``` text
packages/services/src/messages/
```

An example from the current Auth contract:

``` typescript
export const AUTH_PATTERNS = {
  REGISTER: "auth.register",
  LOGIN: "auth.login",
  VALIDATE_REFRESH_TOKEN: "auth.vaildate_refresh_token",
  REFRESH: "auth.refresh",
  LOGOUT: "auth.logout",
} as const;
```

> **Note:** `auth.vaildate_refresh_token` contains a spelling mistake in
> the current contract. Do not change it on only one side; update both
> the shared message definition and every consumer/handler together.

### Service Names

Service-name constants are maintained under:

``` text
packages/services/src/names/
```

### Communication Patterns

Method Use Case
  ------------------------------ -------------------------------------
`client.send(pattern, data)`   Request/response communication
`client.emit(pattern, data)`   Fire-and-forget event communication

### Redis

Redis is used by the backend for:

- Message transport between microservices.
- Caching.
- Pub/Sub required by the GraphQL subscription infrastructure.

Redis connection settings are managed through each service's Config
module. Ensure that services which communicate with one another use
compatible Redis host and port settings.

------------------------------------------------------------------------

## 📖 Development Guidelines

Use the following locations as a guide when adding or extending backend
functionality. Check the target service's existing module structure
before creating new files.

### Common Locations

Concern Typical Location
  ------------------------ ------------------------------------------------------
Zod schemas              `packages/contracts/src/schemas/`
Shared enums             `packages/contracts/src/enums/`
Database schemas         `packages/services/src/database/schema/`
Message patterns         `packages/services/src/messages/`
Request/response types   `packages/services/src/types/`
GraphQL resolvers        `apps/gateway/src/graphql/resolvers/`
Service logic The relevant module under `apps/auth` or `apps/core`

### Suggested Feature Workflow

1. **Contract:** Define shared Zod schemas and enums in
   `packages/contracts`.
2. **Database:** Add or update the Drizzle schema if persistence is
   required.
3. **Migration:** Generate and apply the database migration.
4. **Message Pattern:** Define the internal message contract if Gateway
   needs to communicate with a microservice.
5. **Types:** Add request and response types where needed.
6. **Service:** Implement the business logic in the responsible
   microservice.
7. **Gateway Resolver:** Expose the functionality through GraphQL when
   it is part of the public API.
8. **Client:** Consume the API from the web client.

### GraphQL Inputs and Zod Schemas

GraphQL input classes define the shape of API inputs, while Zod schemas
perform runtime validation. Keep them aligned with the shared contracts,
but do not treat them as interchangeable.

------------------------------------------------------------------------

## 🧰 Available Scripts

The root `package.json` defines the available scripts. The commands
below are the project's commonly used development, build, and database
commands; check the package file for the exact current list.

### Development

``` bash
npm run dev
npm run dev:all
npm run dev:microservices
npm run dev:gateway-auth
npm run dev:gateway-core
npm run dev:gateway
npm run dev:auth
npm run dev:core
npm run dev:web
npm run dev:packages
```

### Build

``` bash
npm run build:all
npm run build:packages
npm run build:contracts
npm run build:services
npm run build:gateway
npm run build:auth
npm run build:core
npm run build:web
```

### Database

``` bash
npm run db:generate
npm run db:migrate-dev
npm run db:push
npm run db:sync
npm run db:studio
```

------------------------------------------------------------------------

## ✨ Backend Highlights

- **Microservices Architecture:** Clear separation of responsibilities
  between Gateway, Auth, and Core.
- **GraphQL API:** Public API exposed through Gateway.
- **Shared Contracts:** Zod schemas and enums shared between client
  and server.
- **Redis Transport:** Internal communication between microservices.
- **Caching:** Cache infrastructure for data used by the API and
  services.
- **Authentication:** Access-token and refresh-token management.
- **Rate Limiting:** Request throttling at the Gateway layer.
- **Structured Logging:** Structured application logs using Pino
  tooling.
- **Type-safe Database:** PostgreSQL schema and queries managed
  through Drizzle ORM.
- **WordPress Integration:** Blog content retrieved through REST API
  and WPGraphQL.
- **GraphQL Subscriptions Infrastructure:** Foundation for real-time
  features.

------------------------------------------------------------------------

## 🗺️ Backend Roadmap

The roadmap distinguishes documented existing functionality from planned
work. Update these checklists as implementation status changes.

### Implemented

-   [x] Auth microservice and core registration, login, refresh, and
    logout flows.
-   [x] GraphQL Gateway.
-   [x] Redis-based inter-service transport.
-   [x] Cache module.
-   [x] Drizzle database schema and migrations.
-   [x] Independent Config modules for Gateway, Auth, and Core.
-   [x] Core integration with WordPress.
-   [x] Gateway operations for retrieving blog posts, categories, and
    tags.

### Planned

-   [ ] Complete auction lifecycle: create auctions, list auctions, and
    place bids.
-   [ ] Real-time auction and bid updates.
-   [ ] Complete wallet and transaction functionality where
    implementation remains outstanding.
-   [ ] Per-auction chat over WebSocket.
-   [ ] Admin and moderation capabilities.

---

## Quick Start for Frontend Developers

This section explains how to run the Live Bid backend environment for frontend development without requiring you to work directly with the NestJS services.

There are two ways to start the environment:

- **Docker-only:** Run the entire application stack using Docker Compose. No local Node.js installation is required.
- **Local Node.js:** Run infrastructure services with Docker and run the backend and frontend directly on your machine.

### 1. Environment Setup

Before starting, copy the example environment files and configure their values.

Do not commit your `.env` files or share real credentials.

#### Docker-only Setup

From the project root, run:

```bash
cp .env.example .env

cp infra/.env.example infra/.env
cp infra/.env.gateway.example infra/.env.gateway
cp infra/.env.auth.example infra/.env.auth
cp infra/.env.core.example infra/.env.core
cp infra/.env.web.example infra/.env.web
cp infra/.env.wordpress-db.example infra/.env.wordpress-db
cp infra/.env.wordpress.example infra/.env.wordpress
```

Configure the environment variables according to your local setup.

Make sure the root `.env` and `infra/.env` contain consistent PostgreSQL credentials because Docker Compose uses the root environment for variable interpolation while the
PostgreSQL container reads its configuration from `infra/.env`.

#### Local Node.js Setup

If you want to run the backend and frontend directly on your machine, copy these files:

```bash
cp .env.example .env

cp apps/gateway/.env.example apps/gateway/.env
cp apps/auth/.env.example apps/auth/.env
cp apps/core/.env.example apps/core/.env
cp clients/web/.env.example clients/web/.env

cp infra/.env.wordpress-db.example infra/.env.wordpress-db
cp infra/.env.wordpress.example infra/.env.wordpress
```

Configure the database connection and service URLs for local development.

The host-based Compose configuration uses predefined PostgreSQL credentials:

```text
Database: live_bid
Username: user
Password: password
Host: localhost
Port: 5432
```

Make sure the database settings in your local backend environment match these credentials.

### 2. Option A — Docker-only (No Local Node.js)

If Node.js is not installed on your machine, you can start the complete application stack using Docker Compose:

```bash
docker compose -f infra/docker-compose.yaml up -d
```

This starts the following services:

- PostgreSQL
- Redis
- Gateway
- Auth
- Core
- Web
- WordPress
- WordPress Database

Docker builds and runs the application services for you.

### 3. Option B — Local Node.js

If Node.js is installed on your machine, you can run the backend and frontend locally while keeping infrastructure services inside Docker.

#### Step 1: Start Infrastructure Services

Run:

```bash
docker compose -f infra/docker-compose.host.yaml up -d
```

This configuration starts:

- PostgreSQL
- Redis
- WordPress
- WordPress Database

The NestJS backend and Next.js frontend are not started by this Compose configuration.

#### Step 2: Install Dependencies

From the project root:

```bash
npm install
```

#### Step 3: Run Database Migrations

```bash
npm run db:migrate-dev
```

#### Step 4: Build the Backend

```bash
npm run build:backend
```

This builds the shared packages and all backend services.

#### Step 5: Start the Backend

```bash
npm run start:backend
```

This starts the Gateway, Auth, and Core services.

Keep this terminal running.

#### Step 6: Start the Frontend

Open another terminal in the project root and run:

```bash
npm install --workspace=clients/web 
npm run dev:web
```

The Next.js development server will start.

### 4. Optional: Disable WordPress Services

WordPress and its database are only needed when you are working with WordPress-powered content.

If you do not need them, you can stop both services to reduce resource usage.

For the Docker-only configuration:

```bash
docker compose -f infra/docker-compose.yaml stop wordpress wordpress-db
```

For the local Node.js configuration:

```bash
docker compose -f infra/docker-compose.host.yaml stop wordpress wordpress-db
```

You can start them again whenever needed:

```bash
docker compose -f infra/docker-compose.host.yaml start wordpress wordpress-db
```

Replace the Compose filename with `docker-compose.yaml` if you are using the Docker-only configuration.

### 5. Resource Usage

The complete application stack typically uses less than 2 GB of RAM in the development environment.

Actual memory usage depends on your machine, running services, and workload.

For frontend-only development, stopping WordPress and its database can help reduce resource consumption.

### Quick Reference

| Task | Command |
|---|---|
| Start full Docker stack | `docker compose -f infra/docker-compose.yaml up -d` |
| Start local infrastructure | `docker compose -f infra/docker-compose.host.yaml up -d` |
| Install dependencies | `npm install` |
| Run migrations | `npm run db:migrate-dev` |
| Build backend | `npm run build:backend` |
| Start backend | `npm run start:backend` |
| Start frontend | `npm run dev:web` |
| Stop WordPress | `docker compose -f infra/docker-compose.host.yaml stop wordpress wordpress-db` |

------------------------------------------------------------------------

**Commit message:**

```
docs(readme): add frontend developer quick start guide
```

### **Installing Frontend Packages**

When adding a new package to the frontend workspace, run the following command from the project root:

```
npm install <package-name> --workspace=clients/web
```

For example:

```
npm install zod --workspace=clients/web
```

---

*See the [main README](./README.md) for the overall project and client
documentation.*

> 📖 Service-specific docs: [gateway](./apps/gateway/README.md) ·
> [auth](./apps/auth/README.md) · [core](./apps/core/README.md) · [apps
> overview](./apps/README.md)
