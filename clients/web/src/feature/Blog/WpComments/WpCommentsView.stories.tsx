import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { WpCommentsView } from "./WpCommentsView";
import type { WpComment } from "./types/wp-comment.type";

const comments: WpComment[] = [
  {
    id: 11,
    post: 12,
    author_name: "کاربر",
    date: "2026-12-10T10:30:00",
    content: { rendered: "<p>توضیحات مقاله کاملاً کاربردی بود.</p>" },
    parent: 0,
    livebid_author: {
      livebid_user_id: "u11",
      display_name: "آرمان",
      avatar_url: null,
      role: "USER",
    },
  },
  {
    id: 12,
    post: 12,
    author_name: "مدیر",
    date: "2026-12-10T11:00:00",
    content: { rendered: "<p>ممنون از بازخوردتون.</p>" },
    parent: 11,
    livebid_author: {
      livebid_user_id: "admin",
      display_name: "تیم Live Bid",
      avatar_url: null,
      role: "ADMIN",
    },
  },
];

const meta = {
  title: "Blog/WpComments/WpCommentsView",
  component: WpCommentsView,
  args: {
    comments,
    total: 30,
    order: "desc",
    loading: false,
    loadingMore: false,
    error: false,
    hasMore: true,
    onOrderChange: () => {},
    onLoadMore: () => {},
    onRetry: () => {},
    onSubmit: async () => {},
  },
  decorators: [
    (Story) => (
      <div className="bg-[#11151d] px-4 py-8 text-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WpCommentsView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { comments: [], total: 0, hasMore: false } };
export const InteractiveSorting: Story = {
  render: function Render(args) {
    const [order, setOrder] = useState<"desc" | "asc">("desc");
    return <WpCommentsView {...args} order={order} onOrderChange={setOrder} />;
  },
};
