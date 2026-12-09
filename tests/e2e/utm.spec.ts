import { test, expect } from "@playwright/test";

const lineUrl = (t: string) => "https://line.me/R/oaMessage/%40793lptfr/?" + encodeURIComponent(t);
const AD = "/programs/pos?utm_source=facebook&utm_medium=paid&utm_campaign=pos-trial-2612&utm_content=pos-shot1";

test("มาจากแอด: ปุ่ม LINE ต่อท้าย #แคมเปญ ทุกหน้า และฟอร์มส่ง UTM", async ({ page }) => {
  await page.goto(AD);
  await expect(page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first()).toHaveAttribute("href", lineUrl("สมัคร TKB POS #pos-trial-2612"));

  // ไปหน้าอื่น (ไม่มี UTM ใน URL แล้ว) ยังจำได้
  await page.getByRole("link", { name: "นโยบายความเป็นส่วนตัว" }).last().click();
  await expect(page).toHaveURL(/\/privacy$/);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "สมัครทาง LINE" }).first()).toHaveAttribute("href", lineUrl("สมัคร #pos-trial-2612"));

  let sent: Record<string, unknown> | undefined;
  await page.route("/api/leads", async (r) => {
    sent = r.request().postDataJSON();
    await r.fulfill({ json: { ok: true, mode: "notify" } });
  });
  await page.goto("/programs/hotel#download");
  await expect(page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first()).toHaveAttribute("href", lineUrl("สมัคร TKB Hotel #pos-trial-2612"));
  await page.getByLabel("ชื่อ").fill("สมชาย");
  await page.getByLabel("เบอร์มือถือ").fill("085-977-4474");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /สมัครทดลองใช้ฟรี|ลงชื่อรับแจ้ง/ }).click();
  await expect(page.getByText(/ลงชื่อเรียบร้อย/)).toBeVisible();
  expect(sent?.utm).toEqual({ source: "facebook", medium: "paid", campaign: "pos-trial-2612", content: "pos-shot1" });
});

test("ไม่ได้มาจากแอด: ข้อความเดิม และฟอร์มไม่มี UTM", async ({ page }) => {
  let sent: Record<string, unknown> | undefined;
  await page.route("/api/leads", async (r) => {
    sent = r.request().postDataJSON();
    await r.fulfill({ json: { ok: true, mode: "notify" } });
  });
  await page.goto("/programs/pos?utm_campaign=%3Cscript%3E");
  await expect(page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first()).toHaveAttribute("href", lineUrl("สมัคร TKB POS"));
  await page.getByLabel("ชื่อ").fill("สมชาย");
  await page.getByLabel("เบอร์มือถือ").fill("085-977-4474");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /ดาวน์โหลดฟรี|ลงชื่อรับแจ้ง/ }).click();
  await expect(page.getByText(/ลงชื่อเรียบร้อย/)).toBeVisible();
  expect(sent).not.toHaveProperty("utm");
});

test("คอมพิวเตอร์: QR ในกล่องสร้างใหม่พร้อม #แคมเปญ", async ({ page, isMobile }) => {
  test.skip(isMobile, "เฉพาะคอมพิวเตอร์");
  await page.goto("/programs/pos");
  await page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first().click();
  const plain = await page.getByRole("dialog").locator("[role=img] svg").first().innerHTML();
  await page.goto(AD);
  await page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first().click();
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByRole("img", { name: "QR code เปิดแชต LINE พร้อมข้อความ สมัคร TKB POS #pos-trial-2612" })).toBeVisible();
  await expect(dlg).toContainText("แล้วพิมพ์ สมัคร TKB POS #pos-trial-2612");
  await expect.poll(() => dlg.locator("[role=img] svg").first().innerHTML()).not.toBe(plain);
});
