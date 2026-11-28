export const RAW_AUTHORS: string[] = [
  "ابن حزم الأندلسي",
  "إبن تيمية",
  "ابن قيم الجوزية",
  "ابن تيمية",
  "ابن حجر العسقلاني",
  "محمد بن إسماعيل البخاري",
  "عبد الرحمن بن ناصر السعدي",
  "يحيى بن شرف النووي",
  "محمد بن صالح العثيمين",
  "ابن رجب الحنبلي",
  "ابن قدامة المقدسي",
  "الإمام الذهبي",
  "أبو بكر الجزائري",
  "أبو إسحاق الشاطبي",
  "ابن رشد",
  "ابن كثير",
  "ياسر البرهامي",
  "الإمام الطبري",
  "أبو داود السجستاني",
  "أحمد بن شعيب النسائي",
  "الإمام القرطبي",
  "جلال الدين السيوطي",
  "موسى العازمي",
  "الترمذي",
  "محمد حشمت",
  "محمود شاكر",
  "طرفة بن العبد",
  "الحريري",
  "إبن القيم",
  "الشريف المرتضى",
  "الإمام الشافعي",
  "أبو العتاهية",
  "إبراهيم السكران",
  "زهير بن أبي سلمى",
];

export const AUTHORS_LIST: string[] = Array.from(new Set(RAW_AUTHORS));

export const PUBLISHERS_LIST: string[] = [
  "دار عصير الكتب",
  "نهضة مصر",
  "دار الحديث",
  "الدار المصرية اللبنانية",
  "الهيئة العامة للمنتج",
  "دار الرواق",
  "دار دون",
  "دار السلام",
  "دار الفكر العربي",
  "دار الشروق",
  "دار المعارف",
  "دار الآفاق العربية",
  "دار شراقة",
  "دار ابن حزم",
  "مؤسسة الرسالة",
  "دار ابن الجوزي",
  "دار المعالي",
];

export type SortOption = "price-desc" | "price-asc" | null;
export type ViewMode = "grid" | "list";

/**
 * دالة تطبيع النصوص العربية للمقارنة الذكية
 * تزيل التشكيل وتوحد الهمزات والتاء المربوطة والألف المقصورة
 */
export function normalizeArabic(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/**
 * فحص تطابق اسم المؤلف بذكاء مع دعم الاختلافات الإملائية
 */
export function matchAuthor(
  bookAuthor: string | null | undefined,
  targetAuthor: string,
): boolean {
  if (!bookAuthor || !targetAuthor) return false;
  const normBook = normalizeArabic(bookAuthor);
  const normTarget = normalizeArabic(targetAuthor);

  if (normBook === normTarget) return true;
  if (normBook.includes(normTarget) || normTarget.includes(normBook))
    return true;

  if (normTarget.includes("تيميه") && normBook.includes("تيميه")) return true;
  if (normTarget.includes("القيم") && normBook.includes("القيم")) return true;

  return false;
}

/**
 * فحص تطابق اسم دار النشر
 */
export function matchPublisher(
  bookPublisher: string | null | undefined,
  targetPublisher: string,
): boolean {
  if (!bookPublisher || !targetPublisher) return false;
  const normBook = normalizeArabic(bookPublisher);
  const normTarget = normalizeArabic(targetPublisher);

  if (normBook === normTarget) return true;
  return normBook.includes(normTarget) || normTarget.includes(normBook);
}
