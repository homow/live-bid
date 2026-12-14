import {gql, type TypedDocumentNode} from "@apollo/client";

export interface ArchiveTag {
  databaseId: number;
  name: string;
  slug: string;
  count: number;
}

export interface GetTagsResponse {
  postTags: ArchiveTag[];
}

export const GET_TAGS: TypedDocumentNode<GetTagsResponse> = gql`
    query GetTags {
        postTags {
            databaseId
            name
            slug
            count
        }
    }
`;
