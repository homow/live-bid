import type {NullOrData} from "../../gateway";
import type {MediaDetailsWP} from './media-details.type';

export interface MediaItemWP {
  id: string;
  databaseId: number;
  altText: NullOrData<string>;
  caption: NullOrData<string>;
  description: NullOrData<string>;
  mediaItemUrl: NullOrData<string>;
  sourceUrl: NullOrData<string>;
  srcSet: NullOrData<string>;
  sizes: NullOrData<string>;
  file: NullOrData<string>;
  filePath: NullOrData<string>;
  fileSize: NullOrData<number>;
  mimeType: NullOrData<string>;
  mediaType: NullOrData<string>;
  mediaDetails: NullOrData<MediaDetailsWP>;
  title: NullOrData<string>;
  slug: NullOrData<string>;
  date: NullOrData<string>;
  modified: NullOrData<string>;
}
