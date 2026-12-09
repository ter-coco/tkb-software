"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureUtm } from "@/lib/utm-client";

/** จำแคมเปญแอดจาก URL (ทุกครั้งที่เปลี่ยนหน้า) — ไม่ต้องรอยินยอมคุกกี้ เพราะไม่ใช่คุกกี้และไม่ส่งให้บุคคลภายนอก */
export function UtmCapture() {
  const pathname = usePathname();
  useEffect(() => {
    captureUtm(window.location.search);
  }, [pathname]);
  return null;
}
