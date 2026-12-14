import type {NullOrData} from "../../gateway";

export interface CategoryWP {
  id: string;
  databaseId: number;
  name: NullOrData<string>;
  slug: NullOrData<string>;
  description: NullOrData<string>;
  count: NullOrData<number>;
  link: NullOrData<string>;
  uri: NullOrData<string>;
}
