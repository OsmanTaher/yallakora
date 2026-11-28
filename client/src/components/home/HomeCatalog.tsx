"use client";

import { Product } from "@/src/types";
import HomeCategoryBar from "./HomeCategoryBar";
import CatalogFilterBar from "./catalog/CatalogFilterBar";
import CatalogHeader from "./catalog/CatalogHeader";
import CatalogBookList from "./catalog/CatalogBookList";
import CatalogLoadMore from "./catalog/CatalogLoadMore";
import { useBookFilter } from "./hooks/useBookFilter";

interface HomeCatalogProps {
  initialProducts: Product[];
  initialCategory: string | null;
  sidebar?: React.ReactNode;
  basePath?: string;
  catalogTitle?: string;
  catalogSubtitle?: string;
}

export default function HomeCatalog({
  initialProducts,
  initialCategory,
  sidebar,
  basePath = "/",
  catalogTitle,
  catalogSubtitle,
}: HomeCatalogProps) {
  const {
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
    sortBy,
    setSortBy,

    viewMode,
    setViewMode,
    isFilterOpen,
    setIsFilterOpen,
    selectCategory,
    resetAllFilters,
    loadMoreLatest,
  } = useBookFilter({
    initialProducts,
    initialCategory,
    basePath,
  });

  const displayTitle = catalogTitle && isAllBooks ? catalogTitle : title;

  return (
    <>
      <HomeCategoryBar
        currentCategory={currentCategory}
        onSelectCategory={selectCategory}
        basePath={basePath}
      />

      <CatalogFilterBar
        sortBy={sortBy}
        onSelectSort={setSortBy}
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
        isFilterOpen={isFilterOpen}
        onToggleFilterOpen={() => setIsFilterOpen((prev) => !prev)}
        activeFilterCount={activeFilterCount}
        onResetAllFilters={resetAllFilters}
      />

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="w-full lg:w-7/12 min-w-0">
          <CatalogHeader
            title={displayTitle}
            subtitle={catalogSubtitle}
            canResetFilter={canResetFilter}
            onResetFilter={resetAllFilters}
          />

          <CatalogBookList
            hasProducts={displayedProducts.length > 0}
            isLatestBooks={isLatestBooks}
            showCategoryHeaders={
              categoriesWithProducts.length > 1 && !isLatestBooks
            }
            categoryGroups={latestProductsByCategory}
            viewMode={viewMode}
            onResetFilters={resetAllFilters}
          />

          {hasMoreLatestBooks && (
            <CatalogLoadMore onLoadMore={loadMoreLatest} />
          )}
        </div>

        {sidebar && (
          <div className="w-full lg:w-5/12 min-w-0 lg:sticky lg:top-20 self-start">
            {sidebar}
          </div>
        )}
      </div>
    </>
  );
}
