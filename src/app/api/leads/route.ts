import { after } from "next/server";
import { handleLead } from "@/lib/handle-lead";
import { pgLeadsRepo } from "@/lib/leads-repo";
import { pushLine } from "@/lib/line";
import { getInstaller } from "@/config/installers";
import { site } from "@/config/site";
import { buildCapiEvent, readCookie, sendCapiEvent } from "@/lib/meta-capi";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, message: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }
  const h = req.headers;
  const userAgent = h.get("user-agent") ?? "";
  const { status, body: out } = await handleLead(body, userAgent, {
    repo: pgLeadsRepo,
    notify: pushLine,
    installer: getInstaller,
    now: () => new Date(),
    track: (ev) => {
      const cookie = h.get("cookie");
      const referer = h.get("referer");
      const event = buildCapiEvent({
        eventId: ev.eventId,
        eventTime: new Date(),
        sourceUrl: referer?.startsWith("http") ? referer.split("#")[0] : `${site.siteUrl}/programs/${ev.slug}`,
        ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
        userAgent: userAgent || undefined,
        fbp: readCookie(cookie, "_fbp"),
        fbc: readCookie(cookie, "_fbc"),
        phone: ev.phone,
        contentName: ev.productName,
        contentCategory: ev.productCode,
      });
      // หลังตอบผู้ใช้แล้ว (ไม่บล็อก) — Vercel รอให้ส่งเสร็จก่อนปิดฟังก์ชัน
      after(() =>
        sendCapiEvent(event, {
          pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID,
          token: process.env.META_CAPI_TOKEN,
          testEventCode: process.env.META_TEST_EVENT_CODE,
        }),
      );
    },
  });
  return Response.json(out, { status });
}
