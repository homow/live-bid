import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CommentForm } from "./CommentForm";

const meta = {
  title: "Blog/WpComments/CommentForm",
  component: CommentForm,
  args: { onSubmit: async () => {} },
  decorators: [
    (Story) => (
      <div className="max-w-2xl rounded-xl bg-[#151923] p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CommentForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
