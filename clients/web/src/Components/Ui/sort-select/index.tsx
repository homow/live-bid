"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/Ui/select";

export interface SortSelectOption {
  label: string;
  value: string;
}

interface SortSelectProps {
  label: string;
  value: string;
  options: SortSelectOption[];
  onValueChange: (value: string) => void;
}

export function SortSelect({
  label,
  value,
  options,
  onValueChange,
}: SortSelectProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 text-[11px] font-medium text-[#8992aa]">
      <span>{label}</span>

      <Select
        value={value}
        onValueChange={(nextValue) => {
          if (nextValue !== null) {
            onValueChange(nextValue);
          }
        }}
      >
        <SelectTrigger
          aria-label={label}
          className="h-10 w-full min-w-0 rounded-lg border border-white/[0.07] bg-[#0c111b] px-3 text-xs text-white shadow-none transition-colors hover:border-indigo-400/30 hover:bg-[#111722] focus-visible:border-indigo-400/50 focus-visible:ring-2 focus-visible:ring-indigo-400/10"
        >
          <SelectValue />
        </SelectTrigger>

        <SelectContent
          align="start"
          alignItemWithTrigger={false}
          side="bottom"
          sideOffset={6}
          className="rounded-xl border border-white/[0.08] bg-[#111722] p-1.5 text-white shadow-xl shadow-black/30"
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="rounded-lg px-3 py-2.5 text-xs text-[#a1a7b8] focus:bg-indigo-400/10 focus:text-indigo-200"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
