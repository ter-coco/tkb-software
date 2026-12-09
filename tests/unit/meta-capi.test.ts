import { createHash } from "node:crypto";
import { buildCapiEvent, hashPhone, readCookie, sendCapiEvent, GRAPH_API_VERSION } from "@/lib/meta-capi";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const input = {
  eventId: "3f2a6c1e-9b7d-4c1a-8f00-123456789abc",
  eventTime: new Date("2026-12-09T03:00:00Z"),
  sourceUrl: "https://software.tkbcon.com/programs/pos",
  ip: "203.0.113.5",
  userAgent: "Mozilla/5.0",
  fbp: "fb.1.1700000000000.123",
  fbc: "fb.1.1700000000000.abc",
  phone: "0859774474",
  contentName: "TKB POS",
  contentCategory: "tkb-retail",
};

test("hash เบอร์: รูปแบบ 66xxxxxxxxx แล้ว SHA-256", () => {
  expect(hashPhone("0859774474")).toBe(sha("66859774474"));
  expect(hashPhone("0859774474")).toMatch(/^[0-9a-f]{64}$/);
});

test("payload Lead ครบ", () => {
  expect(buildCapiEvent(input)).toEqual({
    event_name: "Lead",
    event_time: Date.parse("2026-12-09T03:00:00Z") / 1000,
    event_id: input.eventId,
    action_source: "website",
    event_source_url: input.sourceUrl,
    user_data: {
      ph: [sha("66859774474")],
      client_ip_address: "203.0.113.5",
      client_user_agent: "Mozilla/5.0",
      fbp: input.fbp,
      fbc: input.fbc,
    },
    custom_data: { content_name: "TKB POS", content_category: "tkb-retail" },
  });
});

test("ไม่มีคุกกี้ fbp/fbc: ไม่ใส่ช่องว่าง", () => {
  const e = buildCapiEvent({ ...input, fbp: undefined, fbc: undefined });
  expect(e.user_data).not.toHaveProperty("fbp");
  expect(e.user_data).not.toHaveProperty("fbc");
});

function fakeFetch(res: Partial<Response> = { ok: true }) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return { ok: true, text: async () => "", ...res } as Response;
  }) as unknown as typeof fetch;
  return { fn, calls };
}

test("ส่งไป graph.facebook.com/{ver}/{pixel}/events พร้อม token", async () => {
  const { fn, calls } = fakeFetch();
  const ev = buildCapiEvent(input);
  await sendCapiEvent(ev, { pixelId: "2397718324323448", token: "TKN" }, fn);
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toBe(`https://graph.facebook.com/${GRAPH_API_VERSION}/2397718324323448/events?access_token=TKN`);
  expect(JSON.parse(calls[0].init.body as string)).toEqual({ data: [ev] });
});

test("มี test_event_code: ใส่ใน body", async () => {
  const { fn, calls } = fakeFetch();
  await sendCapiEvent(buildCapiEvent(input), { pixelId: "1", token: "T", testEventCode: "TEST123" }, fn);
  expect(JSON.parse(calls[0].init.body as string).test_event_code).toBe("TEST123");
});

test("ไม่มี token หรือ pixel id: ไม่เรียก", async () => {
  const { fn, calls } = fakeFetch();
  await sendCapiEvent(buildCapiEvent(input), { pixelId: "1" }, fn);
  await sendCapiEvent(buildCapiEvent(input), { token: "T" }, fn);
  expect(calls).toHaveLength(0);
});

test("Meta ตอบ error หรือเน็ตล่ม: ไม่ throw", async () => {
  const err = vi.spyOn(console, "error").mockImplementation(() => {});
  const { fn } = fakeFetch({ ok: false, status: 400, text: async () => "bad" });
  await expect(sendCapiEvent(buildCapiEvent(input), { pixelId: "1", token: "T" }, fn)).resolves.toBeUndefined();
  const boom = (async () => { throw new Error("down"); }) as unknown as typeof fetch;
  await expect(sendCapiEvent(buildCapiEvent(input), { pixelId: "1", token: "T" }, boom)).resolves.toBeUndefined();
  expect(err).toHaveBeenCalledTimes(2);
  err.mockRestore();
});

test("readCookie", () => {
  expect(readCookie("a=1; _fbp=fb.1.2.3; _fbc=fb.1.2.x%3Dy", "_fbp")).toBe("fb.1.2.3");
  expect(readCookie("_fbc=fb.1.2.x%3Dy", "_fbc")).toBe("fb.1.2.x=y");
  expect(readCookie(null, "_fbp")).toBeUndefined();
  expect(readCookie("a=1", "_fbp")).toBeUndefined();
});
