import { defineConfig, devices } from "@playwright/test";

// พอร์ต 3000 ในเครื่องนี้มีแอปอื่นใช้อยู่ จึงให้ e2e รันบนพอร์ตแยก (ตั้ง E2E_PORT ได้)
const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://localhost:${port}`;
/** Pixel ID ปลอมสำหรับเทสต์ (ไม่มีอยู่จริงที่ Meta) · เทสต์ทุกตัวไม่ยิงไป facebook จริง (ดู meta-pixel.spec.ts) */
export const TEST_PIXEL_ID = "1234567890";
/** Google tag ปลอมสำหรับเทสต์ · เทสต์ดัก request ไป googletagmanager ทั้งหมด (ดู google-tag.spec.ts) */
export const TEST_GOOGLE_TAG_ID = "GTM-TEST0000";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    // ตอบแบนเนอร์คุกกี้ว่า "ปฏิเสธ" ไว้ก่อน ไม่ให้แบนเนอร์บังปุ่มในเทสต์อื่น (meta-pixel.spec.ts ล้างค่านี้เอง)
    storageState: {
      cookies: [],
      origins: [
        {
          origin: baseURL,
          localStorage: [
            { name: "tkb-ad-consent", value: JSON.stringify({ choice: "denied", version: "2026-12-14", at: "2026-12-14T00:00:00Z" }) },
          ],
        },
      ],
    },
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: `npm run build && npm run start -- -p ${port}`,
    url: baseURL,
    // ไม่ใช้ server ที่รันค้างอยู่ เพื่อไม่ให้เผลอทดสอบกับแอปอื่นบนพอร์ตเดียวกัน
    reuseExistingServer: false,
    timeout: 180_000,
    env: { NEXT_PUBLIC_META_PIXEL_ID: TEST_PIXEL_ID, NEXT_PUBLIC_GOOGLE_TAG_ID: TEST_GOOGLE_TAG_ID },
  },
});
