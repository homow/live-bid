import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { WpCommentsView } from "./WpCommentsView";

const meta = {
  title: "Blog/WpComments/WpComments",
  component: WpCommentsView,
  parameters: { docs: { description: { component: "Storybook preview for the presentation layer. The production WpComments container obtains data through GraphQL." } } },
  args: {
    comments: [],
    total: 0,
    order: "desc",
    loading: false,
    loadingMore: false,
    error: false,
    hasMore: false,
    onOrderChange: () => {},
    onLoadMore: () => {},
    onRetry: () => {},
    onSubmit: async () => {},
  },
} satisfies Meta<typeof WpCommentsView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EmptyState: Story = {};
