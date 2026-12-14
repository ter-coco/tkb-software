import { test, expect } from "@playwright/test";

test("วิธีติดตั้ง", async ({ page }) => {
  await page.goto("/install");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("วิธีติดตั้ง");
  await expect(page.getByText("Run anyway").first()).toBeVisible();
  await expect(page.getByRole("img", { name: "ตั้งค่าร้านครั้งแรกหลังติดตั้ง" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "ใช้งานจากมือถือในร้าน" })).toBeVisible();
  await expect(page.locator("main")).toContainText("http://<IP เครื่องหลัก>:3000");
  await expect(page.getByRole("heading", { name: "ข้อมูลอยู่ที่ไหน" })).toBeVisible();
  await expect(page.locator("main")).toContainText("Windows 10");
  const ai = page.locator("#ai");
  await expect(ai.getByRole("heading", { name: "ตั้งค่า AI อ่านบิล (ไม่บังคับ)" })).toBeVisible();
  await expect(ai).toContainText("ระบบ → ตั้งค่า AI อ่านบิล");
  await expect(ai).toContainText("1–2 บาทต่อบิล");
  await expect(ai.getByRole("link", { name: "Google AI Studio" })).toHaveAttribute("href", "https://aistudio.google.com/app/apikey");
});

test("นโยบายความเป็นส่วนตัว: แชต LINE และการประมวลผลด้วย AI", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const t of ["LINE", "AI", "OpenAI", "ต่างประเทศ", "สลิป", "อีเมล", "กฎหมายบัญชี", "ประมาณ 20 ข้อความ", "ตอบอัตโนมัติ", "ไม่เกิน 2 ปี", "ไม่จัดเก็บบทสนทนา", "เบอร์โทรศัพท์และข้อมูลลิขสิทธิ์", "แจ้งเตือนก่อนลิขสิทธิ์หมดอายุให้ท่านทางอีเมลหรือ LINE", "ข้อมูลราคาที่เราเตรียมไว้", "ตอบรับว่าได้รับสลิปโดยอัตโนมัติ", "ตรวจสอบและยืนยันการชำระเงิน"]) await expect(main).toContainText(t);
});

test("นโยบายความเป็นส่วนตัว", async ({ page }) => {
  await page.goto("/privacy");
  for (const t of ["ชื่อ", "เบอร์โทร", "085-977-4474", "@tkbcon", "2 ปี", "2026-12-09", "Supabase", "Vercel", "LINE: แจ้งเตือน", "โดยสมัครใจ", "ถอนความยินยอม", "สคส."])
    await expect(page.locator("main")).toContainText(t);
});

test("นโยบายความเป็นส่วนตัว: ครบหัวข้อตาม PDPA", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const h of ["ขอบเขตของนโยบาย", "ผู้ควบคุมข้อมูลส่วนบุคคล", "วัตถุประสงค์และฐานทางกฎหมาย", "การส่งข้อมูลไปต่างประเทศ", "ระยะเวลาเก็บข้อมูล", "การรักษาความปลอดภัยของข้อมูล", "คุกกี้", "สิทธิ์ของท่าน", "การร้องเรียน"])
    await expect(main.getByRole("heading", { level: 2, name: new RegExp(h) })).toBeVisible();
  for (const t of ["มาตรา 24(3)", "ข้อมูลการใช้งานลิขสิทธิ์โปรแกรม", "GitHub", "ภายใน 30 วัน", "ขอรับสำเนา", "ปรับปรุงล่าสุด: 14 ธันวาคม 2569", "Google Ads", "201/16 หมู่ 6 ตำบลทุ่งสุขลา อำเภอศรีราชา จังหวัดชลบุรี", "support@tkbcon.com", "72 ชั่วโมง", "มาตรา 26", "Standard Contractual Clauses", "ศาสนาและหมู่เลือด", "TKB Engineering", "Meta Pixel", "เบอร์โทรที่แปลงเป็นรหัสแฮช SHA-256", "ไม่ส่งข้อมูลใดจากการใช้เว็บไซต์ของท่านให้ Meta", "Meta Platforms (Facebook)", "มาตรา 28(2)", "ชื่อแคมเปญโฆษณาที่ทำให้ท่านเข้ามา", "อ่านรายการชิ้นส่วนโครงสร้างตามคำสั่งของผู้ใช้เท่านั้น", "บริษัทไม่จัดเก็บภาพแบบไว้ในระบบดังกล่าว ภาพถูกส่งต่อเพื่อประมวลผลแล้วไม่เก็บไว้", "เราใช้ผู้ให้บริการ AI ภายนอกช่วยตอบข้อความใน LINE"])
    await expect(main).toContainText(t);
  await expect(main).not.toContainText("AI ของ OpenAI");
});

test("นโยบายความเป็นส่วนตัว: บันทึกการยอมรับข้อกำหนดและการตรวจรายการ (TKB Engineering)", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const t of ["บันทึกการยอมรับข้อกำหนด (TKB Engineering)", "User-Agent) รหัสผู้ใช้ เวอร์ชันข้อกำหนด", "ไม่เก็บรหัสเข้าใช้ตัวจริง", "บันทึกการตรวจรายการจากการอ่านแบบ", "ไม่เก็บภาพแบบหรือเนื้อหาแบบ", "ใช้เป็นหลักฐานเมื่อมีข้อพิพาท (มาตรา 24(5))", "ตลอดระยะเวลาที่ใช้งาน และอีก 10 ปีนับแต่สิ้นสุดการใช้งาน ตามอายุความ"])
    await expect(main).toContainText(t);
});

test("นโยบายความเป็นส่วนตัว: อุปกรณ์ที่ใช้เข้าสู่ระบบ (TKB Engineering)", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const t of ["รหัสอุปกรณ์แบบสุ่ม", "จำกัดจำนวนอุปกรณ์ต่อรหัสเข้าใช้", "ตามข้อกำหนดการใช้งานข้อ 5.3", "ลบเมื่อบริษัทล้างอุปกรณ์"])
    await expect(main).toContainText(t);
});

test("นโยบายความเป็นส่วนตัว: สมัครทาง LINE แล้วตอบรับข่าวสาร ส่งข้อมูลแบบแฮชให้ Meta", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const t of ["การสมัครทาง LINE ที่ท่านตอบรับข่าวสาร", "อีเมลและรหัสผู้ใช้ LINE ที่แปลงเป็นรหัสแฮช SHA-256", "หาผู้ที่สนใจคล้ายกัน", "ถ้าตอบ \"ไม่รับ\" เราจะไม่ส่งข้อมูลการสมัครของท่านให้ Meta", "พิมพ์ \"เลิกรับข่าวสาร\""])
    await expect(main).toContainText(t);
  await expect(main).not.toContainText("วัดผลโฆษณา เฉพาะเมื่อท่านกดยอมรับคุกกี้ (รายละเอียดในข้อ 13)");
  // ข้อ 10 (ส่งไปต่างประเทศ) และข้อ 13 ต้องไม่ขัดกัน: ปฏิเสธคุกกี้ = เฉพาะบนเว็บ
  await expect(main).toContainText("เฉพาะเมื่อท่านกดยอมรับคุกกี้บนเว็บไซต์ หรือ (เฉพาะ Meta) ตอบรับข่าวสารเมื่อสมัครทาง LINE หลังได้รับแจ้ง");
  await expect(main).toContainText("และไม่ส่งข้อมูลใดจากการใช้เว็บไซต์ของท่านให้ Meta");
  await expect(main).toContainText("คำตอบในแบนเนอร์คุกกี้เก็บไว้ในเบราว์เซอร์ของท่าน");
  await expect(main).toContainText("และให้ Meta แสดงโฆษณาแก่ผู้ที่สนใจคล้ายกัน");
});

test("นโยบายความเป็นส่วนตัว: สมัคร TKB Engineering ทาง LINE", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const t of ["ข้อมูลการสมัครใช้ TKB Engineering ทาง LINE", "ชื่อ-นามสกุล เบอร์โทร อีเมล อาชีพ", "รหัสผู้ใช้ LINE", "อาชีพ", "(มาตรา 19)", "เลิกรับข่าวสาร", "ไม่ยินยอมก็ใช้แพ็กเกจฟรีหรือทดลองใช้โปรแกรมได้", "ตลอดระยะเวลาที่ใช้งาน และอีก 2 ปีหลังสิ้นสุด", "จนกว่าจะถอนความยินยอม"])
    await expect(main).toContainText(t);
});

test("นโยบายความเป็นส่วนตัว: สมัครทดลองใช้ TKB POS / FaceScan / Hotel ทาง LINE", async ({ page }) => {
  await page.goto("/privacy");
  const main = page.locator("main");
  for (const t of ["ข้อมูลการสมัครทดลองใช้ TKB POS, TKB FaceScan and HR System และ TKB Hotel ทาง LINE", "ชื่อ-นามสกุล เบอร์โทร อีเมล (ถ้าท่านให้) โปรแกรมที่สมัคร", "แจ้งเมื่อโปรแกรมมีรุ่นใหม่", "ก่อนเข้าทำสัญญา (มาตรา 24(3))", "ลิงก์ทดลองใช้ผ่านเว็บไซต์หรือ LINE"])
    await expect(main).toContainText(t);
});

test("ข้อกำหนดการใช้งาน TKB Engineering", async ({ page }) => {
  await page.goto("/terms");
  const main = page.locator("main");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ข้อกำหนดและเงื่อนไขการใช้งาน TKB Engineering");
  for (let i = 1; i <= 9; i++) await expect(main.getByRole("heading", { level: 2, name: new RegExp(`^${i}\\. `) })).toBeVisible();
  // ฉบับต้องตรงกับ TERMS_VERSION ใน tkb-engineering/shared/terms.js
  for (const t of ["ฉบับ 2026-12-19", "มีผลวันที่ 19 ธันวาคม 2569", "ไม่เกิน 3 เครื่อง", "คอมพิวเตอร์ไม่เกิน 2 เครื่อง", "หลีกเลี่ยงการจำกัดจำนวนอุปกรณ์", "ไม่ใช่การให้บริการวิชาชีพวิศวกรรมควบคุม", "12 เดือนก่อนเกิดเหตุ", "TKBAI-", "Data Processor", "ไม่น้อยกว่า 15 วัน", "กฎหมายไทย", "support@tkbcon.com", "@tkbcon"])
    await expect(main).toContainText(t);
  await expect(main).not.toContainText("(ร่าง)");
  await expect(main.getByRole("link", { name: "นโยบายความเป็นส่วนตัวของบริษัท" })).toHaveAttribute("href", "/privacy");
});

test("ส่วนท้ายมีลิงก์ข้อกำหนด", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "ข้อกำหนดการใช้งาน TKB Engineering" })).toHaveAttribute("href", "/terms");
});

for (const path of ["/install", "/privacy", "/terms"]) {
  test(`${path} ไม่มีแนวนอนล้นจอ`, async ({ page }) => {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
