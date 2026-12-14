"use client";

import { getAdConsent } from "@/lib/ad-consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Google tag ของบัญชี Google Ads (ตั้งใน Vercel env, ฝังตอน build) · ไม่ตั้ง = ไม่มีแท็ก Google */
export const GOOGLE_TAG_ID = process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? "";
export const GTAG_SRC = "https://www.googletagmanager.com/gtag/js";

const GRANTED = { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" };
const DENIED = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" };

/** โหลด gtag.js (ครั้งเดียว) — เรียกได้เฉพาะเมื่อผู้ใช้ยอมรับคุกกี้แล้ว · การโหลดครั้งแรกนับเป็นการเปิดหน้า */
export function loadGoogleTag(): boolean {
  if (!GOOGLE_TAG_ID || getAdConsent() !== "granted") return false;
  if (window.gtag) return true;
  window.dataLayer = window.dataLayer ?? [];
  // snippet มาตรฐานของ Google: ต้อง push ตัว arguments (ไม่ใช่ array)
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", GRANTED);
  window.gtag("js", new Date());
  const s = document.createElement("script");
  s.async = true;
  s.src = `${GTAG_SRC}?id=${encodeURIComponent(GOOGLE_TAG_ID)}`;
  document.head.appendChild(s);
  return true;
}

/** การกระทำที่ถือเป็น Conversion ในบัญชี Google Ads (AW-18633615192) — สร้างเมื่อ 14 ธ.ค. 2569 */
export const GOOGLE_ADS_CONVERSIONS = {
  /** "กดสมัครทาง LINE (เว็บ)" — หมวดลงชื่อสมัครใช้ */
  lineSignup: "AW-18633615192/cAv1CLbIl8wdENjOmbVF",
  /** "ส่งฟอร์มดาวน์โหลด/สมัคร (เว็บ)" — หมวดส่งฟอร์ม */
  lead: "AW-18633615192/La2SCLnIl8wdENjOmbVF",
} as const;

/** นับ Conversion ใน Google Ads (ไม่ยินยอม/ไม่มีแท็ก = ไม่ทำอะไร) */
export function trackGoogleConversion(kind: keyof typeof GOOGLE_ADS_CONVERSIONS) {
  if (!loadGoogleTag()) return;
  window.gtag!("event", "conversion", { send_to: GOOGLE_ADS_CONVERSIONS[kind], value: 1.0, currency: "THB" });
}

/** ส่ง event ให้ Google (ไม่ยินยอม/ไม่มีแท็ก = ไม่ทำอะไร) */
export function trackGoogle(name: string, params?: Record<string, unknown>) {
  if (!loadGoogleTag()) return;
  window.gtag!("event", name, params ?? {});
}

/** ถอนความยินยอม: แจ้ง Google ว่าไม่ยินยอม และลบคุกกี้ของ Google (แล้วควรโหลดหน้าใหม่) */
export function revokeGoogleTag() {
  window.gtag?.("consent", "update", DENIED);
  const parts = location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  const names = document.cookie
    .split(";")
    .map((c) => c.trim().split("=")[0])
    .filter((n) => n.startsWith("_gcl_") || n === "_ga" || n.startsWith("_ga_"));
  for (const name of names) {
    for (const d of domains) document.cookie = `${name}=; max-age=0; path=/${d}`;
  }
}
