"use client";

import { useEffect, useState } from "react";

/** คำตอบแบนเนอร์คุกกี้ (Meta Pixel และ Google tag) เก็บในเบราว์เซอร์ของผู้ใช้เท่านั้น */
export const AD_CONSENT_KEY = "tkb-ad-consent";
/** เปลี่ยนเมื่อแก้ขอบเขตการใช้คุกกี้ (ข้อ 13 ใน /privacy) — ทุกคนจะถูกถามใหม่ */
export const AD_CONSENT_VERSION = "2026-12-14";
export const AD_CONSENT_EVENT = "tkb:ad-consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "tkb:cookie-settings";

export type AdConsent = "granted" | "denied";

export function getAdConsent(): AdConsent | null {
  try {
    const raw = localStorage.getItem(AD_CONSENT_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { choice?: unknown; version?: unknown };
    if (v.version !== AD_CONSENT_VERSION) return null;
    return v.choice === "granted" || v.choice === "denied" ? v.choice : null;
  } catch {
    return null;
  }
}

export function setAdConsent(choice: AdConsent) {
  try {
    localStorage.setItem(
      AD_CONSENT_KEY,
      JSON.stringify({ choice, version: AD_CONSENT_VERSION, at: new Date().toISOString() }),
    );
  } catch {
    // localStorage ใช้ไม่ได้ (เช่น โหมดส่วนตัวบางแบบ): ใช้ได้เฉพาะหน้านี้
  }
  window.dispatchEvent(new CustomEvent(AD_CONSENT_EVENT, { detail: choice }));
}

/** คำตอบปัจจุบัน (null = ยังไม่ตอบ / ยังไม่ mount) และอัปเดตเมื่อเปลี่ยน */
export function useAdConsent(): AdConsent | null {
  const [c, setC] = useState<AdConsent | null>(null);
  useEffect(() => {
    const sync = () => setC(getAdConsent());
    sync();
    window.addEventListener(AD_CONSENT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AD_CONSENT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return c;
}
