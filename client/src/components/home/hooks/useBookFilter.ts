"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { Product } from "@/src/types";
import { CATEGORIES, getCategoryLabel } from "@/src/constants/categories";
import {
  SortOption,
  ViewMode,
} from "@/src/constants/filters";

const LATEST_CATEGORY = "latest";
const ALL_CATEGORY = "all";
const LATEST_ITEMS_PER_PAGE = 6;

export interface UseBookFilterProps {
  initialProducts: Product[];
  initialCategory?: string | null;
  basePath?: string;
}

export function useBookFilter({
  initialProducts,
  initialCategory,
  basePath,
}: UseBookFilterProps) {
  const [currentCategory, setCurrentCategory] = useState<string | null>(() => {
    if (!initialCategory || initialCategory === ALL_CATEGORY) return null;
    return initialCategory;
  });

  const [latestPage, setLatestPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<SortOption>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null);
  const [selectedPublisher, setSelectedPublisher] = useState<string | null>(
    null,
  );
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(true);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("category")?.trim() || null;
      const page = Math.max(
        1,
        Number.parseInt(params.get("page") || "1", 10) || 1,
      );
      const sort = params.get("sort")?.trim() as SortOption;
      const author = params.get("author")?.trim() || null;
      const publisher = params.get("publisher")?.trim() || null;

      setCurrentCategory(!cat || cat === ALL_CATEGORY ? null : cat);
      setLatestPage(page);
      if (sort === "price-desc" || sort === "price-asc") {
        setSortBy(sort);
      } else {
        setSortBy(null);
      }
      setSelectedAuthor(author);
      setSelectedPublisher(publisher);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const [prevInitialCategory, setPrevInitialCategory] =
    useState(initialCategory);
  if (initialCategory !== prevInitialCategory) {
    setPrevInitialCategory(initialCategory);
    setCurrentCategory(
      !initialCategory || initialCategory === ALL_CATEGORY
        ? null
        : initialCategory,
    );
  }

  const getBasePath = useCallback(() => {
    if (basePath) return basePath;
    if (typeof window !== "undefined") {
      const pathname = window.location.pathname;
      return pathname.startsWith("/products") ? "/products" : "/";
    }
    return "/";
  }, [basePath]);

  const updateUrl = useCallback(
    (
      cat: string | null,
      sort: SortOption,
      author: string | null,
      publisher: string | null,
    ) => {
      if (typeof window === "undefined") return;

      const path = getBasePath();
      const params = new URLSearchParams();
      if (cat && cat !== ALL_CATEGORY) {
        params.set("category", cat);
      }
      if (sort) {
        params.set("sort", sort);
      }
      if (author) {
        params.set("author", author);
      }
      if (publisher) {
        params.set("publisher", publisher);
      }

      const queryString = params.toString();
      const nextUrl = queryString ? `${path}?${queryString}` : path;
      window.history.pushState(null, "", nextUrl);
    },
    [getBasePath],
  );

  const selectCategory = useCallback(
    (category: string | null) => {
      const normalized =
        !category || category === ALL_CATEGORY ? null : category.trim();
      setCurrentCategory(normalized);
      setLatestPage(1);
      updateUrl(normalized, sortBy, selectedAuthor, selectedPublisher);
    },
    [sortBy, selectedAuthor, selectedPublisher, updateUrl],
  );

  const handleSelectSort = useCallback(
    (newSort: SortOption) => {
      setSortBy(newSort);
      updateUrl(currentCategory, newSort, selectedAuthor, selectedPublisher);
    },
    [currentCategory, selectedAuthor, selectedPublisher, updateUrl],
  );

  const handleSelectAuthor = useCallback(
    (author: string | null) => {
      const nextAuthor = author ? author.trim() : null;
      setSelectedAuthor(nextAuthor);
      updateUrl(currentCategory, sortBy, nextAuthor, selectedPublisher);
    },
    [currentCategory, sortBy, selectedPublisher, updateUrl],
  );

  const handleSelectPublisher = useCallback(
    (publisher: string | null) => {
      const nextPublisher = publisher ? publisher.trim() : null;
      setSelectedPublisher(nextPublisher);
      updateUrl(currentCategory, sortBy, selectedAuthor, nextPublisher);
    },
    [currentCategory, sortBy, selectedAuthor, updateUrl],
  );

  const resetAllFilters = useCallback(() => {
    setCurrentCategory(null);
    setSortBy(null);
    setSelectedAuthor(null);
    setSelectedPublisher(null);
    setLatestPage(1);
    if (typeof window !== "undefined") {
      const path = getBasePath();
      window.history.pushState(null, "", path);
    }
  }, [getBasePath]);

  const resetCategoryOnly = useCallback(() => {
    selectCategory(null);
  }, [selectCategory]);

  const loadMoreLatest = useCallback(() => {
    setLatestPage((prev) => prev + 1);
  }, []);

  const isLatestBooks = currentCategory === LATEST_CATEGORY;
  const isAllBooks = !currentCategory || currentCategory === ALL_CATEGORY;

  const displayedProducts = useMemo(() => {
    let result = initialProducts;

    if (isLatestBooks) {
      result = result
        .filter((product) => product.quantity > 0)
        .sort((a, b) => {
          const discountA =
            a.oldPrice && a.oldPrice > a.price ? a.oldPrice - a.price : 0;
          const discountB =
            b.oldPrice && b.oldPrice > b.price ? b.oldPrice - b.price : 0;

          return (
            discountB - discountA ||
            a.price - b.price ||
            a.quantity - b.quantity
          );
        });
    } else if (currentCategory && !isAllBooks) {
      result = result.filter(
        (p) => (p.category ?? "").trim() === currentCategory,
      );
    }

    if (sortBy === "price-desc") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === "price-asc") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    return result;
  }, [initialProducts, currentCategory, isLatestBooks, isAllBooks, sortBy]);

  const categoriesWithProducts = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set([
        ...CATEGORIES,
        ...displayedProducts.map((p) => p.category?.trim()),
      ]),
    ).filter((category): category is string => Boolean(category));

    return uniqueCategories
      .map((category) => {
        let products = displayedProducts.filter(
          (p) => p.category?.trim() === category,
        );

        if (sortBy === "price-desc") {
          products = [...products].sort((a, b) => b.price - a.price);
        } else if (sortBy === "price-asc") {
          products = [...products].sort((a, b) => a.price - b.price);
        }

        return {
          slug: category,
          name: getCategoryLabel(category),
          products,
        };
      })
      .filter((group) => group.products.length > 0);
  }, [displayedProducts, sortBy]);

  const latestProductsByCategory = useMemo(() => {
    if (!isLatestBooks) return categoriesWithProducts;
    return categoriesWithProducts.map((group) => ({
      ...group,
      products: group.products.slice(0, latestPage * LATEST_ITEMS_PER_PAGE),
    }));
  }, [isLatestBooks, categoriesWithProducts, latestPage]);

  const hasMoreLatestBooks = useMemo(() => {
    if (!isLatestBooks) return false;
    return categoriesWithProducts.some(
      (group) => group.products.length > latestPage * LATEST_ITEMS_PER_PAGE,
    );
  }, [isLatestBooks, categoriesWithProducts, latestPage]);

  const title = useMemo(() => {
    if (isLatestBooks) return "أحدث المنتجات";
    if (isAllBooks) return "جميع المنتجات";
    if (currentCategory) return `قسم: ${getCategoryLabel(currentCategory)}`;
    return "منتجات يلاكورا الرياضية";
  }, [isLatestBooks, isAllBooks, currentCategory]);

  const activeFilterCount =
    (selectedAuthor ? 1 : 0) + (selectedPublisher ? 1 : 0) + (sortBy ? 1 : 0);

  const canResetFilter = Boolean(
    (currentCategory && currentCategory !== LATEST_CATEGORY) ||
    selectedAuthor ||
    selectedPublisher ||
    sortBy,
  );

  return {
    currentCategory,
    isLatestBooks,
    isAllBooks,
    title,
    canResetFilter,
    activeFilterCount,
    displayedProducts,
    categoriesWithProducts,
    latestProductsByCategory,
    hasMoreLatestBooks,
    latestPage,
    sortBy,
    setSortBy: handleSelectSort,
    selectedAuthor,
    setSelectedAuthor: handleSelectAuthor,
    selectedPublisher,
    setSelectedPublisher: handleSelectPublisher,
    viewMode,
    setViewMode,
    isFilterOpen,
    setIsFilterOpen,
    selectCategory,
    resetFilter: resetCategoryOnly,
    resetAllFilters,
    loadMoreLatest,
  };
}
