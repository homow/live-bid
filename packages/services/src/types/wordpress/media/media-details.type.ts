import type {NullOrData} from "../../gateway";
import type {MediaSizeWP} from './media-size.type';
import type {MediaItemMetaWP} from './media-item-meta.type';

export interface MediaDetailsWP {
  file: NullOrData<string>;
  filePath: NullOrData<string>;
  height: NullOrData<number>;
  meta: NullOrData<MediaItemMetaWP>;
  sizes: NullOrData<MediaSizeWP[]>;
  width: NullOrData<number>;
}
