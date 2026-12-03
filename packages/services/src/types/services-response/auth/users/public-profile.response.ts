import type {SafeUser} from "../../../auth";

export type PublicProfileResponseService = Pick<SafeUser,
  | 'username'
  | 'is_active'
  | 'display_name'
>;
