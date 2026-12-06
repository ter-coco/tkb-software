import { test, expect } from "@playwright/test";

const lineUrl = (t: string) => "https://line.me/R/oaMessage/%40793lptfr/?" + encodeURIComponent(t);

// คอมพิวเตอร์: line.me/R/oaMessage เด้งไปหน้าแรก line.me → ต้องเปิดกล่อง QR แทน
test("คอมพิวเตอร์: ปุ่มสมัครทาง LINE เปิดกล่อง QR ไม่ออกจากหน้า", async ({ page, isMobile }) => {
  test.skip(isMobile, "เฉพาะคอมพิวเตอร์");
  await page.goto("/programs/pos");
  const btn = page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first();
  await expect(btn).toHaveAttribute("href", lineUrl("สมัคร TKB POS"));
  await btn.click();
  const dlg = page.getByRole("dialog", { name: "สแกนด้วยมือถือเพื่อสมัครทาง LINE" });
  await expect(dlg).toBeVisible();
  await expect(dlg.getByRole("img", { name: /QR code เปิดแชต LINE พร้อมข้อความ สมัคร TKB POS/ }).locator("svg")).toBeVisible();
  await expect(dlg).toContainText("แล้วพิมพ์ สมัคร TKB POS");
  await expect(dlg).toContainText("@793lptfr");
  await expect(page).toHaveURL(/\/programs\/pos$/);
  expect(page.context().pages()).toHaveLength(1); // ไม่เปิดแท็บ line.me
  await dlg.getByRole("button", { name: "ปิด" }).click();
  await expect(dlg).toBeHidden();
});

test("คอมพิวเตอร์: กล่อง QR มีทางไปฟอร์ม และใช้ได้ทุกหน้า", async ({ page, isMobile }) => {
  test.skip(isMobile, "เฉพาะคอมพิวเตอร์");
  await page.goto("/programs/pos");
  await page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first().click();
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByRole("link", { name: "ไม่ใช้ LINE? กรอกฟอร์มบนเว็บแทน" })).toHaveAttribute("href", "#download");
  await dlg.getByRole("button", { name: "ปิด" }).click();
  // หน้าแรก: ปุ่มบนการ์ดเปิดกล่อง QR ของโปรแกรมนั้น และมีทางไปฟอร์มของโปรแกรมนั้น
  await page.goto("/");
  await page.getByTestId("product-card").nth(1).getByRole("link", { name: "สมัครทาง LINE" }).click();
  const cardDlg = page.getByRole("dialog");
  await expect(cardDlg).toContainText("แล้วพิมพ์ สมัคร TKB FaceScan");
  await expect(cardDlg.getByRole("link", { name: "ไม่ใช้ LINE? กรอกฟอร์มบนเว็บแทน" })).toHaveAttribute("href", "/programs/facescan#download");
  await cardDlg.getByRole("button", { name: "ปิด" }).click();
  // Engineering สมัครทาง LINE อย่างเดียว: ไม่มีทางไปฟอร์ม
  await page.getByTestId("product-card").nth(3).getByRole("link", { name: "สมัครทาง LINE" }).click();
  await expect(page.getByRole("dialog")).toContainText("แล้วพิมพ์ สมัคร TKB Engineering");
  await expect(page.getByRole("dialog").getByRole("link", { name: "ไม่ใช้ LINE? กรอกฟอร์มบนเว็บแทน" })).toHaveCount(0);
  await page.getByRole("dialog").getByRole("button", { name: "ปิด" }).click();
  for (const [slug, text] of [["facescan", "สมัคร TKB FaceScan"], ["hotel", "สมัคร TKB Hotel"]]) {
    await page.goto(`/programs/${slug}`);
    await page.locator("#download").getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).click();
    await expect(page.getByRole("dialog")).toContainText(`แล้วพิมพ์ ${text}`);
  }
});

test("มือถือ: ปุ่มสมัครทาง LINE เปิดลิงก์แชตตรง ไม่เปิดกล่อง QR", async ({ page, isMobile }) => {
  test.skip(!isMobile, "เฉพาะมือถือ");
  await page.context().route("https://line.me/**", (r) => r.fulfill({ body: "line" }));
  await page.goto("/programs/pos");
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first().click();
  expect((await popup).url()).toBe(lineUrl("สมัคร TKB POS"));
  await expect(page.getByRole("dialog")).toBeHidden();
});
