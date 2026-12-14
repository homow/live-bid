# 🔐 Auth Microservice

The authentication microservice of Live Bid.

Handles user registration, login, token management, password recovery, user profiles, and role management.

Communicates with the API Gateway through **Redis transport**. It does not expose HTTP or GraphQL endpoints.

> 📖 [Backend Architecture](../README.md) · [Server Setup](../../README.SERVER.md)

---

## 🧭 Overview

<!-- @formatter:off -->
```mermaid
flowchart TB
    Gateway["Gateway<br/>GraphQL"] <-->|Redis Transport| Auth

    subgraph Auth["Auth Microservice"]
        direction TB

        AuthController["AuthController"]
        AuthService["AuthService"]
        UsersController["UsersController"]
        UsersService["UsersService"]
        RolesController["RolesController"]
        RolesService["RolesService"]

        AuthController --> AuthService
        UsersController --> UsersService
        RolesController --> RolesService

        AuthService --> AuthRepository["AuthRepository"]
        AuthService --> UsersRepository["UsersRepository"]
        AuthService --> TokenUtil["TokenUtil"]
        AuthService --> Cache["UsersCacheService"]
    end

    AuthRepository --> PostgreSQL[("PostgreSQL")]
    UsersRepository --> PostgreSQL
    Cache --> RedisCache[("Redis Cache")]
    AuthService -.->|USER_REGISTERED event| Core["Core Microservice"]

    classDef gateway fill:#334155,color:#fff,stroke:#64748b
    classDef service fill:#581c87,color:#fff,stroke:#a855f7
    classDef storage fill:#164e63,color:#fff,stroke:#22d3ee

    class Gateway gateway
    class AuthController,AuthService,UsersController,UsersService,RolesController,RolesService,AuthRepository,UsersRepository,TokenUtil,Cache service
    class PostgreSQL,RedisCache,Core storage
```
<!-- @formatter:on -->

- **Transport:** Redis microservice using NestJS `@MessagePattern`.
- **Database:** PostgreSQL through Drizzle ORM.
- **Cache:** Redis through `UsersCacheService`.
- **Authentication:** JWT access tokens and opaque refresh tokens.
- **Core integration:** Emits `USER_REGISTERED` after registration.
- **Email:** Uses the shared `MailModule`.

---

## 📨 Message Patterns

All controllers are transport layers. Business logic is handled by their respective services.

### AuthController

| Pattern | Operation |
|---|---|
| `AUTH_PATTERNS.REGISTER` | Register a user |
| `AUTH_PATTERNS.LOGIN` | Authenticate and issue tokens |
| `AUTH_PATTERNS.REFRESH` | Validate and rotate refresh tokens |
| `AUTH_PATTERNS.LOGOUT` | Revoke a refresh token |
| `AUTH_PATTERNS.CHANGE_PASSWORD` | Change password |
| `AUTH_PATTERNS.FORGOT_PASSWORD` | Request password reset |
| `AUTH_PATTERNS.RESET_PASSWORD` | Reset password |

### UsersController

| Pattern | Operation |
|---|---|
| `USERS_PATTERNS.PUBLIC_PROFILE` | Get public profile |
| `USERS_PATTERNS.MY_PROFILE` | Get authenticated user's profile |
| `USERS_PATTERNS.UPDATE_PROFILE` | Update profile |
| `USERS_PATTERNS.FIND_ONE` | Find one user |
| `USERS_PATTERNS.FIND_MANY` | Find multiple users |

### RolesController

| Pattern | Operation |
|---|---|
| `ROLES_PATTERNS.MODIFY_ROLE` | Modify a user's role |

**Notes:**

- All listed handlers use `@MessagePattern`.
- `LOGOUT` is fire-and-forget.
- Pattern constants are defined in `@live-bid/services/messages`.
- Request and response types are defined in `@live-bid/services/types`.

---

## 📁 Structure

```text
apps/auth/src/
├── main.ts
├── app.module.ts
├── common/
│   ├── constants/
│   └── modules/
├── lib/
│   ├── config/
│   └── utils/
├── modules/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.module.ts
│   │   ├── auth.repository.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   └── auth-mail.service.ts
│   │   └── utils/
│   │       └── token.util.ts
│   ├── roles/
│   │   ├── roles.controller.ts
│   │   ├── roles.module.ts
│   │   └── services/
│   └── users/
│       ├── users.controller.ts
│       ├── users.module.ts
│       ├── users.repository.ts
│       └── services/
└── types/
```

---

## 🔄 Authentication Flows

### Register

1. Gateway sends `REGISTER`.
2. `AuthService` hashes the password.
3. `UsersRepository` inserts the user.
4. User list cache version is incremented.
5. `USER_REGISTERED` event is emitted to Core.
6. Welcome email is sent asynchronously.
7. The created user is returned.

### Login

1. Find the user by email or username.
2. Check account status and verify the password.
3. Generate access and refresh tokens.
4. Store the hashed refresh token in PostgreSQL.
5. Update the user cache asynchronously.
6. Send login notification asynchronously.
7. Return user data, tokens, and cookie options.

### Refresh Token

Refresh validation and rotation are handled inside `AuthService.refresh()`.

1. Retrieve user information from cache, or fetch it with the refresh record from PostgreSQL.
2. Validate token existence, expiration, and revocation status.
3. Generate new access and refresh tokens.
4. Revoke the old token and insert the new token inside a database transaction.
5. Return the new tokens and cookie options.

**Token reuse detection:** If an already-revoked token is reused, all sessions belonging to that user are revoked.

### Logout

1. Receive the raw refresh token.
2. Hash it using SHA-256.
3. Revoke the matching database record.
4. Return immediately without waiting for the revocation operation.

The Gateway handles cookie clearing.

### Password Management

| Operation | Behavior |
|---|---|
| Change password | Verifies the current password, updates the hash, and revokes all sessions |
| Forgot password | Creates a password reset token with a 15-minute TTL and sends an email |
| Reset password | Validates the reset token, updates the password, and revokes all sessions |

Password updates and session revocation run inside a database transaction. Notification emails are sent asynchronously.

---

## 🔑 Token & Security

### Access and Refresh Tokens

| Token | Purpose |
|---|---|
| Access token | JWT used for authenticated requests |
| Refresh token | Opaque token used to renew authentication |

- Access tokens are signed using JWT.
- Refresh tokens are stored as SHA-256 hashes, never as raw values.
- Refresh token rotation invalidates the previous token.
- Cookie configuration is provided by `TokenUtil`.

### Crypto Utilities

Located in `lib/utils/crypto.ts`.

| Function | Purpose |
|---|---|
| `hashSecret()` | Hash passwords |
| `compareSecret()` | Verify passwords |
| `generateRandomToken()` | Generate random token data |
| `hashSecretToken()` | Hash refresh tokens |

---

## 🗄️ Repositories & Cache

### AuthRepository

Responsible for refresh-token persistence and password updates.

| Method | Purpose |
|---|---|
| `insertRefreshToken()` | Store a new refresh-token record |
| `findRefreshRecord()` | Find a token by hash |
| `findRefreshRecordWithUser()` | Find a token with its associated user |
| `rotateToken()` | Revoke old token and insert replacement |
| `revokeToken()` | Revoke a single token |
| `revokeAllUserTokens()` | Revoke all sessions for a user |
| `changePassword()` | Update password hash |

### UsersRepository

Handles user database operations, including insertion and lookup.

### UsersCacheService

Provides cached user information for authentication flows.

- Used during refresh-token validation.
- Supports cache lookup and cache population.
- User list cache version is incremented after registration.

---

## 🧱 Module Wiring

### AppModule

Registers shared infrastructure:

- `ConfigModule`
- `ClientsModule` — Redis connection to Core
- `LoggerModule`
- `DrizzleModule`
- `MailModule`
- `CacheModule`

And application modules:

- `AuthModule`
- `UsersModule`
- `RolesModule`

### Module Dependencies

<!-- @formatter:off -->
```mermaid
flowchart TD
    AppModule --> AuthModule
    AppModule --> UsersModule
    AppModule --> RolesModule

    AuthModule --> UsersModule
    RolesModule --> UsersModule
```
<!-- @formatter:on -->

- `AuthModule` provides `AuthService`, `AuthRepository`, `TokenUtil`, and `AuthMailService`.
- `UsersModule` exports `UsersRepository`, `UsersService`, and `UsersCacheService`.
- `RolesModule` depends on `UsersModule`.

---

## ⚠️ Error Handling

Errors use the shared `AppException` model from `@live-bid/services/lib`.

| Scenario | Error Code |
|---|---|
| Invalid credentials | `Invalid Credentials` |
| Disabled account | `ACCOUNT_DISABLED` |
| Expired refresh token | `REFRESH_TOKEN_EXPIRE` |
| Revoked refresh token | `REFRESH_TOKEN_REVOKED` |
| Refresh token reuse | `REFRESH_TOKEN_REUSE` |
| Invalid password reset token | `INVALID_RESET_TOKEN` |
| Incorrect current password | `Invalid Old Password` |

Errors are propagated through the microservice transport and handled by the Gateway.

---

## 🛠️ Development Notes

- Keep message patterns in `@live-bid/services/messages`.
- Keep service request and response types in `@live-bid/services/types`.
- Use shared Zod contracts from `@live-bid/contracts/schemas`.
- Never store raw refresh tokens.
- Never expose password hashes in user responses.
- Use database transactions for operations that must update credentials and sessions atomically.
- Keep controllers focused on message handling; business logic belongs in services.
