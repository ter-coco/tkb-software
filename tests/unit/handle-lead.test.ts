import { handleLead, type LeadDeps } from "@/lib/handle-lead";
import type { NewLead } from "@/lib/leads-repo";
import { site } from "@/config/site";

function deps(over: Partial<LeadDeps> = {}) {
  const inserted: NewLead[] = []; const sent: string[] = [];
  const d: LeadDeps = {
    repo: { insert: async l => { inserted.push(l); }, existsRecent: async () => false },
    notify: async t => { sent.push(t); },
    installer: () => ({ url: "https://example.test/TKB-Retail-Setup-1.0.0.exe", fileName: "TKB-Retail-Setup-1.0.0.exe", sizeMb: 90 }),
    now: () => new Date("2026-11-25T07:05:00Z"), ...over,
  };
  return { d, inserted, sent };
}
const body = { product: "pos", name: "สมชาย", phone: "085-977-4474", consent: true, website: "" };

test("พร้อมดาวน์โหลด: บันทึก kind=download ส่ง LINE คืนลิงก์", async () => {
  const { d, inserted, sent } = deps();
  const r = await handleLead(body, "UA", d);
  expect(r).toEqual({ status: 200, body: { ok: true, mode: "download", downloadUrl: "https://example.test/TKB-Retail-Setup-1.0.0.exe", fileName: "TKB-Retail-Setup-1.0.0.exe", sizeMb: 90 } });
  expect(inserted).toEqual([{ product: "tkb-retail", name: "สมชาย", phone: "0859774474", kind: "download", consentVersion: site.consentVersion, userAgent: "UA" }]);
  expect(sent).toHaveLength(1);
});
test("ระบบคลาวด์ (FaceScan): คืนลิงก์หน้าสมัคร บันทึก kind=download ข้อความ LINE ว่าไปสมัคร", async () => {
  const { d, inserted, sent } = deps();
  const r = await handleLead({ ...body, product: "facescan" }, "", d);
  expect(r).toEqual({ status: 200, body: { ok: true, mode: "signup", signupUrl: "https://facescan.tkbcon.com/signup" } });
  expect(inserted[0]).toMatchObject({ product: "tkb-facescan", kind: "download" });
  expect(sent[0]).toMatch(/^🔔 มีคนไปสมัครทดลองใช้\nโปรแกรม: TKB FaceScan and HR System\n/);
});
test("ยังไม่มีตัวติดตั้ง: kind=notify ไม่มีลิงก์", async () => {
  const { d, inserted } = deps({ installer: () => null });
  expect((await handleLead(body, "", d)).body).toEqual({ ok: true, mode: "notify" });
  expect(inserted[0].kind).toBe("notify");
});
test("LINE พัง: ยังบันทึกและได้ลิงก์", async () => {
  const { d, inserted } = deps({ notify: async () => { throw new Error("line down"); } });
  const r = await handleLead(body, "", d);
  expect(r.status).toBe(200); expect(r.body).toMatchObject({ mode: "download" }); expect(inserted).toHaveLength(1);
});
test("ส่งซ้ำภายใน 10 นาที: ไม่บันทึก ไม่ส่ง LINE แต่ได้ลิงก์", async () => {
  let asked: unknown[] = [];
  const { d, inserted, sent } = deps();
  d.repo.existsRecent = async (...a) => { asked = a; return true; };
  expect((await handleLead(body, "", d)).body).toMatchObject({ mode: "download" });
  expect(asked).toEqual(["tkb-retail", "0859774474", 10]); expect(inserted).toEqual([]); expect(sent).toEqual([]);
});
test("honeypot มีค่า: ตอบเหมือนสำเร็จ แต่ไม่บันทึก ไม่ส่ง LINE", async () => {
  const { d, inserted, sent } = deps();
  expect((await handleLead({ ...body, website: "http://spam" }, "", d)).status).toBe(200);
  expect(inserted).toEqual([]); expect(sent).toEqual([]);
});
test("ข้อมูลผิด: 400 พร้อม errors ไม่บันทึก", async () => {
  const { d, inserted } = deps();
  const r = await handleLead({ ...body, phone: "123" }, "", d);
  expect(r.status).toBe(400); expect(r.body).toMatchObject({ ok: false, errors: { phone: expect.any(String) } }); expect(inserted).toEqual([]);
});
test("ฐานข้อมูลพัง: 500 พร้อมข้อความไทย ไม่ส่ง LINE ไม่ให้ลิงก์", async () => {
  const { d, sent } = deps({ repo: { insert: async () => { throw new Error("db"); }, existsRecent: async () => false } });
  expect(await handleLead(body, "", d)).toEqual({ status: 500, body: { ok: false, message: site.saveErrorMessage } });
  expect(sent).toEqual([]);
});

test("existsRecent พัง: ถือว่าไม่ซ้ำ บันทึก ส่ง LINE และให้ลิงก์", async () => {
  const { d, inserted, sent } = deps();
  d.repo.existsRecent = async () => { throw new Error("db"); };
  const r = await handleLead(body, "", d);
  expect(r.status).toBe(200); expect(r.body).toMatchObject({ mode: "download" });
  expect(inserted).toHaveLength(1); expect(sent).toHaveLength(1);
});
test("userAgent ยาวเกิน 300 ถูกตัดเหลือ 300", async () => {
  const { d, inserted } = deps();
  await handleLead(body, "x".repeat(500), d);
  expect(inserted[0].userAgent).toHaveLength(300);
});
test("โปรแกรมที่ไม่มี: 400 ไม่บันทึก", async () => {
  const { d, inserted } = deps();
  for (const product of ["nope", "hr"]) {
    const r = await handleLead({ ...body, product }, "", d);
    expect(r.status).toBe(400);
  }
  expect(inserted).toEqual([]);
});

describe("วัดผลโฆษณา (track → Meta CAPI)", () => {
  const id = "3f2a6c1e-9b7d-4c1a-8f00-123456789abc";
  const consented = { ...body, eventId: id, adConsent: true };
  function withTrack(over: Partial<LeadDeps> = {}) {
    const events: unknown[] = [];
    const x = deps({ track: ev => { events.push(ev); }, ...over });
    return { ...x, events };
  }
  test("ยินยอม + บันทึกใหม่สำเร็จ: เรียกครั้งเดียวด้วย eventId เดียวกับ browser", async () => {
    const { d, events } = withTrack();
    await handleLead(consented, "UA", d);
    expect(events).toEqual([{ eventId: id, phone: "0859774474", slug: "pos", productCode: "tkb-retail", productName: "TKB POS" }]);
  });
  test("ระบบคลาวด์ (mode signup) ก็นับ", async () => {
    const { d, events } = withTrack();
    await handleLead({ ...consented, product: "facescan" }, "", d);
    expect(events).toHaveLength(1);
  });
  test("ไม่มี eventId: สร้างให้ใหม่", async () => {
    const { d, events } = withTrack();
    await handleLead({ ...body, adConsent: true }, "", d);
    expect((events[0] as { eventId: string }).eventId).toMatch(/^[0-9a-f-]{36}$/);
  });
  test("ไม่ยินยอม: ไม่เรียก", async () => {
    const { d, events } = withTrack();
    await handleLead({ ...consented, adConsent: false }, "", d);
    expect(events).toHaveLength(0);
  });
  test("honeypot / ซ้ำใน 10 นาที / notify / insert ล้ม: ไม่เรียก", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const cases: [object, Partial<LeadDeps>][] = [
      [{ ...consented, website: "spam" }, {}],
      [consented, { repo: { insert: async () => {}, existsRecent: async () => true } }],
      [consented, { installer: () => null }],
      [consented, { repo: { insert: async () => { throw new Error("db"); }, existsRecent: async () => false } }],
    ];
    for (const [b, over] of cases) {
      const { d, events } = withTrack(over);
      await handleLead(b, "", d);
      expect(events).toHaveLength(0);
    }
    err.mockRestore();
  });
  test("track พัง: ผู้ใช้ยังได้ลิงก์", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { d } = deps({ track: () => { throw new Error("x"); } });
    expect((await handleLead(consented, "", d)).body).toMatchObject({ ok: true, mode: "download" });
    err.mockRestore();
  });
});

test("มาจากแอด: บันทึก UTM · ไม่มี = ไม่ใส่", async () => {
  const { d, inserted } = deps();
  await handleLead({ ...body, utm: { source: "facebook", medium: "paid", campaign: "pos-trial-2612", content: "Shot1" } }, "", d);
  expect(inserted[0]).toMatchObject({ utmSource: "facebook", utmMedium: "paid", utmCampaign: "pos-trial-2612", utmContent: "shot1" });
  const x = deps();
  await handleLead({ ...body, utm: { campaign: "<bad>" } }, "", x.d);
  expect(x.inserted[0]).not.toHaveProperty("utmCampaign");
});
