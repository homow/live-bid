import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CommentFilters } from "./CommentFilters";

const meta = {
  title: "Blog/WpComments/CommentFilters",
  component: CommentFilters,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="w-[min(100%,36rem)] rounded-xl bg-[#151923] p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CommentFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { order: "desc", onOrderChange: () => {} },
  render: function Render() {
    const [order, setOrder] = useState<"desc" | "asc">("desc");
    return <CommentFilters order={order} onOrderChange={setOrder} />;
  },
};
