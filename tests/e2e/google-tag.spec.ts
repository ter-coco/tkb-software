import { test, expect, type Page } from "@playwright/test";

// เริ่มจากยังไม่เคยตอบแบนเนอร์ (config ตั้งค่าเริ่มต้นเป็น "ปฏิเสธ" ให้เทสต์อื่น)
test.use({ storageState: { cookies: [], origins: [] } });

const TAG_ID = "GTM-TEST0000"; // ตรงกับ TEST_GOOGLE_TAG_ID ใน playwright.config.ts
const leadOk = { ok: true, mode: "download", downloadUrl: "https://example.test/TKB-Retail-Setup-1.0.0.exe", fileName: "TKB-Retail-Setup-1.0.0.exe", sizeMb: 90 };

/** ดักทุก request ไป Google tag: ตอบสคริปต์ว่าง (ไม่ยิงไป Google จริง) · คืนรายการ URL */
async function watchGoogle(page: Page) {
  const urls: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com|doubleclick\.net|googleadservices\.com/, (r) => {
    urls.push(r.request().url());
    return r.fulfill({ contentType: "text/javascript", body: "" });
  });
  // Meta ก็ดักไว้ด้วย ไม่ให้ยิงออกจริง
  await page.route(/facebook\.(net|com)/, (r) => r.fulfill({ contentType: "text/javascript", body: "" }));
  return urls;
}

/** คำสั่ง gtag ใน dataLayer (แต่ละตัวเป็น arguments) แปลงเป็น array */
const gtagCalls = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map((a) =>
      Array.from(a).map((v) => (v instanceof Date ? "<date>" : v)),
    ),
  );
const events = async (page: Page, name: string) => (await gtagCalls(page)).filter((c) => c[0] === "event" && c[1] === name);

const banner = (page: Page) => page.getByRole("region", { name: "การใช้คุกกี้" });

test("แบนเนอร์บอกว่าใช้คุกกี้ของ Google ด้วย", async ({ page }) => {
  await watchGoogle(page);
  await page.goto("/");
  await expect(banner(page)).toContainText("Meta (Facebook) และ Google");
});

test("ปฏิเสธ: ไม่โหลด Google tag และไม่มี request ไป Google", async ({ page }) => {
  const g = await watchGoogle(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ปฏิเสธ" }).click();
  await page.goto("/programs/pos");
  await page.waitForTimeout(300);
  expect(g).toEqual([]);
  expect(await page.evaluate(() => "gtag" in window)).toBe(false);
});

test("ยอมรับ: โหลด gtag.js ด้วย tag id + ส่ง generate_lead เมื่อส่งฟอร์มดาวน์โหลด", async ({ page }) => {
  const g = await watchGoogle(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await expect.poll(() => g.some((u) => u.includes(`gtag/js?id=${TAG_ID}`))).toBe(true);
  const calls = await gtagCalls(page);
  expect(calls).toContainEqual(["js", "<date>"]);
  expect(calls).toContainEqual([
    "consent",
    "default",
    { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" },
  ]);

  await page.route("/api/leads", (r) => r.fulfill({ json: leadOk }));
  await page.goto("/programs/pos#download");
  await page.getByLabel("ชื่อ").fill("สมชาย");
  await page.getByLabel("เบอร์มือถือ").fill("085-977-4474");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /ดาวน์โหลดฟรี ทดลองใช้/ }).click();
  await expect.poll(() => events(page, "generate_lead")).toEqual([["event", "generate_lead", { program: "TKB POS" }]]);
  await expect.poll(() => events(page, "conversion")).toEqual([
    ["event", "conversion", { send_to: "AW-18633615192/La2SCLnIl8wdENjOmbVF", value: 1, currency: "THB" }],
  ]);
});

test("ถอนความยินยอม: ลบคุกกี้ _gcl_ และโหลดหน้าใหม่โดยไม่มี gtag", async ({ page }) => {
  await watchGoogle(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await expect.poll(() => page.evaluate(() => "gtag" in window)).toBe(true);
  await page.evaluate(() => {
    document.cookie = "_gcl_au=1.1.123; path=/";
  });
  await page.getByRole("button", { name: "ตั้งค่าคุกกี้" }).click();
  await Promise.all([page.waitForEvent("load"), banner(page).getByRole("button", { name: "ปฏิเสธ" }).click()]);
  expect((await page.context().cookies()).map((c) => c.name)).not.toContain("_gcl_au");
  expect(await page.evaluate(() => "gtag" in window)).toBe(false);
});

test("ยอมรับ: กดสมัครทาง LINE นับ Conversion ใน Google Ads", async ({ page }) => {
  await watchGoogle(page);
  await page.goto("/");
  await banner(page).getByRole("button", { name: "ยอมรับ" }).click();
  await page.goto("/programs/pos");
  // ไม่ให้ไปหน้า LINE จริงบนมือถือ
  await page.route(/line\.me/, (r) => r.fulfill({ status: 204, body: "" }));
  await page.getByRole("link", { name: /สมัครทดลองใช้ทาง LINE/ }).first().click();
  await expect.poll(() => events(page, "line_signup_click")).toHaveLength(1);
  expect(await events(page, "conversion")).toEqual([
    ["event", "conversion", { send_to: "AW-18633615192/cAv1CLbIl8wdENjOmbVF", value: 1, currency: "THB" }],
  ]);
});
