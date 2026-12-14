"use client";

import { useEffect } from "react";
import { useAdConsent } from "@/lib/ad-consent";
import { GOOGLE_TAG_ID, loadGoogleTag } from "@/lib/google-tag";

/** โหลด Google tag เมื่อผู้ใช้ยอมรับคุกกี้แล้ว (แท็กนับการเปิดหน้าเอง) */
export function GoogleTag() {
  const consent = useAdConsent();
  useEffect(() => {
    if (GOOGLE_TAG_ID && consent === "granted") loadGoogleTag();
  }, [consent]);
  return null;
}
