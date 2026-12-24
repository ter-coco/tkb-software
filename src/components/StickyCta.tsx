"use client";

import { useEffect, useState } from "react";

/**
 * แถบสมัครติดขอบล่าง เฉพาะมือถือ — ซ่อนเมื่อเห็นแบนเนอร์ ส่วนสมัคร (#download) หรือท้ายเว็บอยู่แล้ว
 * z-40 ต่ำกว่าแบนเนอร์คุกกี้ (z-50) จึงไม่บังปุ่มยอมรับ/ปฏิเสธ
 */
export function StickyCta({ children }: { children: React.ReactNode }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const targets = [...document.querySelectorAll("#program-hero, #download, body > footer")];
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setShow(visible.size === 0);
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div
      id="sticky-cta"
      hidden={!show}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur md:hidden"
    >
      {children}
    </div>
  );
}
