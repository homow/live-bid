import type {Request} from "express";
import type {SafeUser} from "../user";
import type {RefreshToken, User} from "../../../database";

/** **AccessToken payload on JWT** */
export interface AccessTokenPayload extends Pick<User, 'role' | 'display_name'> {
  sub: string;
  exp?: number;
  iat?: number;
  jti?: string;
}

/** **Refresh Token Payload** */
export interface RefreshTokenPayload {
  refreshRecord: Omit<RefreshToken, 'client_info'>;
  user: SafeUser;
}

/**
 * **Refresh Guard Data**
 * */
export interface RefreshGuardData {
  userId: string;
  tokenHash: string;
}

/**
 * **Refresh Request**
 * */
export interface RefreshRequest extends Request {
  refreshGuardData: RefreshGuardData;
}
