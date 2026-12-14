import type {AvatarWP} from './avatar.type';
import type {NullOrData} from "../../gateway";

export interface UserWP {
  id: string;
  databaseId: number;
  username: NullOrData<string>;
  name: NullOrData<string>;
  firstName: NullOrData<string>;
  lastName: NullOrData<string>;
  nickname: NullOrData<string>;
  slug: NullOrData<string>;
  email: NullOrData<string>;
  url: NullOrData<string>;
  description: NullOrData<string>;
  avatar: NullOrData<AvatarWP>;
  registeredDate: NullOrData<string>;
  locale: NullOrData<string>;
}
