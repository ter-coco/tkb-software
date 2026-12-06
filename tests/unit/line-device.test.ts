import { describe, expect, it } from "vitest";
import { isMobileDevice } from "@/lib/device";

describe("isMobileDevice", () => {
  it("phones and tablets open the LINE chat link directly", () => {
    for (const ua of [
      "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      "Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
      "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Safari/537.36 Line/14.0.0",
    ]) expect(isMobileDevice(ua, 5)).toBe(true);
    // iPadOS 13+ บอกตัวเองว่าเป็น Mac แต่มีจอสัมผัส
    expect(isMobileDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15", 5)).toBe(true);
  });
  it("computers get the QR dialog", () => {
    expect(isMobileDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36", 0)).toBe(false);
    expect(isMobileDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36", 10)).toBe(false); // โน้ตบุ๊กจอสัมผัส
    expect(isMobileDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15", 0)).toBe(false);
  });
});
