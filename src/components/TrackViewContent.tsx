"use client";

import { useEffect, useRef } from "react";
import { useAdConsent } from "@/lib/ad-consent";
import { trackPixel } from "@/lib/meta-pixel";

/** ViewContent ของหน้าโปรแกรม (ส่งครั้งเดียวต่อการเปิดหน้า หลังผู้ใช้ยอมรับคุกกี้) */
export function TrackViewContent({ slug, name }: { slug: string; name: string }) {
  const consent = useAdConsent();
  const sent = useRef(false);
  useEffect(() => {
    if (consent !== "granted" || sent.current) return;
    sent.current = true;
    trackPixel("ViewContent", { content_name: name, content_ids: [slug], content_type: "product" });
  }, [consent, slug, name]);
  return null;
}
