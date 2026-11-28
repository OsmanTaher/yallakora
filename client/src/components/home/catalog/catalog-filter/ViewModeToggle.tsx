"use client";

import { LayoutGrid, List } from "lucide-react";
import { ViewModeToggleProps } from "./types";

interface ExtendedViewModeToggleProps extends ViewModeToggleProps {
  showMobileDivider?: boolean;
}

export default function ViewModeToggle({
  viewMode,
  onToggleViewMode,
  showMobileDivider = true,
}: ExtendedViewModeToggleProps) {
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {showMobileDivider && (
        <div className="block md:hidden h-5 w-px bg-border/80 mx-1" />
      )}

      <button
        type="button"
        onClick={() => onToggleViewMode("grid")}
        aria-label="عرض شبكي"
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition border active:scale-95 cursor-pointer ${
          viewMode === "grid"
            ? "bg-primary/10 border-primary text-primary shadow-2xs font-bold"
            : "bg-white border-border text-muted hover:text-heading hover:bg-gray-50"
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => onToggleViewMode("list")}
        aria-label="عرض طولي"
        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition border active:scale-95 cursor-pointer ${
          viewMode === "list"
            ? "bg-primary/10 border-primary text-primary shadow-2xs font-bold"
            : "bg-white border-border text-muted hover:text-heading hover:bg-gray-50"
        }`}
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  );
}

