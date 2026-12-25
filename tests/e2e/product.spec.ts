import { test, expect } from "@playwright/test";

test("หน้า POS มีครบทุกส่วน", async ({ page }) => {
  await page.goto("/programs/pos");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("โปรแกรมร้านค้าปลีก-ขายส่งครบวงจร");
  await expect(page.getByText("by TKB Software")).toBeVisible();
  for (const id of ["features", "screenshots", "download", "requirements", "install"])
    await expect(page.locator(`#${id}`)).toBeVisible();
  await expect(page.locator("#video")).toHaveCount(0); // ยังไม่มีคลิป → ซ่อน
  await expect(page.locator("#features li")).toHaveCount(11);
  await expect(page.locator("#features").getByRole("link", { name: /วิธีตั้งค่า AI อ่านบิล/ })).toHaveAttribute("href", "/install#ai");
  await expect(page.locator("#requirements")).toContainText("Windows 10");
  await expect(page.locator("#install a[href='/install']")).toBeVisible();
  await expect(page.getByRole("link", { name: /LINE/ }).first()).toBeVisible();
  // installers.ts มีตัวติดตั้ง POS แล้ว → ปุ่มหัวหน้าเป็นโหมดดาวน์โหลด
  // ปุ่มหลัก = สมัครทาง LINE (เปิดแชตพร้อมข้อความ) · ฟอร์มเป็นทางสำรอง
  const lineUrl = "https://line.me/R/oaMessage/%40tkbcon/?" + encodeURIComponent("สมัคร TKB POS");
  const lineBtns = page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" });
  await expect(lineBtns).toHaveCount(2); // หัวหน้า + กล่องใน #download
  await expect(lineBtns.first()).toHaveAttribute("href", lineUrl);
  await expect(page.getByRole("link", { name: "ไม่ใช้ LINE? กรอกฟอร์ม" })).toHaveAttribute("href", "#download");
  await expect(page.locator("#download")).toContainText("หรือกรอกฟอร์มนี้ (ไม่ใช้ LINE)");
  await expect(page.locator("#download").getByRole("button", { name: "ดาวน์โหลดฟรี ทดลองใช้ 15 วัน" })).toBeVisible();
  await expect(page.locator("#download form")).toHaveCount(1);
  await expect(page.locator("#screenshots a[target='_blank']")).toHaveCount(6);
  await expect(page.locator("#screenshots h2")).toHaveText("หน้าจออื่น ๆ ในโปรแกรม");
  await expect(page.locator("#spotlights h2")).toHaveText("ดูการทำงานจริงของ TKB POS");
  await expect(page.locator("#spotlights [data-spotlight]")).toHaveCount(6);
  // ทุกภาพในส่วนนี้โหลดได้จริง
  for (const src of await page.locator("#spotlights a[target='_blank'], #screenshots a[target='_blank']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!)))
    expect((await page.request.get(src)).status(), src).toBe(200);
});

test("หน้า FaceScan: ระบบคลาวด์ สมัครทดลองใช้ ไม่มีขั้นตอน Windows", async ({ page }) => {
  await page.goto("/programs/facescan");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ระบบสแกนหน้าลงเวลาพนักงานและระบบบริหารจัดการงานฝ่ายบุคคล");
  await expect(page.locator("#features [data-feature-group]")).toHaveCount(4);
  await expect(page.locator("#features [data-addon]")).toHaveCount(3);
  await expect(page.locator("#features [data-addon]").first()).toContainText("โมดูลเสริม");
  await expect(page.locator("#highlights li")).toHaveCount(4);
  await expect(page.locator("#reasons li")).toHaveCount(3);
  await expect(page.locator("#screenshots")).toHaveCount(0); // ยังไม่มีภาพ → ซ่อน
  await expect(page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first()).toHaveAttribute(
    "href",
    "https://line.me/R/oaMessage/%40tkbcon/?" + encodeURIComponent("สมัคร HR"),
  );
  await expect(page.getByRole("link", { name: "ไม่ใช้ LINE? กรอกฟอร์ม" })).toHaveAttribute("href", "#download");
  await expect(page.locator("#download h2")).toHaveText("สมัครทดลองใช้ฟรี 15 วัน");
  await expect(page.locator("#download").getByRole("button", { name: "สมัครทดลองใช้ฟรี 15 วัน" })).toBeVisible();
  await expect(page.locator("#install")).toContainText("เริ่มใช้งานใน 3 ขั้นตอน");
  await expect(page.locator("#install a[href='/install']")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("Windows");
});

test("หน้า Hotel ไม่มีส่วนจุดเด่นและเหตุผล", async ({ page }) => {
  await page.goto("/programs/hotel");
  await expect(page.locator("#highlights, #reasons, [data-feature-group], #spotlights, #flow")).toHaveCount(0);
});

test("หน้า TKB Engineering: กลุ่มความสามารถ ลำดับงาน และฟีเจอร์ใหม่", async ({ page }) => {
  await page.goto("/programs/engineering");
  await expect(page.locator("#highlights li")).toHaveCount(5);
  await expect(page.locator("[data-feature-group]")).toHaveCount(5);
  await expect(page.locator("[data-addon]")).toHaveCount(0);
  await expect(page.locator("[data-feature-group='บริหารงานก่อสร้าง'] [data-new]")).toHaveText("ใหม่");
  await expect(page.locator("[data-feature-group='บริหารงานก่อสร้าง'] [data-badge]")).toHaveText("แพ็กเกจ MAX ขึ้นไป");
  await expect(page.locator("#flow li")).toHaveCount(5);
  await expect(page.locator("#features")).not.toContainText("เริ่มจากระบบลงเวลา");
  const sp = page.locator("#spotlights");
  await expect(sp.locator("h2")).toHaveText("มีอะไรใหม่ใน TKB Engineering");
  await expect(sp.locator("[data-spotlight]")).toHaveCount(2);
  await expect(sp.locator("img")).toHaveCount(2);
  await expect(page.locator("#reasons-section h2")).toHaveText("ทำไมวิศวกรเลือก TKB Engineering");
  await expect(page.locator("#screenshots img")).toHaveCount(3);
  await expect(page.locator("#packages")).toContainText("Method Statement");
});

test("FaceScan: ส่งฟอร์มแล้วได้ปุ่มไปหน้าสมัคร", async ({ page }) => {
  await page.route("/api/leads", (r) =>
    r.fulfill({ json: { ok: true, mode: "signup", signupUrl: "https://facescan.tkbcon.com/signup" } }),
  );
  await page.goto("/programs/facescan");
  await page.getByLabel("ชื่อ").fill("สมชาย");
  await page.getByLabel("เบอร์มือถือ").fill("085-977-4474");
  await page.getByRole("checkbox").check();
  await page.locator("#download").getByRole("button", { name: "สมัครทดลองใช้ฟรี 15 วัน" }).click();
  await expect(page.getByRole("link", { name: "ไปหน้าสมัครทดลองใช้" })).toHaveAttribute("href", "https://facescan.tkbcon.com/signup");
  await expect(page.locator("#download")).toContainText("เพิ่มพนักงาน");
});

test("หน้า /install แสดงเฉพาะโปรแกรมที่ต้องติดตั้ง", async ({ page }) => {
  await page.goto("/install");
  await expect(page.locator("#facescan")).toHaveCount(0);
  await expect(page.locator("#pos")).toHaveCount(1);
});

test("ไม่มีแนวนอนล้นจอ", async ({ page }) => {
  await page.goto("/programs/pos");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("TKB Hotel เปิดหน้ารายละเอียดแบบคลาวด์", async ({ page }) => {
  expect((await page.goto("/programs/hotel"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ระบบบริหารจัดการโรงแรมทั้งระบบ PMS Channel Manager");
});

const engLine = "https://line.me/R/oaMessage/%40tkbcon/?" + encodeURIComponent("สมัคร TKB Engineering");

test("หน้า TKB Engineering: สมัครทาง LINE เปิดแอป และสรุปแพ็กเกจ", async ({ page }) => {
  expect((await page.goto("/programs/engineering"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ชุดเครื่องมือวิศวกรรมโยธา");
  await expect(page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first()).toHaveAttribute("href", engLine);
  await expect(page.getByRole("link", { name: "เปิด engineering.tkbcon.com" }).first()).toHaveAttribute(
    "href",
    "https://engineering.tkbcon.com",
  );
  const pkg = page.locator("#packages");
  await expect(pkg.locator("tbody tr")).toHaveCount(5);
  await expect(pkg).toContainText("ฟรี");
  await expect(pkg).toContainText("Ultra");
  await expect(pkg).toContainText("100 หน้า/เดือน");
  await expect(page.locator("main")).toContainText("ครบ 7 วันแล้วใช้แพ็กเกจฟรีต่อได้ไม่จำกัดเวลา");
  await expect(page.getByRole("link", { name: "ดูแพ็กเกจและราคาในแอป" })).toHaveAttribute("href", "https://engineering.tkbcon.com");
});

test("หน้า TKB Engineering: ไม่มีฟอร์มบนเว็บ", async ({ page }) => {
  await page.goto("/programs/engineering");
  await expect(page.locator("#download form")).toHaveCount(0);
  await expect(page.getByRole("link", { name: /ไม่ใช้ LINE\? กรอกฟอร์ม/ })).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText("หรือกรอกฟอร์มนี้");
});

test("หน้า FaceScan ไม่ล้นจอที่ 360 px (ป้ายจุดเด่น การ์ดกลุ่ม การ์ดเหตุผล)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/programs/facescan");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("หน้า TKB Engineering ไม่ล้นจอที่ 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/programs/engineering");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("หน้า TKB Engineering: ข้อความสมัครตรงกับที่บอทส่งจริง (รหัสเข้าใช้ ไม่ใช่ลิงก์)", async ({ page }) => {
  await page.goto("/programs/engineering");
  await expect(page.locator("#download")).not.toContainText("รับลิงก์ทดลองใช้ทันที");
  await expect(page.locator("#download")).toContainText("รับรหัสเข้าใช้");
});

test("หน้าโปรแกรม: ภาพหน้าจออยู่ข้างแบนเนอร์ด้านบน", async ({ page }) => {
  for (const [slug, name] of [["pos", "TKB POS"], ["facescan", "TKB FaceScan and HR System"], ["hotel", "TKB Hotel"], ["engineering", "TKB Engineering"]]) {
    await page.goto(`/programs/${slug}`);
    const img = page.locator("#program-hero").getByRole("img", { name: new RegExp(`^หน้าจอ ${name}`) });
    await expect(img).toBeVisible();
  }
});

test("หน้า POS: หัวข้อฟีเจอร์ใช้ไอคอนจากในโปรแกรม แทนเครื่องหมายถูก", async ({ page }) => {
  await page.goto("/programs/pos");
  await expect(page.locator("#features [data-feature-icon]")).toHaveCount(11);
  await expect(page.locator("#features li").first().locator("[data-feature-icon]")).toHaveAttribute("data-feature-icon", "shopping-cart");
  await page.goto("/programs/facescan"); // ยังไม่กำหนดไอคอน → ใช้เครื่องหมายถูกเดิม
  await expect(page.locator("#features [data-feature-icon]")).toHaveCount(0);
});

test("หน้า POS: แบนเนอร์บอกฟรี 15 วัน ราคา และ Windows · ส่วนสมัครอยู่ก่อนฟีเจอร์", async ({ page }) => {
  await page.goto("/programs/pos");
  await expect(page.locator("#highlights li")).toHaveText(["ทดลองฟรี 15 วัน", "ไม่ต้องใช้บัตรเครดิต", "สำหรับคอมพิวเตอร์ Windows 10/11"]);
  await expect(page.locator("#hero-price")).toContainText(/เริ่ม (2,990|3,900) บาท ต่อปี/);
  const order = await page.locator("section[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(order.indexOf("download")).toBeLessThan(order.indexOf("features"));
});

test("หน้า POS: หมดโปรแล้วแบนเนอร์แสดงราคาปกติ", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-01T00:00:00+07:00"));
  await page.goto("/programs/pos");
  await expect(page.locator("#hero-price")).toContainText("เริ่ม 3,900 บาท ต่อปี");
  await expect(page.locator("#hero-price")).not.toContainText("2,990");
});

test("หน้า POS มือถือ: แถบสมัครติดล่างจอ แสดงเมื่อเลื่อนพ้นปุ่มด้านบน", async ({ page, isMobile }) => {
  await page.goto("/programs/pos");
  const bar = page.locator("#sticky-cta");
  await expect(bar).toBeHidden();
  await page.locator("#spotlights").scrollIntoViewIfNeeded();
  await page.locator("#screenshots").scrollIntoViewIfNeeded();
  if (!isMobile) return expect(bar).toBeHidden(); // คอมพิวเตอร์ไม่มีแถบ
  await expect(bar.getByRole("link", { name: "ทดลองฟรีทาง LINE" })).toBeVisible();
  await page.locator("#download form").scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden(); // ถึงฟอร์มแล้ว ไม่บังฟอร์ม
});
