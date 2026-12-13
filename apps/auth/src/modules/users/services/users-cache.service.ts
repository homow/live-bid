import {PinoLogger} from "nestjs-pino";
import {Injectable} from "@nestjs/common";
import {RedisKey} from "@live-bid/services/cache";
import {UsersRepository} from "../users.repository";
import {CacheService} from "@live-bid/services/cache";
import type {SafeUser} from "@live-bid/services/types";
import {throwNotFound, ONE_HOUR_MS} from "@live-bid/services/lib";
import {FindManyUsersSchemaType} from "@live-bid/contracts/schemas";
import {EventPattern, Payload} from "@nestjs/microservices";
import {AUTH_EVENTS, USERS_EVENTS, UsersEventsPayload} from "@live-bid/services/events";

/**
 * **UsersCacheService**
 *
 * Redis-backed caching layer for user data.
 * Implements the **Cache-Aside** pattern to reduce database load
 * during read-heavy flows (e.g., auth validation, profile lookups).
 *
 * @remarks
 * - **Cache-Aside:** the service checks the cache first, falls back to the
 *   database on a miss, and populates the cache for subsequent calls.
 * - **Fire-and-forget writes:** `setCacheUserInfo` does not block the caller.
 *   Failures are logged but never thrown, since the cache is secondary to the DB.
 * - **TTL:** cached users expire after **1 hour**.
 * - **Serialization:** `Date` fields are re-hydrated back to `Date` objects
 *   when reading from Redis.
 *
 * ### Available operations
 * | Method | Purpose | Cache-Aside |
 * |---|---|---|
 * | `setCacheUserInfo` | Write user to Redis (1h TTL) | – |
 * | `getCachedUserInfo` | Read user from Redis | – |
 * | `getOrSetUserCache` | Read → fallback to DB → cache | ✅ |
 */
@Injectable()
export class UsersCacheService {
  private readonly userListVersionKey = 'user:list:version';

  constructor(
    private readonly logger: PinoLogger,
    private readonly cache: CacheService,
    private readonly userRepository: UsersRepository,
  ) {}

  /**
   * Stores a user object in Redis.
   *
   * - TTL: **1 hour**
   * - Fire-and-forget: no `await`, no blocking.
   * - Errors are caught and logged silently.
   *
   * @param userResponse - Safe user object (without sensitive fields)
   */
  setCacheUserInfo(userResponse: SafeUser) {
    const key = RedisKey.getUserProfileKey(userResponse.id);
    void this.cache.set<SafeUser>(key, userResponse, ONE_HOUR_MS).catch(reason => {
      this.logger.error('Failed to cache user: ', reason);
    });
  }

  /**
   * Fetches a user from Redis by ID.
   *
   * Re-hydrates `created_at` and `updated_at` into `Date` instances,
   * since Redis stores them as strings.
   *
   * @param id - User ID
   * @returns The cached user, or `null` if not found
   */
  getCachedUserInfo(id: string): Promise<SafeUser | null> {
    const key = RedisKey.getUserProfileKey(id);
    return this.cache.get<SafeUser>(key);
  }

  /**
   * Resolves a user using the **Cache-Aside** strategy.
   *
   * 1. Check Redis cache.
   * 2. On miss, fetch from database.
   * 3. Store result in cache (async, non-blocking) and return.
   *
   * @remarks
   * - The `lock` parameter is only applied to the **database fallback**
   *   (cache miss). Cached hits are always returned immediately without locking.
   * - Because locking requires a transaction, passing `lock = true` without
   *   an active transaction in the caller will not produce a real row lock.
   *   It's mainly intended for flows where the caller wants to ensure the
   *   freshly-fetched user is not concurrently modified before caching.
   *
   * @param id - User ID.
   * @param lock - When `true`, acquires a `FOR UPDATE` lock on the DB row
   *               (only on cache miss). Defaults to `undefined` (no lock).
   * @returns The resolved user object.
   * @throws {AppException} 404 — user not found in the database.
   */
  async getOrSetUserCache(id: string, lock?: true) {
    const userCached = await this.getCachedUserInfo(id);
    if (userCached) return userCached;

    const findUser = await this.userRepository.findOne({id, lock}, true);

    // Throw exception if user doesn't in database
    if (!findUser) throwNotFound('User', 'id');

    this.setCacheUserInfo(findUser);

    return findUser;
  }

  /**
   * Removes a user's profile from the Redis cache.
   *
   * @remarks
   * - Should be called after any operation that mutates user data
   *   (e.g., `updateProfile`, `changePassword`) to prevent serving stale data.
   * - The cache key is built using the same strategy as `getCachedUserInfo`
   *   and `setCacheUserInfo`, ensuring consistency.
   * - If the key does not exist, Redis silently ignores the operation
   *   (no error is thrown).
   *
   * @returns The result of the underlying Redis `DEL` command
   *          (typically the number of keys removed: `0` or `1`).
   * @param payload
   */
  @EventPattern(USERS_EVENTS.USER_UPDATED)
  async deleteUserCache(
    @Payload() payload: UsersEventsPayload['users.updated']
  ) {
    const key = RedisKey.getUserProfileKey(payload.userId);

    try {
      return await this.cache.delete(key);
    } catch (e) {
      this.logger.error({e: e as Error, userId: payload.userId}, "Failed to delete user cache (non-fatal)");
    }
  }

  /**
   * Retrieves a paginated user list using a versioned Cache-Aside strategy.
   *
   * @remarks
   * **Cache Versioning**
   * - Retrieves the current user list cache version.
   * - Incorporates the version into the cache key.
   * - Version increments invalidate all previously cached list variations
   *   by making their keys unreachable.
   *
   * **Cache Retrieval**
   * - **Cache Hit:** Returns the cached result without querying the database.
   * - **Cache Miss:** Fetches the requested user list from the database
   *   and schedules an asynchronous Redis write.
   *
   * **Cache Population**
   * - Cache writes are performed using a fire-and-forget approach.
   * - Redis writes do not block the database response.
   * - Cache write failures are caught and logged without affecting
   *   the successfully retrieved database result.
   *
   * **Cache Key Construction**
   * - Excludes `offset` because it is derived from pagination parameters
   *   and is not independently required to identify the requested result.
   *
   * @param options - Filtering, sorting, and pagination options.
   * @returns A promise resolving to the requested list of users.
   */
  async getOrSetCacheUserList(options: FindManyUsersSchemaType): Promise<SafeUser[]> {
    const version: number = await this.cache.getCacheVersion(this.userListVersionKey);

    const {offset: _, ...inputs} = options;

    const key: string = RedisKey.buildVersionedListKey({
      inputs,
      version,
      resource: 'user',
    });

    const cacheResult = await this.cache.get<SafeUser[]>(key);

    if (cacheResult !== null) return cacheResult;

    const dbResult = await this.userRepository.findMany(options);

    void this.cache
      .set<SafeUser[]>(key, dbResult, ONE_HOUR_MS)
      .catch(reason => {
        this.logger.error(
          {err: reason as Error},
          'Failed to cache user list',
        );
      });

    return dbResult;
  }

  @EventPattern(USERS_EVENTS.USER_UPDATED)
  handleUserUpdated() {
    this.incrementUserListVersion();
  }

  @EventPattern(AUTH_EVENTS.USER_REGISTERED)
  handleUserRegistered() {
    this.incrementUserListVersion();
  }

  /**
   * Invalidates all cached user list variations by incrementing their version.
   *
   * @remarks
   * - **Versioned Cache:** Existing list cache entries become unreachable
   *   because subsequent requests use the new version in their cache keys.
   * - **Fire-and-forget:** The version increment does not block the caller.
   * - **Error Handling:** Redis failures are caught and logged without
   *   propagating an exception to the caller.
   * - Old cache entries are left in Redis and expire naturally according
   *   to their configured TTL.
   *
   * @returns `void`.
   */
  incrementUserListVersion() {
    void this.cache
      .incrementCacheVersion(this.userListVersionKey)
      .catch(reason => {
        this.logger.error(
          {err: reason as Error},
          'Failed to increment user list cache version',
        );
      });
  }
}
