"use client";

import { useEffect, useState } from "react";
import { Product } from "@/src/types";
import { getCategoryLabel } from "@/src/constants/categories";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";

interface RelatedBooksSectionProps {
  code: string;
  categoryLabel?: string;
}

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const apiUrl = rawApiUrl.replace(/\/api\/?$/, "");

export default function RelatedBooksSection({
  code,
  categoryLabel,
}: RelatedBooksSectionProps) {
  const [books, setBooks] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchRelatedBooks() {
      try {
        setLoading(true);
        const res = await fetch(
          `${apiUrl}/api/books/${encodeURIComponent(code)}/related`,
          {
            cache: "no-store",
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch related books");
        }

        const data = await res.json();
        const items: Product[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];

        if (isMounted) {
          setBooks(items);
        }
      } catch (error) {
        console.error("Error fetching related books:", error);
        if (isMounted) {
          setBooks([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (code) {
      fetchRelatedBooks();
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [code]);

  if (loading) {
    return (
      <section className="space-y-6 pt-4" aria-busy="true">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-xl font-bold text-slate-900">
            منتجات ذات صلة قد تعجبك
          </h3>
          <div className="h-5 w-24 bg-slate-200 rounded-full animate-pulse" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </section>
    );
  }

  if (books.length === 0) return null;

  const displayCategoryLabel =
    categoryLabel ||
    (books[0]?.category ? getCategoryLabel(books[0].category) : "");

  return (
    <section className="space-y-6 pt-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <h3 className="text-xl font-bold text-slate-900">
          منتجات ذات صلة قد تعجبك
        </h3>
        {displayCategoryLabel && (
          <span className="text-sm font-medium text-emerald-600">
            قسم {displayCategoryLabel}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {books.map((product) => (
          <ProductCard key={product.id || product.code} product={product} />
        ))}
      </div>
    </section>
  );
}
