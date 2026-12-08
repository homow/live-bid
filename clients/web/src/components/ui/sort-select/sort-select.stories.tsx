import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { SortSelect } from "./index";

const meta = {
  title: "UI/SortSelect",
  component: SortSelect,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-80 rounded-xl bg-[#151923] p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SortSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

const dateOptions = [
  { label: "Creation date", value: "created_at" },
  { label: "Last updated", value: "updated_at" },
];

const directionOptions = [
  { label: "Descending", value: "desc" },
  { label: "Ascending", value: "asc" },
];

export const SortByDate: Story = {
  args: {
    label: "Sort by",
    value: "updated_at",
    options: dateOptions,
    onValueChange: () => {},
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return (
      <SortSelect
        {...args}
        value={value}
        onValueChange={setValue}
      />
    );
  },
};

export const SortDirection: Story = {
  args: {
    label: "Sort order",
    value: "desc",
    options: directionOptions,
    onValueChange: () => {},
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return (
      <SortSelect
        {...args}
        value={value}
        onValueChange={setValue}
      />
    );
  },
};
