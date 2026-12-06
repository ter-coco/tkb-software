import "server-only";

export type Installer = { url: string; fileName: string; sizeMb: number };

// ตัวติดตั้งบน GitHub Releases (ter-coco/tkb-software) · รุ่นใหม่: สร้าง Release ใหม่แล้วแก้ค่าที่นี่
// sha256 ของ 1.0.0 (build ใหม่ 6 ธ.ค. 2569 + คู่มือ PDF): 30bc8f313af906f8e8790eb06cd4a92851041794de618d08658f5cd5098f9766
const installers: Record<string, Installer | null> = {
  pos: {
    url: "https://github.com/ter-coco/tkb-software/releases/download/tkb-retail-v1.0.0/TKB-Retail-Setup-1.0.0.exe",
    fileName: "TKB-Retail-Setup-1.0.0.exe",
    sizeMb: 103,
  },
};

export function getInstaller(slug: string): Installer | null {
  return installers[slug] ?? null;
}
