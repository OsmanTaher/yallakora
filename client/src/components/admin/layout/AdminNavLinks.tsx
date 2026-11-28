import Link from "next/link";
import {
  Package,
  ClipboardList,
  Calculator,
  BarChart3,
  Users,
} from "lucide-react";

export const ADMIN_NAV_ITEMS = [
  { name: "الكاشير", href: "/admin/cashier", icon: Calculator },
  { name: "الطلبات", href: "/admin/orders", icon: ClipboardList },
  { name: "المنتجات", href: "/admin/products", icon: Package },
  { name: "سجل العملاء", href: "/admin/users", icon: Users },
  { name: "التقارير والمبيعات", href: "/admin/orders-summary", icon: BarChart3 },
];

interface AdminNavLinksProps {
  pathname: string;
}

export default function AdminNavLinks({ pathname }: AdminNavLinksProps) {
  return (
    <nav className="hidden lg:flex items-center gap-1.5">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin/products"
            ? pathname.startsWith("/admin/products")
            : pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
              isActive
                ? "bg-white text-primary shadow-xs"
                : "text-white/90 hover:bg-white/15 hover:text-white"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
