import type {NullOrData} from "../../gateway";

export interface AvatarWP {
  default: NullOrData<string>;
  extraAttr: NullOrData<string>;
  forceDefault: NullOrData<boolean>;
  foundAvatar: NullOrData<boolean>;
  height: NullOrData<number>;
  isRestricted: NullOrData<boolean>;
  rating: NullOrData<string>;
  scheme: NullOrData<string>;
  size: NullOrData<number>;
  url: NullOrData<string>;
  width: NullOrData<number>;
}
