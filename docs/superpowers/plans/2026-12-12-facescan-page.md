# หน้าโปรแกรม FaceScan ใหม่ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** หน้า `/programs/facescan` แสดงความสามารถเป็น 4 กลุ่มพร้อมไอคอน มีป้ายจุดเด่นใต้แบนเนอร์ เหตุผลที่เลือกใช้ และภาพระบบจริง โดยหน้าโปรแกรมอื่นไม่เปลี่ยน

**Architecture:** เพิ่มช่องข้อมูลไม่บังคับ `highlights`, `featureGroups`, `reasons` ใน `Product` (`src/config/products.ts`) แม่แบบ `src/app/programs/[slug]/page.tsx` แสดงส่วนใหม่เฉพาะเมื่อมีข้อมูล ส่วนรายการกลุ่มอยู่ในคอมโพเนนต์ใหม่ `FeatureGroups.tsx` ที่ใช้ไอคอน/สีชุดเดียวกับ `FeatureList`

**Tech Stack:** Next.js (app router) + Tailwind + lucide-react · vitest (unit) · Playwright (e2e, `npx playwright test`)

**Spec:** `docs/superpowers/specs/2026-12-12-facescan-page-design.md`

## Global Constraints

- หน้า POS / Hotel / Engineering ต้องแสดงเหมือนเดิม (ไม่มีส่วนใหม่โผล่)
- ห้ามอ้างความสามารถที่ระบบยังไม่มี; กลุ่มที่เป็นโมดูลเสริมต้องมีป้าย "โมดูลเสริม"
- ไม่แก้ราคา ปุ่ม/ฟอร์มสมัคร หรือหน้าแรก
- ภาษาไทยในข้อความทั้งหมด; ชื่อโปรแกรมใช้ `product.shortName`

## Review Focus

- จอมือถือ 360 px: กลุ่ม 4 กลุ่มและป้าย highlights ต้องไม่ล้นแนวนอน (มีเทสต์ "ไม่มีแนวนอนล้นจอ" อยู่แล้วใน product.spec.ts — ต้องยังผ่าน)
- `features` ของ FaceScan ยังถูกใช้ที่อื่น (หน้าแรก/การ์ด?) — ถ้าเลิกแสดงแบบรายการ ต้องไม่ทำให้ส่วนอื่นพัง: เก็บ `features` ไว้ แต่หน้าโปรแกรมใช้ `featureGroups` แทนเมื่อมี
- ภาพหน้าจอต้องไม่เห็นอีเมลผู้ใช้หรือข้อมูลส่วนตัวจริง (ตรวจด้วยตาก่อน commit — Task 3)
- ลิงก์ `#features` (ถ้ามีที่อ้างถึง) ยังต้องพาไปส่วนความสามารถ: ส่วนกลุ่มใช้ `id="features"` เหมือนเดิม
- Hotel/Engineering ไม่มีข้อมูลใหม่ → ไม่มี `#reasons`, `#highlights` (เทสต์ใน Task 2)

---

### Task 1: ข้อมูลและชนิดข้อมูล

**Files:**
- Modify: `src/config/products.ts`
- Test: `tests/unit/products.test.ts`

**Interfaces:**
- Produces:
  - `FeatureIcon` เพิ่ม: `"scan-face" | "map-pin" | "clock" | "wallet" | "calendar-days" | "folder-open" | "sparkles" | "shield-check" | "languages" | "file-spreadsheet" | "smartphone" | "lock"`
  - `type FeatureGroup = { title: string; icon: FeatureIcon; tone: FeatureTone; addon?: boolean; items: { title: string; detail: string }[] }`
  - `Product.highlights?: string[]` · `Product.featureGroups?: FeatureGroup[]` · `Product.reasons?: { title: string; detail: string; icon: FeatureIcon }[]`

- [ ] **Step 1: เขียนเทสต์ที่ต้องล้ม** ใน `tests/unit/products.test.ts`

```ts
test("FaceScan: 4 กลุ่ม โมดูลเสริม 3 กลุ่ม เหตุผล 3 ข้อ ป้ายจุดเด่น 4 ป้าย", () => {
  const p = getProduct("facescan")!;
  expect(p.featureGroups!.map((g) => g.title)).toEqual(["ลงเวลา", "เงินเดือน & OT", "วันลาและผลงาน", "เอกสารพนักงานและแรงงานต่างด้าว"]);
  expect(p.featureGroups!.map((g) => !!g.addon)).toEqual([false, true, true, true]);
  expect(p.featureGroups!.every((g) => g.items.length >= 2)).toBe(true);
  expect(p.reasons).toHaveLength(3);
  expect(p.highlights).toEqual(["ทดลองฟรี 15 วัน", "ไม่ต้องติดตั้ง ไม่ต้องซื้อเครื่องสแกน", "รายงานไทย-พม่า", "ซ่อนค่าจ้างจากคนที่ไม่มีสิทธิ์"]);
  const pay = p.featureGroups![1].items.map((i) => i.title + i.detail).join(" ");
  for (const w of ["เงินเพิ่ม", "เงินหัก", "ประกันสังคม", "กองทุน", "สุทธิ"]) expect(pay).toContain(w);
});
test("โปรแกรมอื่นไม่มีข้อมูลส่วนใหม่", () => {
  for (const s of ["pos", "hotel", "engineering"]) {
    const p = getProduct(s)!;
    expect([p.highlights, p.featureGroups, p.reasons]).toEqual([undefined, undefined, undefined]);
  }
});
```

- [ ] **Step 2:** `npx vitest run tests/unit/products.test.ts` → FAIL (featureGroups undefined)
- [ ] **Step 3:** เพิ่มชนิดข้อมูลตาม Interfaces และใส่ข้อมูล FaceScan ตามสเปกส่วน "หน้าตา" ข้อ 1, 2, 4 (สีกลุ่ม: ลงเวลา teal · เงินเดือน indigo · วันลา violet · เอกสาร amber; เหตุผล: smartphone / lock / shield-check) เก็บ `features` เดิมไว้
- [ ] **Step 4:** `npx vitest run` → ผ่านทั้งหมด และ `npx tsc --noEmit` สะอาด (FeatureList `ICONS` ต้องมีครบทุก FeatureIcon — เพิ่ม mapping lucide: ScanFace, MapPin, Clock, Wallet, CalendarDays, FolderOpen, Sparkles, ShieldCheck, Languages, FileSpreadsheet, Smartphone, Lock)
- [ ] **Step 5:** commit `feat(facescan): grouped features, highlights and reasons data`

### Task 2: แสดงผลบนหน้าโปรแกรม

**Files:**
- Create: `src/components/FeatureGroups.tsx`
- Modify: `src/components/FeatureList.tsx` (export `ICONS`, `TONES`), `src/app/programs/[slug]/page.tsx`
- Test: `tests/e2e/product.spec.ts`

**Interfaces:**
- Consumes: `FeatureGroup`, `Product.highlights`, `Product.reasons` จาก Task 1
- Produces: `export function FeatureGroups({ groups }: { groups: FeatureGroup[] })`

- [ ] **Step 1: แก้เทสต์ e2e** — ในเทสต์ "หน้า FaceScan: ระบบคลาวด์ …" แทน `toHaveCount(13)` ด้วย:

```ts
await expect(page.locator("#features [data-feature-group]")).toHaveCount(4);
await expect(page.locator("#features [data-addon]")).toHaveCount(3);
await expect(page.locator("#features [data-addon]").first()).toContainText("โมดูลเสริม");
await expect(page.locator("#highlights li")).toHaveCount(4);
await expect(page.locator("#reasons li")).toHaveCount(3);
```

  และเพิ่มเทสต์ใหม่:

```ts
test("หน้า Hotel/Engineering ไม่มีส่วนจุดเด่นและเหตุผล", async ({ page }) => {
  for (const slug of ["hotel", "engineering"]) {
    await page.goto(`/programs/${slug}`);
    await expect(page.locator("#highlights, #reasons, [data-feature-group]")).toHaveCount(0);
  }
});
```

- [ ] **Step 2:** `npx playwright test tests/e2e/product.spec.ts` → FAIL ที่ FaceScan
- [ ] **Step 3:** สร้าง `FeatureGroups` — การ์ดต่อกลุ่ม (`data-feature-group`) หัวการ์ดมีไอคอนสีกลุ่ม ชื่อกลุ่ม และป้าย "โมดูลเสริม" (`data-addon`) เมื่อ `addon`; รายการข้อย่อยเป็น `<ul>` ชื่อตัวหนา + รายละเอียด; กริด `lg:grid-cols-2`
  ใน `page.tsx`: ป้าย `highlights` เป็น `<ul id="highlights">` ใต้ข้อความ tagline (ป้ายเม็ดยาสีขาวขอบ slate ห่อบรรทัดได้); ส่วน features ใช้ `FeatureGroups` เมื่อมี `featureGroups` ไม่งั้น `FeatureList` เดิม และหัวข้อเป็น "ใช้กับงานไหนได้บ้าง" เมื่อเป็นกลุ่ม; ส่วน `<section id="reasons">` หัวข้อ "ทำไมบริษัทเลือก {shortName}" การ์ด 3 ใบ `sm:grid-cols-3` วางหลังส่วนภาพหน้าจอ ก่อนราคา
- [ ] **Step 4:** `npx playwright test tests/e2e/product.spec.ts tests/e2e/home.spec.ts` → ผ่านทั้งหมด (รวม "ไม่มีแนวนอนล้นจอ" มือถือ) · `npx tsc --noEmit` สะอาด
- [ ] **Step 5:** commit `feat(facescan): grouped capabilities, highlights and reasons on program page`

### Task 3: ภาพหน้าจอระบบจริง

**Files:**
- Create: `public/screenshots/facescan/{kiosk,payroll,leave,docs}.png`, แทน `public/screenshots/facescan/hero.png`
- Modify: `src/config/products.ts` (`screenshots` ของ FaceScan, `heroImage.alt`)
- Test: `tests/e2e/product.spec.ts`

**ต้องการจากผู้ใช้:** เข้าสู่ระบบ facescan.tkbcon.com ด้วยบัญชีเจ้าของ/ผู้ดูแลที่เห็นค่าแรง ในหน้าต่าง browser ของแอป

- [ ] **Step 1: เทสต์** เพิ่มในเทสต์ FaceScan: `await expect(page.locator("#screenshots figure")).toHaveCount(4);` → รันแล้ว FAIL
- [ ] **Step 2:** ถ่ายด้วยสคริปต์ Playwright แบบ headed ใน scratchpad (ไม่ commit): เปิด Chromium ที่ `https://facescan.tkbcon.com/login` viewport 1366×800 รอจนผู้ใช้ล็อกอินเอง (URL ออกจาก `/login`) แล้ว `locator("main").screenshot()` ของ `/hr/payroll` (เลือก ธ.ค. 2569 กดค้นหา เห็นเงินเพิ่ม/หัก/ประกันสังคม/สุทธิ + การ์ดสรุปยอดนำส่ง), `/modules/leave`, `/modules/docs`; `page.screenshot()` เต็มจอของหน้าสแกน (ลิงก์ `/kiosk?k=…` จากหน้า "บริษัท ผู้ใช้ และลิขสิทธิ์") และ `/login` (hero — ออกจากระบบก่อนถ่าย หรือใช้ context ใหม่)
- [ ] **Step 3:** ตรวจภาพด้วยตา: ไม่มีอีเมล ไม่มีชื่อคนจริง จากนั้นใส่ `screenshots` 4 ภาพ (alt: "หน้าสแกนใบหน้าบนแท็บเล็ต", "สรุปเงินเดือน เงินเพิ่ม-เงินหัก ประกันสังคม และยอดสุทธิ", "ใบลาและสิทธิ์ลารายคน", "แฟ้มเอกสารพนักงานและวันหมดอายุ")
- [ ] **Step 4:** `npx playwright test tests/e2e/product.spec.ts` → ผ่าน
- [ ] **Step 5:** commit `feat(facescan): real screenshots on program page`

ถ้าถ่ายภาพไม่ได้: ข้าม Task 3 ทั้งหมด (สเปกยอมให้) แล้วแจ้งผู้ใช้
