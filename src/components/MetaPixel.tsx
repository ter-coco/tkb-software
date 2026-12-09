"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAdConsent } from "@/lib/ad-consent";
import { META_PIXEL_ID, trackPixel } from "@/lib/meta-pixel";

/** PageView ทุกหน้า (รวมการเปลี่ยนหน้าแบบ App Router) — เฉพาะเมื่อผู้ใช้ยอมรับคุกกี้แล้ว */
export function MetaPixel() {
  const pathname = usePathname();
  const consent = useAdConsent();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!META_PIXEL_ID || consent !== "granted" || last.current === pathname) return;
    last.current = pathname;
    trackPixel("PageView");
  }, [consent, pathname]);

  return null;
}
