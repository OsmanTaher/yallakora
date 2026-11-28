"use client";

import { useCatalogFilters } from "./catalog-filter/useCatalogFilters";
import DesktopFilterBar from "./catalog-filter/DesktopFilterBar";
import {
  MobileFilterHeader,
  MobileFilterSubBar,
} from "./catalog-filter/MobileFilterBar";
import ViewModeToggle from "./catalog-filter/ViewModeToggle";
import { CatalogFilterBarProps } from "./catalog-filter/types";

export default function CatalogFilterBar({
  sortBy,
  onSelectSort,

  viewMode,
  onToggleViewMode,
  isFilterOpen,
  onToggleFilterOpen,
  activeFilterCount,
  onResetAllFilters,
}: CatalogFilterBarProps) {
  const {
    containerRef,
    toggleSort,
  } = useCatalogFilters({
    sortBy,
    onSelectSort,
  });

  return (
    <div ref={containerRef} className="mb-6 relative" dir="rtl">
      <div className="bg-white rounded-2xl border border-border/80 p-2 sm:px-4 sm:py-2.5 flex items-center justify-between shadow-2xs gap-2">
        <DesktopFilterBar
          isFilterOpen={isFilterOpen}
          activeFilterCount={activeFilterCount}
          onToggleFilterOpen={onToggleFilterOpen}
          sortBy={sortBy}
          onToggleSort={toggleSort}
          onResetAllFilters={onResetAllFilters}
        />

        <MobileFilterHeader
          isFilterOpen={isFilterOpen}
          activeFilterCount={activeFilterCount}
          onToggleFilterOpen={onToggleFilterOpen}
          sortBy={sortBy}
          onSelectSort={onSelectSort}
          onToggleSort={toggleSort}
        />

        <ViewModeToggle
          viewMode={viewMode}
          onToggleViewMode={onToggleViewMode}
        />
      </div>

      <MobileFilterSubBar
        isFilterOpen={isFilterOpen}
        activeFilterCount={activeFilterCount}
        sortBy={sortBy}
        onToggleSort={toggleSort}
        onResetAllFilters={onResetAllFilters}
      />
    </div>
  );
}
