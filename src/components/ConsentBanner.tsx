"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdConsent, OPEN_COOKIE_SETTINGS_EVENT, setAdConsent, type AdConsent } from "@/lib/ad-consent";
import { META_PIXEL_ID, revokePixel } from "@/lib/meta-pixel";
import { GOOGLE_TAG_ID, revokeGoogleTag } from "@/lib/google-tag";

const btn =
  "flex-1 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:flex-none";

/** แบนเนอร์ขอความยินยอมคุกกี้โฆษณา (PDPA) — ยอมรับ/ปฏิเสธ ปุ่มเท่ากัน ไม่บล็อกการใช้เว็บ */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<AdConsent | null>(null);

  useEffect(() => {
    if (!META_PIXEL_ID && !GOOGLE_TAG_ID) return;
    const c = getAdConsent();
    setCurrent(c);
    if (c === null) setOpen(true);
    const reopen = () => {
      setCurrent(getAdConsent());
      setOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  if (!open) return null;

  function choose(choice: AdConsent) {
    const before = getAdConsent();
    setAdConsent(choice);
    setOpen(false);
    if (choice === "denied" && before === "granted") {
      revokePixel();
      revokeGoogleTag();
      location.reload(); // ให้สคริปต์ Meta/Google หลุดออกจากหน้า
    }
  }

  return (
    <section
      aria-label="การใช้คุกกี้"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <p className="text-sm text-slate-700 sm:flex-1">
          เราใช้คุกกี้ของ Meta (Facebook) และ Google เพื่อวัดผลโฆษณา เฉพาะเมื่อท่านกดยอมรับ ปฏิเสธได้โดยไม่กระทบการใช้งานเว็บ
          {current ? (
            <span className="font-semibold text-slate-900"> (ตอนนี้: {current === "granted" ? "ยอมรับ" : "ปฏิเสธ"})</span>
          ) : null}{" "}
          <Link href="/privacy#cookies" className="font-semibold text-blue-700 underline hover:text-blue-800">
            อ่านเพิ่มเติม
          </Link>
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={() => choose("denied")} className={btn}>
            ปฏิเสธ
          </button>
          <button type="button" onClick={() => choose("granted")} className={btn}>
            ยอมรับ
          </button>
        </div>
      </div>
    </section>
  );
}
