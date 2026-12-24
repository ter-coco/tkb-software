"use client";

import { useEffect, useState } from "react";
import type { Pricing } from "@/config/products";

const baht = (n: number) => n.toLocaleString("th-TH");

/** ราคาเริ่มต้นบรรทัดเดียวบนแบนเนอร์/แถบล่าง — ใช้แผนแรกใน pricing และสลับเป็นราคาปกติเองเมื่อหมดโปร (เหมือน PricingTable) */
export function HeroPrice({ pricing, compact = false }: { pricing: Pricing; compact?: boolean }) {
  const end = pricing.promoEndsAt ? Date.parse(pricing.promoEndsAt) : 0;
  const [promoOn, setPromoOn] = useState(end > 0);
  useEffect(() => {
    setPromoOn(end > 0 && Date.now() <= end);
  }, [end]);

  const plan = pricing.plans[0];
  if (!plan) return null;
  const onPromo = promoOn && plan.promo != null && plan.promo < plan.regular;
  const price = onPromo ? plan.promo! : plan.regular;

  if (compact) return <>เริ่ม {baht(price)} บาท {plan.unit}</>;
  return (
    <p id="hero-price" className="mt-5 text-slate-700">
      ชอบแล้วค่อยซื้อ เริ่ม <strong className="text-2xl font-bold text-slate-900">{baht(price)}</strong> บาท {plan.unit}
      {onPromo ? (
        <span className="text-sm text-slate-500">
          {" "}
          (ปกติ <span className="line-through">{baht(plan.regular)}</span>)
        </span>
      ) : null}{" "}
      <a href="#pricing" className="text-sm font-semibold whitespace-nowrap text-blue-700 hover:text-blue-800">
        ดูราคาทั้งหมด
      </a>
    </p>
  );
}
