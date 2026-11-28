"use client";

import {useRef, useEffect, useCallback } from "react";
import { SortOption } from "@/src/constants/filters";

interface UseCatalogFiltersProps {
  sortBy: SortOption;
  onSelectSort: (sort: SortOption) => void;
}

export function useCatalogFilters({
  sortBy,
  onSelectSort,
}: UseCatalogFiltersProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleSort = useCallback(
    (targetSort: "price-desc" | "price-asc") => {
      if (sortBy === targetSort) {
        onSelectSort(null);
      } else {
        onSelectSort(targetSort);
      }
    },
    [sortBy, onSelectSort],
  );

  return {
    containerRef,
    toggleSort,
  };
}
