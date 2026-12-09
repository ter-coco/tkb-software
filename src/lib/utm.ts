/** ที่มาของผู้สมัคร (UTM จากลิงก์แอด) — ใช้ได้ทั้งฝั่งเบราว์เซอร์และเซิร์ฟเวอร์ */
export type Utm = { source?: string; medium?: string; campaign?: string; content?: string };

const TAG_RE = /^[a-z0-9._-]{1,50}$/;

/** ค่าที่ยอมรับ: a-z 0-9 . _ - ยาวไม่เกิน 50 (ตัวพิมพ์ใหญ่แปลงเป็นเล็ก) · อื่นๆ = undefined */
export function cleanTag(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const t = v.trim().toLowerCase();
  return TAG_RE.test(t) ? t : undefined;
}

/** อ่าน UTM จาก query string · ไม่มี utm_campaign ที่ถูกต้อง = null (ไม่นับเป็นมาจากแอด) */
export function parseUtm(search: string): Utm | null {
  const q = new URLSearchParams(search);
  const campaign = cleanTag(q.get("utm_campaign"));
  if (!campaign) return null;
  return clean({ source: q.get("utm_source"), medium: q.get("utm_medium"), campaign, content: q.get("utm_content") });
}

/** ตรวจ object ที่มาจาก client/storage · ไม่มี campaign = null */
export function clean(v: unknown): Utm | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  const campaign = cleanTag(o.campaign);
  if (!campaign) return null;
  const u: Utm = { campaign };
  const source = cleanTag(o.source);
  const medium = cleanTag(o.medium);
  const content = cleanTag(o.content);
  if (source) u.source = source;
  if (medium) u.medium = medium;
  if (content) u.content = content;
  return u;
}

/** ข้อความที่พิมพ์ให้ในแชต LINE: ต่อท้าย #แคมเปญ เมื่อมาจากแอด (บอทใน tkb-console แยกแท็กนี้ออก) */
export const withCampaign = (text: string, campaign?: string) => (campaign ? `${text} #${campaign}` : text);
