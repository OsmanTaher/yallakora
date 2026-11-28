"use client";

import { useEffect, useState } from "react";
import { Product } from "@/src/types";
import ProductCard from "./ProductCard";
import ProductCardSkeleton from "./ProductCardSkeleton";

interface DiscoverMoreSectionProps {
  code: string;
}

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const apiUrl = rawApiUrl.replace(/\/api\/?$/, "");

export default function DiscoverMoreSection({
  code,
}: DiscoverMoreSectionProps) {
  const [books, setBooks] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchDiscoverBooks() {
      try {
        setLoading(true);
        const res = await fetch(
          `${apiUrl}/api/books/${encodeURIComponent(code)}/discover`,
          {
            cache: "no-store",
          }
        );

        if (!res.ok) {
          throw new Error("Failed to fetch discover books");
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
        console.error("Error fetching discover-more books:", error);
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
      fetchDiscoverBooks();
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
      <section className="space-y-6 pt-8" aria-busy="true">
        <div className="border-b border-slate-200 pb-3">
          <h3 className="text-xl font-bold text-slate-900">اكتشف المزيد</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </section>
    );
  }

  if (books.length === 0) return null;

  return (
    <section className="space-y-6 pt-8">
      <div className="border-b border-slate-200 pb-3">
        <h3 className="text-xl font-bold text-slate-900">اكتشف المزيد</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {books.map((product) => (
          <ProductCard key={product.id || product.code} product={product} />
        ))}
      </div>
    </section>
  );
}
