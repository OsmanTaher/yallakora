"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/src/types";
import { getCategoryLabel } from "@/src/constants/categories";
import { useCart } from "@/src/context/CartContext";

interface ProductListCardProps {
  product: Product;
  showStockBadge?: boolean;
}

export default function ProductListCard({
  product,
  showStockBadge = false,
}: ProductListCardProps) {
  const isAvailable = product.quantity > 0;
  const [imgError, setImgError] = useState(false);
  const { cart, addToCart, updateQuantity, removeFromCart } = useCart();

  const cartItem = cart.find((item) => item.id === product.id);
  const currentQty = cartItem ? cartItem.cartQuantity : 0;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImgError(false);
  }, [product.image]);

  const handleIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable || currentQty >= product.quantity) return;

    if (currentQty === 0) {
      addToCart(product, 1);
    } else {
      updateQuantity(product.id, currentQty + 1);
    }
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (currentQty <= 0) return;

    if (currentQty === 1) {
      removeFromCart(product.id);
    } else {
      updateQuantity(product.id, currentQty - 1);
    }
  };

  return (
    <div className="group flex flex-row items-center justify-between overflow-hidden rounded-2xl bg-white border border-border-subtle shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-200 p-3 sm:p-4 gap-3 sm:gap-4 w-full">
      <Link
        href={`/products/${product.code}`}
        className="relative w-20 sm:w-28 aspect-3/4 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-border/50"
      >
        {!imgError && product.image?.trim() ? (
          <Image
            src={product.image}
            alt={product.title}
            loading="lazy"
            fill
            sizes="120px"
            className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary-light/70">
            <span className="text-3xl font-black text-primary/40 select-none">
              ؟
            </span>
          </div>
        )}

        {!isAvailable && (
          <span className="absolute inset-0 m-auto flex items-center justify-center bg-black/60 text-white font-extrabold text-[11px] rounded-lg p-1 text-center z-10">
            نفد
          </span>
        )}
      </Link>

      <div className="flex-1 flex flex-col justify-between min-w-0" dir="rtl">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-full bg-primary-light px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-primary">
              {getCategoryLabel(product.category)}
            </span>

            {showStockBadge && product.quantity <= 15 && (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  product.quantity <= 5
                    ? "bg-[#C62828] text-white animate-pulse"
                    : "bg-[#F8ECC1] text-amber-900"
                }`}
              >
                متبقي {product.quantity}
              </span>
            )}
          </div>

          <Link href={`/products/${product.code}`}>
            <h3 className="text-sm sm:text-base font-extrabold text-heading line-clamp-2 leading-snug group-hover:text-primary transition-colors">
              {product.title}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-gray-50">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base sm:text-lg font-black text-primary">
              {product.price}
            </span>
            <span className="text-xs font-bold text-muted">ج</span>
            {product.oldPrice && (
              <span className="text-xs line-through text-gray-400 mr-1">
                {product.oldPrice} ج
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 bg-surface-soft border border-border/80 rounded-xl p-0.5 shrink-0">
            <button
              type="button"
              onClick={handleIncrease}
              disabled={!isAvailable || currentQty >= product.quantity}
              aria-label="زيادة الكمية"
              className="w-7 h-7 rounded-lg bg-primary hover:bg-primary-hover disabled:bg-primary/40 text-white font-bold text-sm flex items-center justify-center transition active:scale-95 disabled:cursor-not-allowed cursor-pointer shadow-2xs select-none"
            >
              +
            </button>

            <span className="w-7 text-center font-extrabold text-xs text-body select-none">
              {currentQty}
            </span>

            <button
              type="button"
              onClick={handleDecrease}
              disabled={currentQty === 0}
              aria-label="إنقاص الكمية"
              className="w-7 h-7 rounded-lg bg-primary hover:bg-primary-hover disabled:bg-primary/40 text-white font-bold text-sm flex items-center justify-center transition active:scale-95 disabled:cursor-not-allowed cursor-pointer shadow-2xs select-none"
            >
              -
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
