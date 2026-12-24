import { products, getProduct, availableProducts } from "@/config/products";

test("slug และ code ไม่ซ้ำ", () => {
  expect(new Set(products.map(p => p.slug)).size).toBe(products.length);
  expect(new Set(products.map(p => p.code)).size).toBe(products.length);
});
test("code ตรงกับรูปแบบรหัสของ license-server", () => {
  for (const p of products) expect(p.code).toMatch(/^[a-z][a-z0-9-]{1,39}$/);
});
test("โปรแกรมตอนเปิดเว็บ", () => {
  expect(products.map(p => [p.slug, p.code, p.status])).toEqual([
    ["pos", "tkb-retail", "available"],
    ["facescan", "tkb-facescan", "available"],
    ["hotel", "tkb-hotel", "available"],
    ["engineering", "tkb-engineering", "available"],
  ]);
  expect(getProduct("pos")?.fullName).toBe("โปรแกรมร้านค้าปลีก-ขายส่งครบวงจร");
  expect(getProduct("pos")?.trialDays).toBe(15);
  expect(getProduct("facescan")?.fullName).toBe("ระบบสแกนหน้าลงเวลาพนักงานและระบบบริหารจัดการงานฝ่ายบุคคล");
  expect(getProduct("facescan")?.delivery).toBe("cloud");
  expect(getProduct("hotel")?.delivery).toBe("cloud");
  expect(getProduct("hotel")?.signupUrl).toBe("https://hotel.tkbcon.com/#trial");
  expect(getProduct("nope")).toBeUndefined();
  expect(availableProducts().map(p => p.slug)).toEqual(["pos", "facescan", "hotel", "engineering"]);
});
test("ป้ายบนการ์ด", () => {
  for (const s of ["pos", "facescan", "hotel"]) expect(getProduct(s)!.badge).toBe("ทดลองใช้ฟรีทุกฟีเจอร์ 15 วัน");
  expect(getProduct("engineering")).toMatchObject({
    badge: "ทดลองใช้ฟรีทุกฟีเจอร์ 7 วัน",
    badgeNote: "AI อ่านแบบ 5 ภาพ",
    lineOnly: true,
    fullName: "ชุดเครื่องมือวิศวกรรมโยธา",
    lineSignupText: "สมัคร TKB Engineering",
    appUrl: "https://engineering.tkbcon.com",
    delivery: "cloud",
    trialDays: 7,
  });
});
test("ทุกโปรแกรมที่เปิดใช้มีสีประจำโปรแกรมและข้อความสมัคร LINE", () => {
  for (const p of availableProducts()) {
    expect(p.accent).toMatch(/^#[0-9a-f]{6}$/i);
    // FaceScan ใช้คำสั้น "สมัคร HR" (ต้องตรงกับ tkb-console src/lib/signup/copy.ts)
    expect(p.lineSignupText).toMatch(p.slug === "facescan" ? /^สมัคร HR$/ : /^สมัคร TKB /);
  }
});
test("ตารางแพ็กเกจ Engineering 5 แพ็กเกจ ไม่มีราคา", () => {
  const pk = getProduct("engineering")!.packages!;
  expect(pk.map((x) => [x.name, x.ai])).toEqual([
    ["ฟรี", "0"], ["BASIC", "10"], ["PRO", "30"], ["MAX", "50"], ["Ultra", "100"],
  ]);
  for (const x of pk) expect(`${x.name} ${x.highlight}`).not.toMatch(/บาท|฿/);
});
test("โปรแกรมพร้อมใช้มีจุดเด่นอย่างน้อย 6 ข้อ และภาพหน้าจอมี alt", () => {
  for (const p of availableProducts()) {
    expect(p.features.length).toBeGreaterThanOrEqual(6);
    for (const s of p.screenshots) expect(s.alt.length).toBeGreaterThan(0);
    expect(p.startSteps.length).toBeGreaterThan(0);
  }
});

test("TKB Engineering ใช้สีโลโก้จริง (กรอบเขียวเข้ม เส้นเขียวมิ้นต์)", () => {
  const eng = getProduct("engineering")!;
  expect(eng.accent).toBe("#1a3830");
  expect(eng.iconInk).toBe("#90c5a8");
});

test("ทุกฟีเจอร์ของ TKB POS มีไอคอนและสีกลุ่มเหมือนในโปรแกรม", () => {
  const pos = getProduct("pos")!;
  for (const f of pos.features) {
    expect(f.icon, f.title).toBeTruthy();
    expect(f.tone, f.title).toBeTruthy();
  }
  expect(pos.features.find((f) => f.title.startsWith("อ่านบิลซื้อ"))).toMatchObject({ icon: "scan-text", tone: "teal" });
});
test("FaceScan: 4 กลุ่ม โมดูลเสริม 3 กลุ่ม เหตุผล 3 ข้อ ป้ายจุดเด่น 4 ป้าย", () => {
  const p = getProduct("facescan")!;
  expect(p.featureGroups!.map((g) => g.title)).toEqual(["ลงเวลา", "เงินเดือน & OT", "วันลาและผลงาน", "เอกสารพนักงานและแรงงานต่างด้าว"]);
  expect(p.featureGroups!.map((g) => !!g.addon)).toEqual([false, true, true, true]);
  expect(p.featureGroups!.every((g) => g.items.length >= 2)).toBe(true);
  expect(p.reasons).toHaveLength(3);
  expect(p.highlights).toEqual(["ทดลองฟรี 15 วัน", "ไม่ต้องติดตั้ง ไม่ต้องซื้อเครื่องสแกน", "รายงานไทย-พม่า", "ซ่อนค่าจ้างจากคนที่ไม่มีสิทธิ์"]);
  const pay = p.featureGroups![1].items.map((i) => i.title + i.detail).join(" ");
  for (const w of ["เงินเพิ่ม", "เงินหัก", "ประกันสังคม", "กองทุน", "สุทธิ"]) expect(pay).toContain(w);
  // ตัวอย่างต้องตรงกับในโปรแกรม (เบิกล่วงหน้า) — ไม่มีระบบเงินกู้/ผ่อนชำระ
  expect(pay).toContain("เบิกล่วงหน้า");
  expect(pay).not.toContain("เงินยืม");
});
test("Engineering: 5 กลุ่มพร้อมป้ายแพ็กเกจ กลุ่มใหม่บริหารงานก่อสร้าง ลำดับงาน และส่วนแนะนำ 2 ฟีเจอร์ใหม่", () => {
  const p = getProduct("engineering")!;
  expect(p.featureGroups!.map((g) => [g.title, g.badge, !!g.isNew])).toEqual([
    ["เสาเข็มและฐานราก", "เริ่มที่แพ็กเกจฟรี", false],
    ["โครงสร้างคอนกรีต", "เริ่มที่แพ็กเกจฟรี", false],
    ["อ่านแบบ เหล็ก และปริมาณงาน", "BASIC / PRO", false],
    ["งานชั่วคราวและโครงสร้างเหล็ก", "PRO / MAX", false],
    ["บริหารงานก่อสร้าง", "แพ็กเกจ MAX ขึ้นไป", true],
  ]);
  expect(p.featureGroups!.every((g) => !g.addon)).toBe(true);
  expect(p.flow).toEqual(["อ่านแบบ DXF / PDF", "ตารางดัดเหล็ก BBS", "ถอดปริมาณ BOQ", "แผนงานก่อสร้าง", "Method Statement"]);
  expect(p.spotlights!.map((s) => s.title)).toEqual(["แผนงานก่อสร้าง Gantt · S-curve · งวดงาน", "Method Statement พร้อม ITP และ JSA"]);
  for (const s of p.spotlights!) {
    expect(s.kicker).toBe("ใหม่ · แพ็กเกจ MAX ขึ้นไป");
    expect(s.points.length).toBeGreaterThanOrEqual(4);
    expect(s.image.src).toMatch(/^\/screenshots\/engineering\//);
  }
  expect(p.reasons).toHaveLength(3);
  expect(p.reasonsTitle).toBe("ทำไมวิศวกรเลือก TKB Engineering");
  // ต้องตรงกับแพ็กเกจจริง: schedule + ms อยู่ใน MAX/Ultra
  expect(p.packages!.find((x) => x.name === "MAX")!.highlight).toMatch(/แผนงานก่อสร้าง.*Method Statement/);
});
test("POS: ฟีเจอร์เด่นพร้อมภาพจริง 6 ส่วน + ภาพหน้าจออื่น 6 ภาพ", () => {
  const p = getProduct("pos")!;
  expect(p.spotlights).toHaveLength(6);
  expect(p.spotlightsTitle).toBe("ดูการทำงานจริงของ TKB POS");
  expect(p.screenshots).toHaveLength(6);
  for (const s of [...p.spotlights!.map((x) => x.image), ...p.screenshots]) {
    expect(s.src).toMatch(/^\/screenshots\/pos\//);
    expect(s.alt.length).toBeGreaterThan(5);
  }
  // ภาพไม่ซ้ำกันระหว่างสองส่วน
  const srcs = [...p.spotlights!.map((x) => x.image.src), ...p.screenshots.map((x) => x.src)];
  expect(new Set(srcs).size).toBe(srcs.length);
});
test("โปรแกรมอื่นไม่มีข้อมูลส่วนใหม่", () => {
  const hotel = getProduct("hotel")!;
  expect([hotel.highlights, hotel.featureGroups, hotel.reasons]).toEqual([undefined, undefined, undefined]);
  const pos = getProduct("pos")!; // POS มีป้ายจุดเด่น แต่ยังไม่มีกลุ่มความสามารถ/เหตุผล
  expect([pos.featureGroups, pos.reasons]).toEqual([undefined, undefined]);
});
