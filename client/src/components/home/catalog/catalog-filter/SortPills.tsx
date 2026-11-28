"use client";

import { ArrowUp, ArrowDown } from "lucide-react";
import { SortPillsProps } from "./types";

export default function SortPills({
  sortBy,
  onToggleSort,
  variant = "desktop",
}: SortPillsProps) {
  const isMobile = variant === "mobile";

  const buttonBaseClass = isMobile
    ? "px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 flex items-center gap-1 transition active:scale-95 cursor-pointer border"
    : "px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition active:scale-95 cursor-pointer border";

  return (
    <>
      <button
        type="button"
        onClick={() => onToggleSort("price-desc")}
        className={`${buttonBaseClass} ${
          sortBy === "price-desc"
            ? "bg-primary text-white border-primary shadow-xs"
            : "bg-white text-heading border-border hover:bg-surface-hover"
        }`}
      >
        <ArrowUp
          className={`w-3.5 h-3.5 ${
            sortBy === "price-desc"
              ? "text-white"
              : isMobile
                ? "text-emerald-600"
                : "text-primary"
          }`}
        />
        <span>أعلى سعر</span>
      </button>

      <button
        type="button"
        onClick={() => onToggleSort("price-asc")}
        className={`${buttonBaseClass} ${
          sortBy === "price-asc"
            ? "bg-primary text-white border-primary shadow-xs"
            : "bg-white text-heading border-border hover:bg-surface-hover"
        }`}
      >
        <ArrowDown
          className={`w-3.5 h-3.5 ${
            sortBy === "price-asc"
              ? "text-white"
              : isMobile
                ? "text-blue-600"
                : "text-primary"
          }`}
        />
        <span>أقل سعر</span>
      </button>
    </>
  );
}

