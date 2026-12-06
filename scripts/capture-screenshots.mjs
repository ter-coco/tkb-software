// ถ่ายภาพหน้าจอจากหน้าสาธารณะของแต่ละระบบ สำหรับสไลด์หน้าแรก
// ใช้: node scripts/capture-screenshots.mjs  (ต้องติดตั้ง Playwright chromium แล้ว: npx playwright install chromium)
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const targets = [
  { slug: "hotel", url: "https://hotel.tkbcon.com/" },
  { slug: "facescan", url: "https://facescan.tkbcon.com/login" },
  { slug: "engineering", url: "https://engineering.tkbcon.com/" },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1366, height: 800 }, locale: "th-TH" });
for (const t of targets) {
  mkdirSync(`public/screenshots/${t.slug}`, { recursive: true });
  await page.goto(t.url, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `public/screenshots/${t.slug}/hero.png` });
  console.log(`saved ${t.slug}`);
}
await browser.close();
