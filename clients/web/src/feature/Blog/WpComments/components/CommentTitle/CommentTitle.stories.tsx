import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CommentTitle } from "./CommentTitle";

const meta = {
  title: "Blog/WpComments/CommentTitle",
  component: CommentTitle,
  args: { total: 30 },
} satisfies Meta<typeof CommentTitle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CustomTitle: Story = {
  args: {
    title: "گفت‌وگو درباره این مقاله",
    description: "نظر و تجربه خودتان را با دیگران به اشتراک بگذارید.",
  },
};
