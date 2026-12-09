import { test, expect, type Page } from "@playwright/test";

// เทสต์นี้เริ่มจากยังไม่เคยตอบแบนเนอร์ (config ตั้งค่าเริ่มต้นเป็น "ปฏิเสธ" ให้เทสต์อื่น)
test.use({ storageState: { cookies: [], origins: [] } });

const PIXEL_ID = "1234567890"; // ตรงกับ TEST_PIXEL_ID ใน playwright.config.ts
const leadOk = { ok: true, mode: "download", downloadUrl: "https://example.test/TKB-Retail-Setup-1.0.0.exe", fileName: "TKB-Retail-Setup-1.0.0.exe", sizeMb: 90 };

// fbevents.js ปลอม: เก็บทุกคำสั่ง fbq ไว้ใน window.__fbCalls (ไม่ยิงไป Meta จริง)
const FAKE_FBEVENTS = `(function(){var f=window.fbq;window.__fbCalls=window.__fbCalls||[];
f.callMethod=function(){window.__fbCalls.push(Array.prototype.slice.call(arguments));};
f.queue.forEach(function(a){f.callMethod.apply(null,a);});f.queue=[];})();`;

/** ดักทุก request ไป facebook: fbevents.js ได้ตัวปลอม ที่เหลือตอบว่างๆ · คืนรายการ URL ที่ถูกเรียก */
async function watchFacebook(page: Page) {
  const urls: string[] = [];
  await page.route(/facebook\.(net|com)/, (r) => {
    urls.push(r.request().url());
    return r.request().url().includes("fbevents.js")
      ? r.fulfill({ contentType: "text/javascript", body: FAKE_FBEVENTS })
      : r.fulfill({ status: 204, body: "" });
  });
  return urls;
}

const fbCalls = (page: Page) => page.evaluate(() => (window as unknown as { __fbCalls?: unknown[][] }).__fbCalls ?? []);
const tracked = async (page: Page, name: string) =>
  (await fbCalls(page)).filter((c) => c[0] === "track" && c[1] === name);

async function submitLead(page: Page) {
  let sent: Record<string, unknown> | undefined;
  await page.route("/api/leads", async (r) => {
    sent = r.request().postDataJSON();
    await r.fulfill({ json: leadOk });
  });
  await page.goto("/programs/pos#download");
  await page.getByLabel("ชื่อ").fill("สมชาย");
  await page.getByLabel("เบอร์มือถือ").fill("085-977-4474");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /ดาวน์โหลดฟรี ทดลองใช้/ }).click();
  await expect(page.getByRole("link", { name: /ดาวน์โหลดไฟล์ติดตั้ง/ })).toBeVisible();
  return () => sent!;
}

const banner = (page: Page) => page.getByRole("region", { name: "การใช้คุกกี้" });

test("เข้าครั้งแรก: แสดงแบนเนอร์ ปุ่มยอมรับ/ปฏิเสธ และยังไม่โหลด Pixel", async ({ page }) => {
  const fb = await watchFacebook(page);
  await page.goto("/");
  await expect(banner(page)).toBeVisible();
  const deny = banner(page).getByRole("button", { name: "ปฏิเสธ" });
  const accept = banner(page).getByRole("button", { name: "ยอมรับ" });
  await expect(deny).toBeVisible();
  await expect(accept).toBeVisible();
  // ปุ่มเท่ากัน (ไม่ชี้นำ)
  const [d, a] = await Promise.all([deny.boundingBox(), accept.boundingBox()]);
  expect(Math.abs(d!.width - a!.width)).toBeLessThan(24);
  expect(Math.abs(d!.height - a!.height)).toBeLessThan(1);
  expect(await deny.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(
    await accept.evaluate((e) => getComputedStyle(e).backgroundColor),
  );
  await expect(banner(page).getByRole("link", { name: "อ่านเพิ่มเติม" })).toHaveAttribute("href", "/privacy#cookies");
  await page.waitForTimeout(300);
  expect(fb).toEqual([]);
});

test("ปฏิเสธ: ไม่มี request ไป facebook เลย และฟอร์มส่ง adConsent=false", async ({ page }) => {
  const fb = await watchFacebook(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ปฏิเสธ" }).click();
  await expect(banner(page)).toBeHidden();
  await page.reload();
  await expect(banner(page)).toBeHidden(); // จำคำตอบ
  await page.getByRole("link", { name: "นโยบายความเป็นส่วนตัว" }).last().click();
  await expect(page).toHaveURL(/\/privacy/);
  const sent = await submitLead(page);
  expect(sent()).toMatchObject({ adConsent: false });
  await page.waitForTimeout(300);
  expect(fb).toEqual([]);
  expect(await page.evaluate(() => "fbq" in window)).toBe(false);
  expect((await page.context().cookies()).map((c) => c.name)).not.toContain("_fbp");
});

test("ยอมรับ: PageView ทุกหน้า + ViewContent ที่หน้าโปรแกรม + Lead พร้อม eventID เดียวกับที่ส่งเซิร์ฟเวอร์", async ({ page }) => {
  const fb = await watchFacebook(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await expect(banner(page)).toBeHidden();
  await expect.poll(() => tracked(page, "PageView")).toHaveLength(1);
  expect(fb.some((u) => u.includes("fbevents.js"))).toBe(true);
  const calls = await fbCalls(page);
  expect(calls).toContainEqual(["init", PIXEL_ID]);
  expect(calls).toContainEqual(["set", "autoConfig", false, PIXEL_ID]);

  // เปลี่ยนหน้าแบบ App Router (ไม่โหลดหน้าใหม่) → PageView เพิ่ม
  await page.getByRole("link", { name: "นโยบายความเป็นส่วนตัว" }).last().click();
  await expect(page).toHaveURL(/\/privacy/);
  await expect.poll(() => tracked(page, "PageView")).toHaveLength(2);

  const sent = await submitLead(page);
  await expect.poll(() => tracked(page, "ViewContent")).toEqual([
    ["track", "ViewContent", { content_name: "TKB POS", content_ids: ["pos"], content_type: "product" }],
  ]);
  const body = sent();
  expect(body).toMatchObject({ adConsent: true });
  expect(body.eventId).toMatch(/^[0-9a-f-]{36}$/);
  await expect.poll(() => tracked(page, "Lead")).toEqual([
    ["track", "Lead", { content_name: "TKB POS", content_category: "tkb-retail" }, { eventID: body.eventId }],
  ]);
});

test("ยอมรับ: ลงชื่อรับแจ้ง (notify) ไม่นับเป็น Lead", async ({ page }) => {
  await watchFacebook(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await page.route("/api/leads", (r) => r.fulfill({ json: { ok: true, mode: "notify" } }));
  await page.goto("/programs/pos");
  await page.getByLabel("ชื่อ").fill("สมชาย");
  await page.getByLabel("เบอร์มือถือ").fill("085-977-4474");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /ดาวน์โหลดฟรี|ลงชื่อรับแจ้ง/ }).click();
  await expect(page.getByText(/ลงชื่อเรียบร้อย/)).toBeVisible();
  await expect.poll(() => tracked(page, "ViewContent")).toHaveLength(1);
  expect(await tracked(page, "Lead")).toEqual([]);
});

test("ยอมรับ: กดสมัครทาง LINE ส่ง Contact", async ({ page, isMobile }) => {
  test.skip(isMobile, "มือถือออกจากหน้าไปแอป LINE");
  await watchFacebook(page);
  await page.goto("/programs/pos");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await page.getByRole("link", { name: "สมัครทดลองใช้ทาง LINE" }).first().click();
  await expect.poll(() => tracked(page, "Contact")).toEqual([
    ["track", "Contact", { content_name: "TKB POS", content_category: "line_signup" }],
  ]);
});

test("ตั้งค่าคุกกี้ท้ายเว็บ: เปลี่ยนจากยอมรับเป็นปฏิเสธ → ลบคุกกี้ Meta และหยุด Pixel", async ({ page, context }) => {
  await watchFacebook(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await expect.poll(() => tracked(page, "PageView")).toHaveLength(1);
  // จำลองคุกกี้ที่ fbevents.js ตัวจริงจะตั้ง
  await page.evaluate(() => { document.cookie = "_fbp=fb.1.1.1; path=/"; });

  await page.getByRole("button", { name: "ตั้งค่าคุกกี้" }).click();
  await expect(banner(page)).toContainText("ตอนนี้: ยอมรับ");
  await Promise.all([page.waitForEvent("load"), banner(page).getByRole("button", { name: "ปฏิเสธ" }).click()]);
  await expect(banner(page)).toBeHidden();
  expect(await page.evaluate(() => "fbq" in window)).toBe(false);
  expect((await context.cookies()).map((c) => c.name)).not.toContain("_fbp");

  await page.getByRole("button", { name: "ตั้งค่าคุกกี้" }).click();
  await expect(banner(page)).toContainText("ตอนนี้: ปฏิเสธ");
});

test("หน้า privacy: ลิงก์ #cookies ไปข้อ 13", async ({ page }) => {
  await page.goto("/privacy#cookies");
  await expect(page.locator("#cookies")).toContainText("13. คุกกี้และการวัดผลโฆษณา");
});
