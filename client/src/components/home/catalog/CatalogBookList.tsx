import ProductCard from "@/src/components/product/ProductCard";
import ProductListCard from "@/src/components/product/ProductListCard";
import { Product } from "@/src/types";
import { ViewMode } from "@/src/constants/filters";

interface CategoryGroup {
  slug: string;
  name: string;
  products: Product[];
}

interface CatalogBookListProps {
  hasProducts: boolean;
  isLatestBooks: boolean;
  showCategoryHeaders: boolean;
  categoryGroups: CategoryGroup[];
  viewMode?: ViewMode;
  onResetFilters?: () => void;
}

export default function CatalogBookList({
  hasProducts,
  isLatestBooks,
  showCategoryHeaders,
  categoryGroups,
  viewMode = "grid",
  onResetFilters,
}: CatalogBookListProps) {
  if (!hasProducts) {
    return (
      <div className="text-center py-16 bg-white rounded-3xl border border-border-subtle p-6 flex flex-col items-center justify-center gap-3">
        <p className="text-muted-light font-bold text-sm">
          لا توجد منتجات تطابق معايير التصفية والبحث المحددة.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 bg-primary-light hover:bg-primary-subtle text-primary border border-primary/20 rounded-xl text-xs font-black transition active:scale-95 cursor-pointer shadow-xs"
          >
            إعادة تعيين التصفية وعرض كل المنتجات
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {categoryGroups.map((group) => (
        <section key={group.slug}>
          {showCategoryHeaders && (
            <h2 className="mb-4 border-r-4 border-primary pr-3 text-lg font-black text-heading">
              {group.name} ({group.products.length})
            </h2>
          )}

          {viewMode === "list" ? (
            <div className="flex flex-col gap-3.5">
              {group.products.map((product) => (
                <ProductListCard
                  key={product.id}
                  product={product}
                  showStockBadge={isLatestBooks}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-4 md:gap-5 items-stretch">
              {group.products.map((product) => (
                <div
                  key={product.id}
                  className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.85rem)] flex flex-col"
                >
                  <ProductCard
                    product={product}
                    showStockBadge={isLatestBooks}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
