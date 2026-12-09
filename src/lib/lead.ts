import { getProduct } from "@/config/products";
import { normalizeThaiPhone } from "@/lib/phone";
import { clean, type Utm } from "@/lib/utm";

export const NAME_REQUIRED_MESSAGE = "กรุณากรอกชื่อ";
export const CONSENT_REQUIRED_MESSAGE = "กรุณาติ๊กยินยอมก่อนส่งข้อมูล";

export type LeadField = "product" | "name" | "phone" | "consent";
export type LeadInput = {
  product: string;
  name: string;
  phone: string;
  consent: true;
  website: string;
  /** รหัส event เดียวกับที่ Pixel ฝั่งเบราว์เซอร์ใช้ (ให้ Meta ตัดซ้ำ) · ไม่มี/ผิดรูปแบบ = undefined */
  eventId?: string;
  /** ยอมรับคุกกี้/โฆษณาแล้ว (แบนเนอร์คุกกี้) — false = ไม่ส่งอะไรให้ Meta */
  adConsent: boolean;
  /** แคมเปญแอดที่พามา (ไม่มี/ผิดรูปแบบ = undefined) */
  utm?: Utm;
};

const EVENT_ID_RE = /^[A-Za-z0-9-]{8,64}$/;

export function validateLead(
  body: unknown,
): { ok: true; value: LeadInput } | { ok: false; errors: Partial<Record<LeadField, string>> } {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const errors: Partial<Record<LeadField, string>> = {};

  const product = typeof b.product === "string" ? b.product : "";
  const p = getProduct(product);
  // lineOnly = สมัครทาง LINE เท่านั้น (บอทเป็นผู้ออกรหัส) ฟอร์มเว็บจึงไม่รับ
  if (p?.status !== "available" || p.lineOnly) errors.product = "ไม่พบโปรแกรมนี้";

  const name = typeof b.name === "string" ? b.name.trim().replace(/\s+/g, " ") : "";
  if (!name) errors.name = NAME_REQUIRED_MESSAGE;
  else if (name.length > 100) errors.name = "ชื่อยาวเกิน 100 ตัวอักษร";

  const phone = typeof b.phone === "string" ? normalizeThaiPhone(b.phone) : null;
  if (!phone) errors.phone = "กรุณากรอกเบอร์มือถือ 10 หลัก เช่น 081-234-5678";

  if (b.consent !== true) errors.consent = CONSENT_REQUIRED_MESSAGE;

  if (Object.keys(errors).length > 0 || !phone) return { ok: false, errors };
  const website = typeof b.website === "string" ? b.website : "";
  const eventId = typeof b.eventId === "string" && EVENT_ID_RE.test(b.eventId) ? b.eventId : undefined;
  const adConsent = b.adConsent === true;
  const utm = clean(b.utm) ?? undefined;
  return { ok: true, value: { product, name, phone, consent: true, website, eventId, adConsent, utm } };
}
