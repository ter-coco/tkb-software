"use client";

import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import type { Pricing } from "@/config/products";

const baht = (n: number) => n.toLocaleString("th-TH");

/** ตารางราคา — แสดงราคาโปรจนถึง promoEndsAt แล้วสลับเป็นราคาปกติเอง (เช็กเวลาฝั่งเบราว์เซอร์ หน้าเว็บเป็น static) */
export function PricingTable({ pricing, buttonHref }: { pricing: Pricing; buttonHref: string }) {
  const end = pricing.promoEndsAt ? Date.parse(pricing.promoEndsAt) : 0;
  const [promoOn, setPromoOn] = useState(end > 0);
  useEffect(() => {
    setPromoOn(end > 0 && Date.now() <= end);
  }, [end]);

  return (
    <div>
      {promoOn && pricing.promoLabel ? (
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-bold text-amber-800">
          <Sparkles aria-hidden="true" className="size-4" />
          {pricing.promoLabel}
        </p>
      ) : null}
      <div className={"mt-6 grid gap-6 " + (pricing.plans.length >= 3 ? "max-w-6xl md:grid-cols-3" : "max-w-4xl md:grid-cols-2")}>
        {pricing.plans.map((p) => {
          const onPromo = promoOn && p.promo != null && p.promo < p.regular;
          const price = onPromo ? p.promo! : p.regular;
          const save = onPromo ? p.regular - p.promo! : 0;
          return (
            <div
              key={p.name}
              className={
                "relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm " +
                (p.highlight ? "border-blue-600 ring-2 ring-blue-600" : "border-slate-200")
              }
            >
              {p.highlight ? (
                <span className="absolute -top-3 left-6 rounded-full bg-blue-600 px-3 py-0.5 text-xs font-bold text-white">
                  คุ้มที่สุด
                </span>
              ) : null}
              <h3 className="text-xl font-bold text-slate-900">{p.name}</h3>
              <div className="mt-4">
                {onPromo ? (
                  <p className="text-sm text-slate-500">
                    ราคาปกติ <span className="line-through">{baht(p.regular)}</span> บาท
                  </p>
                ) : null}
                <p className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-slate-900">{baht(price)}</span>
                  <span className="text-slate-600">บาท / {p.unit}</span>
                </p>
                {onPromo ? (
                  <p className="mt-1 text-sm font-semibold text-emerald-700">ประหยัด {baht(save)} บาท</p>
                ) : null}
              </div>
              <ul className="mt-5 grid gap-2 text-[15px] text-slate-700">
                {[...p.points, ...(promoOn ? p.promoPoints ?? [] : [])].map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-blue-600" />
                    {pt}
                  </li>
                ))}
              </ul>
              <a
                href={buttonHref}
                className={
                  "mt-6 inline-flex items-center justify-center rounded-lg px-5 py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 " +
                  (p.highlight
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "border border-slate-300 text-slate-800 hover:border-blue-600 hover:text-blue-700")
                }
              >
                สั่งซื้อ / สอบถามทาง LINE
              </a>
            </div>
          );
        })}
      </div>
      {pricing.alt ? (
        <div className="mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="font-bold text-slate-900">{pricing.alt.title}</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {pricing.alt.rows.map((r) => (
              <li key={r.name} className="flex items-baseline justify-between gap-3 rounded-lg bg-white px-4 py-3 ring-1 ring-slate-200">
                <span className="text-slate-700">{r.name}</span>
                <span>
                  <span className="text-xl font-bold text-slate-900">{baht(r.price)}</span>{" "}
                  <span className="text-sm text-slate-600">บาท / {r.unit}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-slate-600">{pricing.alt.detail}</p>
        </div>
      ) : null}
      <ul className="mt-6 grid max-w-4xl gap-1 text-sm text-slate-600">
        {pricing.notes.map((n) => (
          <li key={n}>• {n}</li>
        ))}
      </ul>
    </div>
  );
}
