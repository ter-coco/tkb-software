"use client";

import { OPEN_COOKIE_SETTINGS_EVENT } from "@/lib/ad-consent";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import { GOOGLE_TAG_ID } from "@/lib/google-tag";

/** ลิงก์ท้ายเว็บ: เปิดแบนเนอร์คุกกี้อีกครั้งเพื่อเปลี่ยนใจ/ถอนความยินยอม */
export function CookieSettingsLink() {
  if (!META_PIXEL_ID && !GOOGLE_TAG_ID) return null;
  return (
    <>
      {" · "}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
        className="underline underline-offset-4 hover:text-blue-700"
      >
        ตั้งค่าคุกกี้
      </button>
    </>
  );
}
