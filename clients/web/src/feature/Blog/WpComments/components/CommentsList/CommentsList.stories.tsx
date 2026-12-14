import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CommentsList } from "./CommentsList";
import type { WpComment } from "../../types/wp-comment.type";

const comments: WpComment[] = [
  {
    id: 1,
    post: 12,
    author_name: "کاربر",
    date: "2026-12-10T10:30:00",
    content: { rendered: "<p>مطلب خیلی خوبی بود.</p>" },
    parent: 0,
    livebid_author: {
      livebid_user_id: "u1",
      display_name: "آرمان",
      avatar_url: null,
      role: "USER",
    },
  },
  {
    id: 2,
    post: 12,
    author_name: "مدیر",
    date: "2026-12-10T11:00:00",
    content: { rendered: "<p>ممنون از همراهی شما.</p>" },
    parent: 1,
    livebid_author: {
      livebid_user_id: "a1",
      display_name: "تیم Live Bid",
      avatar_url: null,
      role: "ADMIN",
    },
  },
  {
    id: 3,
    post: 12,
    author_name: "کاربر",
    date: "2026-12-09T08:00:00",
    content: { rendered: "<p>ممنون، منتظر مطالب بعدی هستم.</p>" },
    parent: 0,
    livebid_author: {
      livebid_user_id: "u2",
      display_name: "سارا",
      avatar_url: null,
      role: "USER",
    },
  },
];

const meta = {
  title: "Blog/WpComments/CommentsList",
  component: CommentsList,
  args: { comments },
  decorators: [
    (Story) => (
      <div className="max-w-3xl rounded-xl bg-[#151923] p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CommentsList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithAdminReply: Story = {};
export const Empty: Story = { args: { comments: [] } };
export const Loading: Story = { args: { comments: [], loading: true } };
