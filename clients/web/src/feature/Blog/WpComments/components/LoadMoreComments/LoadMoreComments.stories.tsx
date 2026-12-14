import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { LoadMoreComments } from "./LoadMoreComments";

const meta = {
  title: "Blog/WpComments/LoadMoreComments",
  component: LoadMoreComments,
  args: {
    loading: false,
    hasMore: true,
    onLoadMore: () => {},
    onRetry: () => {},
  },
  decorators: [
    (Story) => (
      <div className="w-96 rounded-xl bg-[#151923] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoadMoreComments>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
export const Error: Story = { args: { error: true } };
export const Hidden: Story = { args: { hasMore: false } };
