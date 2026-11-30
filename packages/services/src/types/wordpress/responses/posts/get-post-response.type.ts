import type {MediaDetailsWP} from "../../media";
import type {NullOrData} from "../../../gateway";
import type {AvatarWP, UserWP} from "../../users";
import type {GraphQLResponseWP} from '../graphql-response.type';
import type {NodeWithAuthorToUserConnectionEdgeWP, NodeWithFeaturedImageToMediaItemConnectionEdgeWP, PostWP} from '../../posts';

type RequirePostNodesWP = Pick<UserWP, 'databaseId' | 'name' | 'slug'>;

type RequirePostNodeWP = NullOrData<{
  nodes: NullOrData<RequirePostNodesWP[]>;
}>;

type RequirePostAuthor = Pick<NodeWithAuthorToUserConnectionEdgeWP['node'], 'slug' | 'name' | 'firstName' | 'lastName'> & {
  avatar: Pick<AvatarWP, 'url'>
};

type RequirePostFeaturedImage = Pick<NodeWithFeaturedImageToMediaItemConnectionEdgeWP['node'], 'altText' | 'sourceUrl'> & {
  mediaDetails: Pick<MediaDetailsWP, 'height' | 'width'>;
};

export type RequirePostWP = Pick<PostWP,
  | 'id'
  | 'slug'
  | 'databaseId'

  | 'title'
  | 'date'
  | 'modified'
  | 'readingTime'
  | 'commentCount'

  | 'seoTitle'
  | 'seoDescription'
  | 'canonicalUrl'
  | 'focusKeyword'
  | 'robotsFollow'
  | 'robotsIndex'

  | 'excerpt'
  | 'content'
> & {
  tags: RequirePostNodeWP;
  categories: RequirePostNodeWP;
  author: NullOrData<{
    node: RequirePostAuthor;
  }>;
  featuredImage: NullOrData<{
    node: RequirePostFeaturedImage;
  }>;
};

export type GetPostResponseWP = GraphQLResponseWP<{
  post: RequirePostWP | null;
}>;
