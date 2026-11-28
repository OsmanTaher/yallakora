"use client";

import { RotateCcw } from "lucide-react";
import FilterToggleButton from "./FilterToggleButton";
import SortPills from "./SortPills";
import {
  SortOption,
} from "@/src/constants/filters";

interface MobileFilterBarProps {
  isFilterOpen: boolean;
  activeFilterCount: number;
  onToggleFilterOpen: () => void;
  sortBy: SortOption;
  onSelectSort: (sort: SortOption) => void;
  onToggleSort: (sort: "price-desc" | "price-asc") => void;
  onResetAllFilters: () => void;
}

export function MobileFilterHeader({
  isFilterOpen,
  activeFilterCount,
  onToggleFilterOpen,
}: Pick<
  MobileFilterBarProps,
  | "isFilterOpen"
  | "activeFilterCount"
  | "onToggleFilterOpen"
  | "sortBy"
  | "onSelectSort"
  | "onToggleSort"
>) {
  return (
    <div className="flex md:hidden items-center gap-2 flex-1 min-w-0">
      <FilterToggleButton
        isFilterOpen={isFilterOpen}
        activeFilterCount={activeFilterCount}
        onToggleFilterOpen={onToggleFilterOpen}
        variant="mobile"
      />
    </div>
  );
}

export function MobileFilterSubBar({
  isFilterOpen,
  activeFilterCount,
  sortBy,
  onToggleSort,
  onResetAllFilters,
}: Omit<MobileFilterBarProps, "onToggleFilterOpen" | "onSelectSort">) {
  if (!isFilterOpen) return null;

  return (
    <div className="flex md:hidden relative bg-white rounded-2xl border border-border/80 p-2 shadow-xs mt-2 items-center gap-2 overflow-x-auto no-scrollbar animate-in slide-in-from-top-1 duration-200">
      <div className="absolute -top-1.5 right-6 w-3 h-3 bg-white border-t border-r border-border/80 -rotate-45" />

      <SortPills
        sortBy={sortBy}
        onToggleSort={onToggleSort}
        variant="mobile"
      />

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={onResetAllFilters}
          className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-danger hover:bg-danger-light flex items-center gap-1 shrink-0 transition"
        >
          <RotateCcw className="w-3 h-3" />
          <span>إلغاء</span>
        </button>
      )}
    </div>
  );
}
