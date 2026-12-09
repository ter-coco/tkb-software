import { createHash } from "node:crypto";

/** Graph API ที่ใช้ส่ง Conversions API (ตรวจรุ่นล่าสุดที่ developers.facebook.com/docs/graph-api/changelog) */
export const GRAPH_API_VERSION = "v26.0";

/** เบอร์ไทย 10 หลัก (0xxxxxxxxx) → SHA-256 ของรูปแบบสากล 66xxxxxxxxx ตามที่ Meta กำหนด */
export function hashPhone(d10: string): string {
  return createHash("sha256").update(`66${d10.slice(1)}`).digest("hex");
}

export type CapiLeadInput = {
  eventId: string;
  eventTime: Date;
  sourceUrl: string;
  /** ผู้ใช้กดยอมรับคุกกี้/โฆษณาแล้ว — ไม่ยินยอม buildCapiEvent จะไม่ถูกเรียก (ไม่ส่งอะไรให้ Meta) */
  ip?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
  phone: string;
  contentName: string;
  contentCategory: string;
};

export type CapiEvent = {
  event_name: "Lead";
  event_time: number;
  event_id: string;
  action_source: "website";
  event_source_url: string;
  user_data: Record<string, string | string[]>;
  custom_data: { content_name: string; content_category: string };
};

export function buildCapiEvent(i: CapiLeadInput): CapiEvent {
  const user_data: Record<string, string | string[]> = { ph: [hashPhone(i.phone)] };
  if (i.ip) user_data.client_ip_address = i.ip;
  if (i.userAgent) user_data.client_user_agent = i.userAgent;
  if (i.fbp) user_data.fbp = i.fbp;
  if (i.fbc) user_data.fbc = i.fbc;
  return {
    event_name: "Lead",
    event_time: Math.floor(i.eventTime.getTime() / 1000),
    event_id: i.eventId,
    action_source: "website",
    event_source_url: i.sourceUrl,
    user_data,
    custom_data: { content_name: i.contentName, content_category: i.contentCategory },
  };
}

export type CapiEnv = { pixelId?: string; token?: string; testEventCode?: string };

/** ส่ง event ไป Meta · ไม่มี pixel id หรือ token = ข้ามเงียบๆ · ไม่ throw (log error แทน) */
export async function sendCapiEvent(event: CapiEvent, env: CapiEnv, fetchFn: typeof fetch = fetch): Promise<void> {
  if (!env.pixelId || !env.token) return;
  const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(env.pixelId)}/events?access_token=${encodeURIComponent(env.token)}`;
  const body: Record<string, unknown> = { data: [event] };
  if (env.testEventCode) body.test_event_code = env.testEventCode;
  try {
    const res = await fetchFn(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("Meta CAPI failed", res.status, (await res.text()).slice(0, 500));
  } catch (e) {
    console.error("Meta CAPI failed", e);
  }
}

/** ค่าคุกกี้จาก header Cookie */
export function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("=")) || undefined;
  }
  return undefined;
}
