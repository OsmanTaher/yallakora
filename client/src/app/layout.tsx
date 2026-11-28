import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "sonner";
import { Suspense } from "react";
import TopLoader from "@/src/components/layout/TopLoader";

const tajawal = localFont({
  src: [
    {
      path: "./fonts/Tajawal-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Tajawal-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/Tajawal-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/Tajawal-ExtraBold.ttf",
      weight: "800",
      style: "normal",
    },
  ],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#3b5575",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://yallakora.aswany.me"),
  title: {
    default: "يلاكورا | ملابس رياضية وأدوات كرة القدم",
    template: "%s | يلاكورا",
  },
  description:
    "يلاكورا - وجهتك الأولى للملابس الرياضية ومستلزمات كرة القدم. تصفح تشكيلة متكاملة من الشورتات والأحذية الرياضية والكرات والحقائب والإكسسوارات واطلب أونلاين بسهولة وتوصيل سريع.",
  keywords: [
    "يلاكورا",
    "متجر رياضي",
    "ملابس رياضية",
    "أدوات كرة قدم",
    "كرات قدم",
    "أحذية رياضية",
    "شورتات رياضية",
    "حقائب رياضية",
    "زجاجات مياه رياضية",
    "إكسسوارات رياضية",
    "منفاخات ومضخات هواء",
    "تيشيرتات أطفال",
    "شباشب رجالي",
    "تسوق رياضي أونلاين",
  ],
  alternates: {
    canonical: "/",
  },

  verification: {
    google: "SG56LKgfX5LA3jQGAVaIks0hoCdhXLe4Dr0P18r6N3k",
  },

  openGraph: {
    title: "يلاكورا | وجهتك للملابس الرياضية ومستلزمات كرة القدم",
    description:
      "تصفح واطلب أحدث الملابس الرياضية وكرات القدم والأحذية والمستلزمات الرياضية أونلاين من يلاكورا مع خدمة التوصيل السريع.",
    url: "https://yallakora.aswany.me",
    siteName: "يلاكورا",
    images: [
      {
        url: "/logo.webp",
        width: 800,
        height: 600,
        alt: "شعار يلاكورا",
      },
    ],
    locale: "ar_EG",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "يلاكورا | ملابس رياضية وأدوات كرة القدم",
    description:
      "اطلب مستلزماتك الرياضية وكرات القدم والأحذية والملابس الرياضية أونلاين من يلاكورا بأفضل الأسعار وأسرع توصيل.",
    images: ["/logo.webp"],
  },

  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/logo.webp",
    shortcut: "/logo.webp",
    apple: "/logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth">
      <body
        className={`${tajawal.className} bg-lightBg text-gray-800 min-h-screen flex flex-col`}
      >
        <Suspense fallback={null}>
          <TopLoader />
        </Suspense>
        {children}
        <Toaster position="bottom-left" richColors dir="rtl" />
      </body>
    </html>
  );
}