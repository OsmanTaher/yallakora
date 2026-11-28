import {
  LayoutGrid,
  Sparkles,
  Dumbbell,
  Wind,
  Droplets,
  Trophy,
  Waves,
  Footprints,
  Activity,
  Backpack,
  Shirt,
  LucideIcon,
} from "lucide-react";

export const CATEGORIES: string[] = [
  "شورتات رياضية",
  "أحذية رياضية",
  "كرات قدم",
  "حقائب رياضية",
  "زجاجات مياه رياضية",
  "إكسسوارات رياضية",
  "منفاخات ومضخات هواء",
  "تيشيرتات أطفال",
  "شباشب رجالي",
];

export const CATEGORY_LABELS: Record<string, string> = {
  shorts: "شورتات رياضية",
  "sports-shorts": "شورتات رياضية",
  "شورتات رياضية": "شورتات رياضية",
  شورتات: "شورتات رياضية",

  shoes: "أحذية رياضية",
  "sports-shoes": "أحذية رياضية",
  "أحذية رياضية": "أحذية رياضية",
  "احذية رياضية": "أحذية رياضية",

  footballs: "كرات قدم",
  football: "كرات قدم",
  "كرات قدم": "كرات قدم",
  "كرة قدم": "كرات قدم",

  "sports-bags": "حقائب رياضية",
  sportsbag: "حقائب رياضية",
  bags: "حقائب رياضية",
  "حقائب رياضية": "حقائب رياضية",
  "شنط رياضية": "حقائب رياضية",

  "water-bottles": "زجاجات مياه رياضية",
  bottles: "زجاجات مياه رياضية",
  "زجاجات مياه رياضية": "زجاجات مياه رياضية",
  "زجاجات مياه": "زجاجات مياه رياضية",

  accessories: "إكسسوارات رياضية",
  "sports-accessories": "إكسسوارات رياضية",
  "إكسسوارات رياضية": "إكسسوارات رياضية",
  "اكسسوارات رياضية": "إكسسوارات رياضية",

  "pumps-and-blowers": "منفاخات ومضخات هواء",
  "blowers-pumps": "منفاخات ومضخات هواء",
  "air-pumps": "منفاخات ومضخات هواء",
  "منفاخات ومضخات هواء": "منفاخات ومضخات هواء",
  "منفاخات و مضخات هواء": "منفاخات ومضخات هواء",
  "منفخات ومضخات": "منفاخات ومضخات هواء",

  "kids-t-shirts": "تيشيرتات أطفال",
  "kids-tshirts": "تيشيرتات أطفال",
  "t-shirt4children": "تيشيرتات أطفال",
  "تيشيرتات أطفال": "تيشيرتات أطفال",
  "تيشيرتات اطفال": "تيشيرتات أطفال",
  "تي شيرتات أطفال": "تيشيرتات أطفال",
  "تشرتات أطفال": "تيشيرتات أطفال",

  "men-slippers": "شباشب رجالي",
  slippers: "شباشب رجالي",
  "شباشب رجالي": "شباشب رجالي",
  "سليبر رجالي": "شباشب رجالي",
};

export const CATEGORY_TABS: CategoryTabItem[] = [
  { id: "all", label: "جميع المنتجات", icon: LayoutGrid },
  { id: "latest", label: "أحدث المنتجات", icon: Sparkles },
  { id: "شورتات رياضية", label: "شورتات رياضية", icon: Activity },
  { id: "أحذية رياضية", label: "أحذية رياضية", icon: Footprints },
  { id: "كرات قدم", label: "كرات قدم", icon: Trophy },
  { id: "حقائب رياضية", label: "حقائب رياضية", icon: Backpack },
  { id: "زجاجات مياه رياضية", label: "زجاجات مياه رياضية", icon: Droplets },
  { id: "إكسسوارات رياضية", label: "إكسسوارات رياضية", icon: Dumbbell },
  { id: "منفاخات ومضخات هواء", label: "منفاخات ومضخات هواء", icon: Wind },
  { id: "تيشيرتات أطفال", label: "تيشيرتات أطفال", icon: Shirt },
  { id: "شباشب رجالي", label: "شباشب رجالي", icon: Waves },
];

export function getCategoryLabel(slug: string): string {
  if (!slug) return "";
  const trimmed = slug.trim();
  return (
    CATEGORY_LABELS[trimmed] ||
    CATEGORY_LABELS[trimmed.toLowerCase()] ||
    trimmed
  );
}

export interface CategoryTabItem {
  id: string;
  label: string;
  icon: LucideIcon | null;
}
