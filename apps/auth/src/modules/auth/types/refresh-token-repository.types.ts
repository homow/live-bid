import type {RefreshToken} from "@live-bid/services/database";

export type RefreshTokenInsert = Pick<RefreshToken,
  | 'user_id'
  | 'token_hash'
  | 'expires_at'
  | 'client_info'
  | 'remember_me'>;
