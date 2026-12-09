import { clean, cleanTag, parseUtm, withCampaign } from "@/lib/utm";

test("อ่าน UTM จากลิงก์แอด (ตัวพิมพ์ใหญ่ → เล็ก)", () => {
  expect(parseUtm("?utm_source=facebook&utm_medium=paid&utm_campaign=POS-trial-2612&utm_content=pos-shot1&fbclid=x")).toEqual({
    source: "facebook", medium: "paid", campaign: "pos-trial-2612", content: "pos-shot1",
  });
});
test("ไม่มี utm_campaign หรือผิดรูปแบบ = null", () => {
  expect(parseUtm("")).toBeNull();
  expect(parseUtm("?utm_source=facebook")).toBeNull();
  expect(parseUtm("?utm_campaign=<script>")).toBeNull();
  expect(parseUtm(`?utm_campaign=${"a".repeat(51)}`)).toBeNull();
});
test("ค่ารองที่ผิดรูปแบบถูกทิ้ง แต่ campaign ยังใช้ได้", () => {
  expect(parseUtm("?utm_campaign=pos-trial-2612&utm_source=face%20book&utm_content=ภาพ1")).toEqual({ campaign: "pos-trial-2612" });
});
test("clean: ตรวจ object จาก client", () => {
  expect(clean({ campaign: "hotel-trial-2701", source: "facebook", extra: "x" })).toEqual({ campaign: "hotel-trial-2701", source: "facebook" });
  expect(clean({ source: "facebook" })).toBeNull();
  expect(clean("pos")).toBeNull();
  expect(clean(null)).toBeNull();
  expect(cleanTag(5)).toBeUndefined();
});
test("ข้อความ LINE: ต่อท้าย #แคมเปญ เฉพาะเมื่อมาจากแอด", () => {
  expect(withCampaign("สมัคร TKB POS", "pos-trial-2612")).toBe("สมัคร TKB POS #pos-trial-2612");
  expect(withCampaign("สมัคร TKB POS")).toBe("สมัคร TKB POS");
});
