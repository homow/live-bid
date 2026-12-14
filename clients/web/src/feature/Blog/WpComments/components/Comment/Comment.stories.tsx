import type {Meta, StoryObj} from "@storybook/nextjs-vite";
import {Comment} from "./Comment";
import type {WpComment} from "../../types/wp-comment.type";

const comment: WpComment = {
  id: 101,
  post: 12,
  author_name: "Alex",
  date: "2026-12-10T10:30:00",
  content: {
    rendered: "<p>Really helpful article. Thanks for sharing!</p>",
  },
  parent: 0,
  livebid_author: {
    livebid_user_id: "user-101",
    display_name: "Alex Morgan",
    avatar_url: null,
    role: "USER",
  },
};

const adminReply: WpComment = {
  id: 102,
  post: 12,
  author_name: "Live Bid Team",
  date: "2026-12-10T11:00:00",
  content: {
    rendered: "<p>Glad you found it helpful!</p>",
  },
  parent: 101,
  livebid_author: {
    livebid_user_id: "admin-1",
    display_name: "Live Bid Team",
    avatar_url: null,
    role: "ADMIN",
  },
};

const meta = {
  title: "Blog/WpComments/Comment",
  component: Comment,
  args: {
    comment,
  },
} satisfies Meta<typeof Comment>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UserComment: Story = {};

export const AdminReply: Story = {
  args: {
    comment: adminReply,
  },
};

export const CommentWithReply: Story = {
  args: {
    comment,
    replies: [adminReply],
  },
};
