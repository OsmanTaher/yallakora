import { Metadata } from "next";
import { redirect } from "next/navigation";
import Header from "@/src/components/layout/Header";
import CheckoutForm from "@/src/components/cart/CheckoutForm";
import QuickServicesBar from "@/src/components/home/QuickServicesBar";
import MobileCheckoutFloatingButton from "@/src/components/cart/MobileCheckoutFloatingButton";
import HomeCatalog from "@/src/components/home/HomeCatalog";
import { fetchCatalogBooks } from "@/src/lib/api/booksApi";

export const metadata: Metadata = {
  title: "كتالوج المنتجات | يلاكورا",
  description:
    "استعرض واطلب من كتالوج يلاكورا الشامل لأفضل الملابس الرياضية ومستلزمات كرة القدم مع توصيل سريع حتى باب المنزل.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const requestedCategory = params.category?.trim();

  if (requestedCategory === "all") {
    redirect("/products");
  }

  const allProducts = await fetchCatalogBooks();

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-6" dir="rtl">
        <HomeCatalog
          initialProducts={allProducts}
          initialCategory={requestedCategory || null}
          sidebar={<CheckoutForm />}
          basePath="/products"
          catalogTitle="كتالوج المنتجات"
          catalogSubtitle="استعرض جميع المنتجات الرياضية ومستلزمات كرة القدم في يلاكورا واطلب بسهولة"
        />
      </main>
      <QuickServicesBar />
      <MobileCheckoutFloatingButton />
    </>
  );
}
