"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { CREATE_POST_COMMENT, GET_POST_COMMENTS } from "./graphql/wp-comments.graphql";
import { WpCommentsView } from "./WpCommentsView";
import type {
  WpComment,
  WpCommentOrder,
  WpCommentsPageInfo,
} from "./types/wp-comment.type";

const PAGE_SIZE = 10;

interface GetCommentsData {
  postComments: {
    comments: WpComment[];
    pageInfo: WpCommentsPageInfo;
  };
}

interface GetCommentsVariables {
  input: {
    postId: number;
    page: number;
    limit: number;
    sortBy: WpCommentOrder;
  };
}

interface CreateCommentData {
  createPostComment: { success?: boolean | null };
}

interface CreateCommentVariables {
  input: { postId: number; content: string };
}

export interface WpCommentsProps {
  postId: number;
}

export function WpComments({ postId }: WpCommentsProps) {
  const [order, setOrder] = useState<WpCommentOrder>("desc");
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const variables = useMemo<GetCommentsVariables>(
    () => ({
      input: { postId, page: 1, limit: PAGE_SIZE, sortBy: order },
    }),
    [postId, order],
  );

  const { data, loading, error, fetchMore, refetch } = useQuery<
    GetCommentsData,
    GetCommentsVariables
  >(GET_POST_COMMENTS, {
    variables,
    skip: !Number.isInteger(postId) || postId < 1,
    notifyOnNetworkStatusChange: true,
    fetchPolicy: "cache-and-network",
  });

  const [createComment, { loading: submitting }] = useMutation<
    CreateCommentData,
    CreateCommentVariables
  >(CREATE_POST_COMMENT);

  const comments = data?.postComments.comments ?? [];
  const pageInfo = data?.postComments.pageInfo;
  const totalPages = pageInfo?.totalPages ?? 0;

  async function handleLoadMore() {
    if (loadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setLoadingMore(true);

    try {
      await fetchMore({
        variables: {
          input: { postId, page: nextPage, limit: PAGE_SIZE, sortBy: order },
        },
        updateQuery: (previous, { fetchMoreResult }) => {
          if (!fetchMoreResult?.postComments) return previous;

          const previousComments = previous.postComments?.comments ?? [];
          const nextComments = fetchMoreResult.postComments.comments ?? [];
          const byId = new Map<number, WpComment>();

          for (const comment of [...previousComments, ...nextComments]) {
            byId.set(comment.id, comment);
          }

          return {
            ...fetchMoreResult,
            postComments: {
              ...fetchMoreResult.postComments,
              comments: Array.from(byId.values()),
            },
          };
        },
      });
      setPage(nextPage);
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleSubmit(content: string) {
    const result = await createComment({
      variables: { input: { postId, content } },
    });

    if (!result.data?.createPostComment?.success) {
      throw new Error("دیدگاه ثبت نشد. لطفاً دوباره تلاش کنید.");
    }

    setPage(1);
    await refetch(variables);
  }

  function handleOrderChange(nextOrder: WpCommentOrder) {
    if (nextOrder === order) return;
    setPage(1);
    setOrder(nextOrder);
  }

  return (
    <WpCommentsView
      comments={comments}
      total={pageInfo?.total ?? 0}
      order={order}
      loading={loading || submitting}
      loadingMore={loadingMore}
      error={Boolean(error)}
      hasMore={page < totalPages}
      onOrderChange={handleOrderChange}
      onLoadMore={handleLoadMore}
      onRetry={() => void refetch(variables)}
      onSubmit={handleSubmit}
    />
  );
}
