import { SortOption, ViewMode } from "@/src/constants/filters";


export interface FilterToggleButtonProps {
  isFilterOpen: boolean;
  activeFilterCount: number;
  onToggleFilterOpen: () => void;
  variant?: "desktop" | "mobile";
}

export interface SortPillsProps {
  sortBy: SortOption;
  onToggleSort: (sort: "price-desc" | "price-asc") => void;
  variant?: "desktop" | "mobile";
}

export interface ViewModeToggleProps {
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
}

export interface CatalogFilterBarProps {
  sortBy: SortOption;
  onSelectSort: (sort: SortOption) => void;
  viewMode: ViewMode;
  onToggleViewMode: (mode: ViewMode) => void;
  isFilterOpen: boolean;
  onToggleFilterOpen: () => void;
  activeFilterCount: number;
  onResetAllFilters: () => void;
}
