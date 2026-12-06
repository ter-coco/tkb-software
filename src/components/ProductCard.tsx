import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/config/products";
import { LineButton } from "./LineButton";
import { LineSignupButton } from "./LineSignupButton";
import { ProgramIcon } from "./ProgramIcon";

export function ProductCard({ product }: { product: Product }) {
  if (product.status === "available") {
    return (
      <article
        data-testid="product-card"
        className="flex flex-col rounded-2xl border border-slate-200 border-t-4 bg-white p-6 shadow-lg shadow-slate-900/5"
        style={{ borderTopColor: product.accent }}
      >
        <span
          className="grid size-11 place-items-center rounded-xl text-white"
          style={{ backgroundColor: product.accent, color: product.iconInk }}
        >
          <ProgramIcon slug={product.slug} className="size-6" />
        </span>
        <h3 className="mt-5 text-xl font-bold text-slate-900">{product.shortName}</h3>
        <p className="text-sm font-semibold text-slate-500">{product.fullName}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {product.badge}
          </span>
          {product.badgeNote ? (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              {product.badgeNote}
            </span>
          ) : null}
        </div>
        <p className="mt-3 flex-1 text-[15px] text-slate-600">{product.tagline}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {product.lineSignupText ? (
            <LineSignupButton
              text={product.lineSignupText}
              label="สมัครทาง LINE"
              size="md"
              formHref={product.lineOnly ? undefined : `/programs/${product.slug}#download`}
            />
          ) : null}
          <Link
            href={`/programs/${product.slug}`}
            className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800"
          >
            ดูรายละเอียด
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article data-testid="product-card" className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-slate-200 text-slate-500">
          <ProgramIcon slug={product.slug} className="size-6" />
        </span>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-600">เร็ว ๆ นี้</span>
      </div>
      <h3 className="mt-5 text-xl font-bold text-slate-500">{product.shortName}</h3>
      <p className="text-sm font-semibold text-slate-500">{product.fullName}</p>
      <p className="mt-3 flex-1 text-[15px] text-slate-500">{product.tagline}</p>
      <div className="mt-6">
        <LineButton label="แอด LINE รับแจ้งเตือน" />
      </div>
    </article>
  );
}
