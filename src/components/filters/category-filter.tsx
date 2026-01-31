"use client";

import { CATEGORY_LABELS, type ToolCategory } from "@/lib/tool-definitions";

interface CategoryFilterProps {
  selectedCategory: ToolCategory | "all";
  onCategoryChange: (category: ToolCategory | "all") => void;
}

export function CategoryFilter({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  const categories: Array<{ value: ToolCategory | "all"; label: string }> = [
    { value: "all", label: "All Tools" },
    ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
      value: value as ToolCategory,
      label,
    })),
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {categories.map((category) => (
        <button
          key={category.value}
          onClick={() => onCategoryChange(category.value)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selectedCategory === category.value
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          {category.label}
        </button>
      ))}
    </div>
  );
}
