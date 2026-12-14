import type {NullOrData} from '../../gateway';

export interface CommentWhereArgsWP {
  authorEmail?: NullOrData<string>;
  authorIn?: NullOrData<string[]>;
  authorNotIn?: NullOrData<string[]>;
  authorUrl?: NullOrData<string>;

  commentIn?: NullOrData<string[]>;
  commentNotIn?: NullOrData<string[]>;
  commentType?: NullOrData<string>;
  commentTypeIn?: NullOrData<string[]>;
  commentTypeNotIn?: NullOrData<string>;

  contentAuthor?: NullOrData<string[]>;
  contentAuthorIn?: NullOrData<string[]>;
  contentAuthorNotIn?: NullOrData<string[]>;
  contentId?: NullOrData<string>;
  contentIdIn?: NullOrData<string[]>;
  contentIdNotIn?: NullOrData<string[]>;
  contentName?: NullOrData<string>;
  contentParent?: NullOrData<number>;
  contentStatus?: NullOrData<string[]>;
  contentType?: NullOrData<string[]>;

  includeUnapproved?: NullOrData<string[]>;
  karma?: NullOrData<number>;

  order?: NullOrData<string>;
  orderby?: NullOrData<string>;

  parent?: NullOrData<number>;
  parentIn?: NullOrData<string[]>;
  parentNotIn?: NullOrData<string[]>;

  search?: NullOrData<string>;
  statusIn?: NullOrData<string[]>;
  userId?: NullOrData<string>;
}
