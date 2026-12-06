import { BedDouble, DraftingCompass, ScanFace, ShoppingCart, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  pos: ShoppingCart,
  facescan: ScanFace,
  hotel: BedDouble,
  engineering: DraftingCompass,
};

/** ไอคอนประจำโปรแกรม (โปรแกรมใหม่ที่ยังไม่มีไอคอนใช้รถเข็นไปก่อน) */
export function ProgramIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? ShoppingCart;
  return <Icon aria-hidden="true" className={className} />;
}
