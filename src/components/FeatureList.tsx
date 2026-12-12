import Link from "next/link";
import {
  BadgeCheck,
  BarChart3,
  Building2,
  Calculator,
  ChartGantt,
  ClipboardList,
  FileScan,
  HardHat,
  Layers,
  Workflow,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Languages,
  Lock,
  MapPin,
  QrCode,
  Receipt,
  ScanFace,
  ScanText,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Tags,
  Truck,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { FeatureIcon, FeatureTone, Product } from "@/config/products";

export const ICONS: Record<FeatureIcon, LucideIcon> = {
  "shopping-cart": ShoppingCart,
  receipt: Receipt,
  "file-text": FileText,
  users: Users,
  tags: Tags,
  "scan-text": ScanText,
  truck: Truck,
  "clipboard-check": ClipboardCheck,
  "bar-chart-3": BarChart3,
  "qr-code": QrCode,
  "user-cog": UserCog,
  "scan-face": ScanFace,
  "map-pin": MapPin,
  clock: Clock,
  wallet: Wallet,
  "calendar-days": CalendarDays,
  "folder-open": FolderOpen,
  sparkles: Sparkles,
  "shield-check": ShieldCheck,
  languages: Languages,
  "file-spreadsheet": FileSpreadsheet,
  smartphone: Smartphone,
  lock: Lock,
  layers: Layers,
  "building-2": Building2,
  "hard-hat": HardHat,
  "chart-gantt": ChartGantt,
  "clipboard-list": ClipboardList,
  calculator: Calculator,
  "file-scan": FileScan,
  workflow: Workflow,
  "badge-check": BadgeCheck,
};

// สีพื้นไอคอนเดียวกับกลุ่มเมนูในโปรแกรม (brand = ส้มของ TKB POS)
export const TONES: Record<FeatureTone, string> = {
  brand: "#dd3a0a",
  amber: "#f59e0b",
  teal: "#0d9488",
  indigo: "#4f46e5",
  violet: "#7c3aed",
  slate: "#475569",
};

export function FeatureList({ features }: { features: Product["features"] }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {features.map((f) => {
        const Icon = f.icon ? ICONS[f.icon] : undefined;
        return (
          <li key={f.title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
            {Icon ? (
              <span
                data-feature-icon={f.icon}
                className="grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: TONES[f.tone ?? "brand"] }}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
            ) : (
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-blue-600" />
            )}
            <div>
              <h3 className="font-bold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-[15px] text-slate-600">{f.detail}</p>
              {f.link ? (
                <Link
                  href={f.link.href}
                  className="mt-2 inline-block py-1 text-sm font-semibold text-blue-700 underline-offset-2 hover:underline"
                >
                  {f.link.label} →
                </Link>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
