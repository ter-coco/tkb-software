"use client";

import { useEffect, useState } from "react";
import { clean, parseUtm, type Utm } from "@/lib/utm";

/** เก็บใน sessionStorage: อยู่แค่แท็บนี้ ปิดแท็บแล้วหาย · ไม่ใช่คุกกี้ · ไม่ส่งให้ใคร */
export const UTM_KEY = "tkb-utm";
const UTM_EVENT = "tkb:utm";

export function getUtm(): Utm | null {
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    return raw ? clean(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** URL ปัจจุบันมี utm_campaign → จำไว้ (แทนค่าเดิม = นับแคมเปญล่าสุด) */
export function captureUtm(search: string) {
  const u = parseUtm(search);
  if (!u) return;
  try {
    sessionStorage.setItem(UTM_KEY, JSON.stringify(u));
  } catch {
    // ใช้ storage ไม่ได้: ข้าม
  }
  window.dispatchEvent(new Event(UTM_EVENT));
}

export function useUtm(): Utm | null {
  const [u, setU] = useState<Utm | null>(null);
  useEffect(() => {
    const sync = () => setU(getUtm());
    sync();
    window.addEventListener(UTM_EVENT, sync);
    return () => window.removeEventListener(UTM_EVENT, sync);
  }, []);
  return u;
}
