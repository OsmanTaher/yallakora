
import Image from "next/image";
import { ShoppingBag } from "lucide-react";

interface CatalogHeaderProps {
  title: string;
  subtitle?: string;
  canResetFilter: boolean;
  onResetFilter: () => void;
}

export default function CatalogHeader({
  title,
  subtitle,
  canResetFilter,
  onResetFilter,
}: CatalogHeaderProps) {
  return (
    <div className="relative mb-5 flex justify-between items-start gap-4 overflow-hidden rounded-2xl sm:min-h-[120px] sm:p-5 sm:border sm:border-border-subtle sm:shadow-sm">
      <div className="absolute inset-0 hidden sm:block">
        <Image
          src="/banner.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 1200px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 min-w-0">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-primary fill-primary/15 shrink-0" />
          <h1 className="text-xl md:text-2xl font-black text-heading">
            {title}
          </h1>
        </div>

        <span className="text-xs md:text-sm text-muted font-medium block mt-1">
          {subtitle || "تصفح مجموعتنا الكاملة من المنتجات الرياضية واطلب ما يناسبك ليصلك حتى باب المنزل"}
        </span>
      </div>

      {canResetFilter && (
        <button
          type="button"
          onClick={onResetFilter}
          className="relative z-10 shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-primary bg-primary-light hover:bg-primary-subtle border border-primary/25 rounded-full transition-all duration-150 active:scale-95 shadow-xs cursor-pointer"
        >
          <span>الكل</span>
          <span className="w-4 h-4 flex items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] leading-none">
            ✕
          </span>
        </button>
      )}
    </div>
  );
}
