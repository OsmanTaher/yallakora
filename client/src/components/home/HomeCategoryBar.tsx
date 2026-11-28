"use client";

import Link from "next/link";
import { CATEGORIES, getCategoryLabel } from "@/src/constants/categories";

interface HomeCategoryBarProps {
  currentCategory: string | null;
  onSelectCategory?: (category: string | null) => void;
  basePath?: string;
}

export default function HomeCategoryBar({
  currentCategory,
  onSelectCategory,
  basePath = "/",
}: HomeCategoryBarProps) {
  const isAll = !currentCategory || currentCategory === "all";
  const isLatest = currentCategory === "latest";

  const cleanBase =
    basePath.endsWith("/") && basePath.length > 1
      ? basePath.slice(0, -1)
      : basePath;

  const getHref = (cat: string | null) => {
    if (!cat || cat === "all") return cleanBase;
    const separator = cleanBase.includes("?") ? "&" : "?";
    return `${cleanBase}${separator}category=${encodeURIComponent(cat)}`;
  };

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    cat: string | null,
  ) => {
    if (onSelectCategory) {
      e.preventDefault();
      onSelectCategory(cat);
    }
  };

  return (
    <div className="mb-6 overflow-x-auto no-scrollbar py-2" dir="rtl">
      <div className="flex items-center gap-2">
        <Link
          href={getHref(null)}
          onClick={(e) => handleClick(e, null)}
          className={`shrink-0 px-4 py-2 rounded-2xl text-xs md:text-sm font-extrabold transition-all duration-150 ${
            isAll
              ? "bg-primary text-white shadow-xs"
              : "bg-white text-heading border border-border-subtle hover:bg-gray-50"
          }`}
        >
          جميع المنتجات
        </Link>

        <Link
          href={getHref("latest")}
          onClick={(e) => handleClick(e, "latest")}
          className={`shrink-0 px-4 py-2 rounded-2xl text-xs md:text-sm font-extrabold transition-all duration-150 ${
            isLatest
              ? "bg-primary text-white shadow-xs"
              : "bg-white text-heading border border-border-subtle hover:bg-gray-50"
          }`}
        >
          أحدث المنتجات
        </Link>

        {CATEGORIES.map((cat) => {
          const isActive = currentCategory === cat;
          return (
            <Link
              key={cat}
              href={getHref(cat)}
              onClick={(e) => handleClick(e, cat)}
              className={`shrink-0 px-4 py-2 rounded-2xl text-xs md:text-sm font-extrabold transition-all duration-150 ${
                isActive
                  ? "bg-primary text-white shadow-xs"
                  : "bg-white text-heading border border-border-subtle hover:bg-gray-50"
              }`}
            >
              {getCategoryLabel(cat)}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
