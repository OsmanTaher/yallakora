"use client";

import { SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import { FilterToggleButtonProps } from "./types";

export default function FilterToggleButton({
  isFilterOpen,
  activeFilterCount,
  onToggleFilterOpen,
  variant = "desktop",
}: FilterToggleButtonProps) {
  if (variant === "mobile") {
    return (
      <button
        type="button"
        onClick={onToggleFilterOpen}
        className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition active:scale-95 cursor-pointer shrink-0 border ${
          isFilterOpen
            ? "bg-primary-light text-primary border-primary/30"
            : "bg-white text-heading border-border"
        }`}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-primary shrink-0" />
        <span>تصفية النتائج</span>
        {activeFilterCount > 0 && (
          <span className="w-4 h-4 rounded-full bg-primary text-white text-[10px] font-black flex items-center justify-center">
            {activeFilterCount}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggleFilterOpen}
      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition active:scale-95 cursor-pointer shadow-xs ${
        isFilterOpen
          ? "bg-primary text-white hover:bg-primary-hover"
          : "bg-surface-soft hover:bg-primary-light text-heading hover:text-primary border border-border"
      }`}
    >
      <SlidersHorizontal className="w-4 h-4 shrink-0" />
      <span>تصفية النتائج</span>
      {activeFilterCount > 0 && (
        <span className="w-5 h-5 rounded-full bg-white text-primary text-[11px] font-black flex items-center justify-center">
          {activeFilterCount}
        </span>
      )}
      {isFilterOpen ? (
        <ChevronUp className="w-4 h-4 shrink-0 mr-0.5" />
      ) : (
        <ChevronDown className="w-4 h-4 shrink-0 mr-0.5" />
      )}
    </button>
  );
}

