/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, type CSSProperties } from "react";
import {
  Search,
  FileText,
  Sparkles,
  ShoppingCart,
  Truck,
  ClipboardList,
  CreditCard,
  Smartphone,
  PackageCheck,
  Headset,
  X,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  LayoutGrid,
} from "lucide-react";

interface AboutUsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const reveal = (delay: number): CSSProperties => ({
  animationDelay: `${delay}ms`,
  animationFillMode: "both",
});

const animationClass =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 motion-reduce:animate-none";

const features = [
  {
    icon: LayoutGrid,
    title: "تنوع التصنيفات",
    description:
      "استكشف تشكيلة متكاملة من كرات القدم والأحذية الرياضية والشورتات وتيشيرتات الأطفال والحقائب والإكسسوارات الرياضية.",
  },
  {
    icon: Search,
    title: "بحث وفلترة متقدمة",
    description:
      "اعثر على منتجك بسهولة من خلال البحث بالاسم أو الكود، والتصفح السريع حسب التصنيف والسعر.",
  },
  {
    icon: FileText,
    title: "تفاصيل واضحة للمنتجات",
    description:
      "تعرّف على مواصفات كل منتج وصوره الواضحة، وتابع الأسعار والخصومات وتوفّر الكمية قبل إتمام الشراء.",
  },
  {
    icon: Sparkles,
    title: "ترشيحات ذكية",
    description:
      "اكتشف منتجات رياضية ذات صلة بما تتصفحه لتُكمل تجهيزاتك للملعب أو التمرين بسهولة.",
  },
  {
    icon: ShoppingCart,
    title: "سلة مشتريات مرنة",
    description:
      "أضف منتجاتك المفضلة إلى السلة، وعدّل الكميات، وراجع تفاصيل وإجمالي طلبك بكل بساطة.",
  },
  {
    icon: Truck,
    title: "الدفع والتوصيل",
    description:
      "استفد من خيارات الدفع الإلكتروني المتاحة، مع توصيل طلباتك بسرعة وأمان حتى باب منزلك.",
  },
];

const orderingSteps = [
  {
    number: "01",
    title: "اختر منتجاتك",
    description:
      "تصفح الأقسام أو ابحث عن المنتج باسمه أو كوده، وحدد الكمية المطلوبة وأضفه إلى السلة.",
    icon: ShoppingBag,
  },
  {
    number: "02",
    title: "أكّد بيانات الطلب",
    description:
      "سجّل الدخول، وأدخل بيانات التواصل وعنوان التوصيل، ثم اختر طريقة الدفع المناسبة.",
    icon: ClipboardList,
  },
  {
    number: "03",
    title: "أكّد عملية التحويل",
    description:
      "حوّل قيمة الطلب عبر إنستاباي أو فودافون كاش، وأدخل رقم الهاتف الذي تم التحويل منه.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "تابع طلبك",
    description:
      "احتفظ برقم الطلب بعد إرساله، واستخدم خدمة تتبع الطلبات لمعرفة حالته وتفاصيله.",
    icon: PackageCheck,
  },
];

export default function AboutUsModal({ isOpen, onClose }: AboutUsModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      dir="rtl"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-us-title"
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative max-h-[92vh] overflow-y-auto text-right text-dark custom-scrollbar animate-in fade-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative overflow-hidden bg-primary-light border-b border-border-subtle px-5 sm:px-7 pt-7 pb-6 ${animationClass}`}
          style={reveal(50)}
        >
          <div className="absolute -left-12 -top-12 w-40 h-40 rounded-full bg-primary/10 blur-2xl pointer-events-none" />

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="absolute top-4 left-4 z-10 w-9 h-9 flex items-center justify-center rounded-xl bg-white text-dark border border-border hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-primary/20 shadow-sm flex items-center justify-center">
              <img src="/logo.webp" alt="Logo" />
            </div>

            <div>
              <h2
                id="about-us-title"
                className="text-xl sm:text-2xl font-black text-dark"
              >
                عن يلاكورا
              </h2>
              <p className="text-xs font-bold text-sub mt-1">
                جاهزيتك للملعب تبدأ من هنا
              </p>
            </div>
          </div>

          <p className="relative text-sm sm:text-[15px] font-semibold text-dark leading-8">
            وجهتك لاقتناء الملابس والمستلزمات الرياضية وأدوات كرة القدم، حيث
            نجمع لك تشكيلة متكاملة من الكرات والأحذية والشورتات والحقائب وزجاجات
            المياه والإكسسوارات الرياضية في مكان واحد. نوفر لك تجربة تسوق
            إلكترونية سهلة تُمكّنك من استكشاف المنتجات والتعرف على تفاصيلها
            واختيار ما يناسب تمارينك ومبارياتك، ثم طلبها لتصلك حتى باب منزلك.
          </p>
        </div>

        <div className="px-5 sm:px-7 py-6 flex flex-col gap-7">
          <section className={`${animationClass}`} style={reveal(140)}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary-light flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-black text-dark">
                  مميزات المنصة
                </h3>
                <p className="text-xs font-semibold text-sub mt-0.5">
                  كل ما تحتاجه لتجربة تسوق أسهل
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className={`group flex items-start gap-3 p-3.5 rounded-2xl bg-surface-soft border border-border-subtle hover:border-primary/30 hover:bg-primary-light/60 hover:shadow-sm transition-all duration-300 ${animationClass}`}
                    style={reveal(200 + index * 70)}
                  >
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Icon className="w-5 h-5 text-primary group-hover:text-white transition-colors" />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-dark mb-1">
                        {feature.title}
                      </h4>

                      <p className="text-xs font-semibold text-sub leading-6">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className={`${animationClass}`} style={reveal(280)}>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-primary-light flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-primary" />
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-black text-dark">
                  كيف تطلب منتجاتك؟
                </h3>
                <p className="text-xs font-semibold text-sub mt-0.5">
                  أربع خطوات بسيطة لإتمام طلبك
                </p>
              </div>
            </div>

            <div className="relative flex flex-col gap-3">
              {orderingSteps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className={`relative flex items-start gap-3 sm:gap-4 p-3.5 rounded-2xl border border-primary/10 bg-primary-light/40 hover:bg-primary-light/80 transition-colors ${animationClass}`}
                    style={reveal(350 + index * 90)}
                  >
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-primary text-white flex flex-col items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-primary">
                          {step.number}
                        </span>

                        <h4 className="text-sm font-black text-dark">
                          {step.title}
                        </h4>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-sub leading-6">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            className={`rounded-2xl border border-primary/15 bg-primary-light/50 p-4 sm:p-5 ${animationClass}`}
            style={reveal(520)}
          >
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-5 h-5 text-primary" />
              <h3 className="text-base font-black text-dark">
                تجربة تسوق أكثر سهولة
              </h3>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                "تصفح منظم وخيارات متعددة للوصول إلى المنتجات.",
                "الاطلاع على الأسعار وتفاصيل المنتجات ومدى توفرها.",
                "مراجعة السلة وإجمالي الطلب قبل تأكيده.",
                "متابعة حالة الطلب باستخدام رقم الطلب ورقم الهاتف.",
                "التواصل مع إدارة المتجر للاستفسارات والمساعدة.",
              ].map((item, index) => (
                <div key={index} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-semibold text-dark leading-6">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section
            className={`rounded-2xl border border-border bg-surface-soft p-4 sm:p-5 ${animationClass}`}
            style={reveal(600)}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-border flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-primary" />
              </div>

              <div>
                <h3 className="text-base font-black text-dark">
                  اجعل يلاكورا أقرب إليك
                </h3>
                <p className="text-xs font-semibold text-sub mt-0.5">
                  ثبّت المنصة للوصول السريع إلى متجرك
                </p>
              </div>
            </div>

            <ol className="flex flex-col gap-2 text-xs sm:text-sm font-semibold text-dark leading-6 list-decimal list-inside">
              <li>افتح الموقع من متصفحك.</li>
              <li>
                افتح قائمة المتصفح واختر
                <strong> «تثبيت التطبيق» </strong>
                أو «إضافة إلى الشاشة الرئيسية».
              </li>
              <li>أكّد التثبيت، واستمتع بالوصول السريع إلى يلاكورا.</li>
            </ol>
          </section>

          <section
            className={`flex items-center gap-3 p-3.5 rounded-2xl border border-border-subtle ${animationClass}`}
            style={reveal(680)}
          >
            <div className="w-10 h-10 shrink-0 rounded-xl bg-primary-light flex items-center justify-center">
              <Headset className="w-5 h-5 text-primary" />
            </div>

            <div>
              <h4 className="text-sm font-black text-dark">نحن هنا لمساعدتك</h4>
              <p className="text-xs font-semibold text-sub leading-5 mt-0.5">
                يمكنك التواصل مع إدارة يلاكورا عبر قنوات التواصل المتاحة بالموقع
                للاستفسار أو المساعدة.
              </p>
            </div>
          </section>

          <button
            type="button"
            onClick={onClose}
            className={`group w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-black text-sm transition-all duration-300 shadow-sm hover:shadow-md active:scale-[0.98] cursor-pointer ${animationClass}`}
            style={reveal(750)}
          >
            <span>استمتع بتجربة يلاكورا</span>
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
