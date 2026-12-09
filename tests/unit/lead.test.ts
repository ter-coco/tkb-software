import { validateLead } from "@/lib/lead";

const ok = { product: "pos", name: "  สมชาย   ใจดี ", phone: "085-977-4474", consent: true, website: "" };
test("ผ่าน: ตัดช่องว่างชื่อ และ normalize เบอร์", () =>
  expect(validateLead(ok)).toEqual({ ok: true, value: { ...ok, name: "สมชาย ใจดี", phone: "0859774474", adConsent: false } }));
test("ข้อความผิดพลาดภาษาไทย", () => {
  const r = validateLead({ product: "nope", name: "   ", phone: "02-123-4567", consent: false });
  expect(r).toEqual({ ok: false, errors: {
    product: "ไม่พบโปรแกรมนี้", name: "กรุณากรอกชื่อ",
    phone: "กรุณากรอกเบอร์มือถือ 10 หลัก เช่น 081-234-5678", consent: "กรุณาติ๊กยินยอมก่อนส่งข้อมูล",
  } });
});
test("ชื่อยาวเกิน 100", () =>
  expect(validateLead({ ...ok, name: "ก".repeat(101) })).toMatchObject({ ok: false, errors: { name: "ชื่อยาวเกิน 100 ตัวอักษร" } }));
test("body ไม่ใช่ object", () => expect(validateLead(null).ok).toBe(false));
test("โปรแกรมที่สมัครทาง LINE อย่างเดียว ส่งฟอร์มเว็บไม่ได้", () =>
  expect(validateLead({ ...ok, product: "engineering" })).toMatchObject({ ok: false, errors: { product: "ไม่พบโปรแกรมนี้" } }));
test("eventId และ adConsent: รับเฉพาะค่าที่ถูกรูปแบบ", () => {
  const id = "3f2a6c1e-9b7d-4c1a-8f00-123456789abc";
  expect(validateLead({ ...ok, eventId: id, adConsent: true })).toMatchObject({ ok: true, value: { eventId: id, adConsent: true } });
  for (const bad of ["", "short", "x".repeat(65), "<script>", 123]) {
    const r = validateLead({ ...ok, eventId: bad, adConsent: "yes" });
    expect(r.ok && r.value.eventId).toBeUndefined();
    expect(r.ok && r.value.adConsent).toBe(false);
  }
});
