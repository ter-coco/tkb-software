"use client";

import { getAdConsent } from "@/lib/ad-consent";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
  disablePushState?: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** ตั้งใน Vercel env (ฝังตอน build) · ไม่ตั้ง = ไม่มี Pixel และไม่มีแบนเนอร์ */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";
export const FBEVENTS_SRC = "https://connect.facebook.net/en_US/fbevents.js";

/** โหลด fbevents.js + init (ครั้งเดียว) — เรียกได้เฉพาะเมื่อผู้ใช้ยอมรับแล้ว */
export function loadPixel(): boolean {
  if (!META_PIXEL_ID || getAdConsent() !== "granted") return false;
  if (window.fbq) return true;
  // snippet มาตรฐานของ Meta (เข้าคิวคำสั่งไว้จนสคริปต์โหลดเสร็จ)
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args);
    else n.queue.push(args);
  } as Fbq;
  n.push = n;
  n.loaded = true;
  n.version = "2.0";
  n.queue = [];
  // เว็บนี้ส่ง PageView เองเมื่อเปลี่ยนหน้า (MetaPixel) — ปิดของ Meta ไม่ให้นับซ้ำ
  n.disablePushState = true;
  window.fbq = n;
  window._fbq = n;
  const s = document.createElement("script");
  s.async = true;
  s.src = FBEVENTS_SRC;
  document.head.appendChild(s);
  // ไม่ให้ Pixel เก็บการคลิกปุ่ม/ข้อมูลหน้าเองอัตโนมัติ — ส่งเฉพาะ event ที่ระบุในนโยบาย
  n("set", "autoConfig", false, META_PIXEL_ID);
  n("init", META_PIXEL_ID);
  return true;
}

/** ส่ง event (ไม่ยินยอม/ไม่มี pixel id = ไม่ทำอะไร) */
export function trackPixel(name: string, data?: Record<string, unknown>, eventId?: string) {
  if (!loadPixel()) return;
  if (eventId) window.fbq!("track", name, data ?? {}, { eventID: eventId });
  else if (data) window.fbq!("track", name, data);
  else window.fbq!("track", name);
}

/** ถอนความยินยอม: หยุด Pixel และลบคุกกี้ของ Meta (แล้วควรโหลดหน้าใหม่ให้สคริปต์หลุดออก) */
export function revokePixel() {
  window.fbq?.("consent", "revoke");
  const parts = location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const name of ["_fbp", "_fbc"]) {
    for (const d of domains) document.cookie = `${name}=; max-age=0; path=/${d}`;
  }
}

/** รหัส event เดียวกันทั้ง Pixel และ Conversions API (ให้ Meta ตัดซ้ำ) */
export function newEventId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}
