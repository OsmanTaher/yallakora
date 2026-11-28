import { CartProvider } from "@/src/context/CartContext";
import Footer from "@/src/components/layout/Footer";
import { AuthProvider } from "@/src/context/AuthContext";

export default function ShopLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <Footer />
      </CartProvider>
    </AuthProvider>
  );
}
