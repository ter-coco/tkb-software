import { BedDouble, ScanFace, ShoppingCart, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  pos: ShoppingCart,
  facescan: ScanFace,
  hotel: BedDouble,
};

/** ไอคอนประจำโปรแกรม (โปรแกรมใหม่ที่ยังไม่มีไอคอนใช้รถเข็นไปก่อน) */
export function ProgramIcon({ slug, className }: { slug: string; className?: string }) {
  if (slug === "engineering") {
    // โลโก้จริงของแอป tkb-engineering (shared/nav.js LOGO) — ใช้ currentColor แทนสีตายตัว
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className={className}>
        <path d="M3 20h18M6 20v-6h12v6M9 14V4h6v10" />
      </svg>
    );
  }
  const Icon = icons[slug] ?? ShoppingCart;
  return <Icon aria-hidden="true" className={className} />;
}
