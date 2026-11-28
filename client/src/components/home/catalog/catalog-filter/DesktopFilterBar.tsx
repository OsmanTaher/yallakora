"use client";

import { RotateCcw } from "lucide-react";
import FilterToggleButton from "./FilterToggleButton";

import SortPills from "./SortPills";

import { SortOption } from "@/src/constants/filters";

interface DesktopFilterBarProps {
  isFilterOpen: boolean;
  activeFilterCount: number;
  onToggleFilterOpen: () => void;
  sortBy: SortOption;
  onToggleSort: (sort: "price-desc" | "price-asc") => void;
  onResetAllFilters: () => void;
}

export default function DesktopFilterBar({
  isFilterOpen,
  activeFilterCount,
  onToggleFilterOpen,
  sortBy,
  onToggleSort,

  onResetAllFilters,
}: DesktopFilterBarProps) {
  return (
    <div className="hidden md:flex items-center gap-2.5 flex-wrap">
      <FilterToggleButton
        isFilterOpen={isFilterOpen}
        activeFilterCount={activeFilterCount}
        onToggleFilterOpen={onToggleFilterOpen}
        variant="desktop"
      />

      {isFilterOpen && (
        <>
          <SortPills
            sortBy={sortBy}
            onToggleSort={onToggleSort}
            variant="desktop"
          />

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetAllFilters}
              className="px-2.5 py-2 rounded-xl text-xs font-bold text-danger hover:bg-danger-light flex items-center gap-1 transition cursor-pointer"
              title="إلغاء جميع الفلاتر"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إلغاء</span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
