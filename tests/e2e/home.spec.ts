import { test, expect, type Page } from "@playwright/test";

const lineUrl = (t: string) => "https://line.me/R/oaMessage/%40793lptfr/?" + encodeURIComponent(t);
const visibleSlide = (page: Page) => page.locator('[data-testid="hero-slide"][aria-hidden="false"]');

test("hero: แบรนด์ ปุ่มสมัคร LINE และสไลด์ 4 โปรแกรม", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "TKB Software" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("เจ้าของกิจการและวิศวกร");
  const hero = page.locator("#hero");
  await expect(hero.getByRole("link", { name: "สมัครทาง LINE" })).toHaveAttribute("href", lineUrl("สมัคร"));
  await expect(hero.getByRole("link", { name: "ดูโปรแกรมทั้งหมด" })).toHaveAttribute("href", "#programs");
  await expect(page.getByTestId("hero-slide")).toHaveCount(4);
  await expect(visibleSlide(page)).toContainText("TKB POS");
  await page.getByRole("button", { name: "ไปที่สไลด์ TKB Hotel" }).click();
  await expect(visibleSlide(page)).toContainText("TKB Hotel");
  await page.getByRole("button", { name: "สไลด์ถัดไป" }).click();
  await expect(visibleSlide(page)).toContainText("TKB Engineering");
});

test("สไลด์เลื่อนเองทุก 5 วินาที", async ({ page }) => {
  await page.goto("/");
  await expect(visibleSlide(page)).toContainText("TKB POS");
  await page.mouse.move(0, 0); // เมาส์ไม่อยู่บนสไลด์
  await expect(visibleSlide(page)).toContainText("TKB FaceScan and HR System", { timeout: 7000 });
});

test("ตั้งค่าลดการเคลื่อนไหว: ไม่เลื่อนเอง แต่กดเปลี่ยนได้", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(6000);
  await expect(visibleSlide(page)).toContainText("TKB POS");
  await page.getByRole("button", { name: "ไปที่สไลด์ TKB FaceScan and HR System" }).click();
  await expect(visibleSlide(page)).toContainText("TKB FaceScan and HR System");
});

test("การ์ดทุกโปรแกรม พร้อมป้ายและปุ่มสมัคร", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByTestId("product-card");
  await expect(cards).toHaveCount(4);
  const expected = [
    ["TKB POS", "pos", "สมัคร TKB POS"],
    ["TKB FaceScan and HR System", "facescan", "สมัคร HR"],
    ["TKB Hotel", "hotel", "สมัคร TKB Hotel"],
    ["TKB Engineering", "engineering", "สมัคร TKB Engineering"],
  ] as const;
  for (const [i, [name, slug, text]] of expected.entries()) {
    const card = cards.nth(i);
    await expect(card).toContainText(name);
    await expect(card.getByRole("link", { name: "ดูรายละเอียด" })).toHaveAttribute("href", `/programs/${slug}`);
    await expect(card.getByRole("link", { name: "สมัครทาง LINE" })).toHaveAttribute("href", lineUrl(text));
  }
  for (const i of [0, 1, 2]) await expect(cards.nth(i)).toContainText("ทดลองใช้ฟรีทุกฟีเจอร์ 15 วัน");
  await expect(cards.nth(3)).toContainText("ทดลองใช้ฟรีทุกฟีเจอร์ 7 วัน");
  await expect(cards.nth(3)).toContainText("AI อ่านแบบ 5 ภาพ");
  await expect(page.locator("#contact")).toContainText("085-977-4474");
});

test("ไม่มีแนวนอนล้นจอที่ 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("404 ภาษาไทย", async ({ page }) => {
  const res = await page.goto("/programs/xyz");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("ไม่พบหน้านี้")).toBeVisible();
});

test("สไลด์เป็นภูมิภาคมีชื่อ และมีปุ่มหยุดเลื่อน", async ({ page }) => {
  await page.goto("/");
  const region = page.getByRole("region", { name: "โปรแกรมของ TKB Software" });
  await expect(region).toHaveAttribute("aria-roledescription", "carousel");
  await expect(visibleSlide(page)).toHaveAttribute("aria-label", "1 จาก 4: TKB POS");
  await page.mouse.move(0, 0);
  await page.getByRole("button", { name: "หยุดเลื่อนสไลด์" }).click();
  await page.mouse.move(0, 0);
  await page.locator("body").click({ position: { x: 1, y: 1 } }); // ย้ายโฟกัสออก
  await page.waitForTimeout(6000);
  await expect(visibleSlide(page)).toContainText("TKB POS");
  await expect(page.getByRole("button", { name: "เลื่อนสไลด์อัตโนมัติ" })).toBeVisible();
});

test("กดเปลี่ยนสไลด์เองแล้ว สไลด์หยุดเลื่อนอัตโนมัติ", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "ไปที่สไลด์ TKB Hotel" }).click();
  await page.mouse.move(0, 0);
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  await page.waitForTimeout(6000);
  await expect(visibleSlide(page)).toContainText("TKB Hotel");
});

test("การ์ด TKB Engineering ใช้โลโก้จริงของแอป", async ({ page }) => {
  await page.goto("/");
  const logo = page.getByTestId("product-card").nth(3).locator('svg path[d="M3 20h18M6 20v-6h12v6M9 14V4h6v10"]');
  await expect(logo).toHaveCount(1);
});
