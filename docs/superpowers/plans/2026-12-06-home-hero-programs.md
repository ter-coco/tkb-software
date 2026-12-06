# หน้าแรกนำเสนอทุกโปรแกรม + TKB Engineering — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ส่วนบนหน้าแรกแบบ B (แบรนด์ซ้าย + ภาพโปรแกรมสลับขวา + การ์ดทุกโปรแกรมใต้ลงมา) ที่สร้างจาก `products.ts` และเพิ่มโปรแกรม TKB Engineering (การ์ด + `/programs/engineering`)

**Architecture:** เพิ่มฟิลด์แสดงผลต่อโปรแกรมใน `Product` (ป้าย, สีประจำโปรแกรม, `lineOnly`, `appUrl`, ตารางแพ็กเกจ) · คอมโพเนนต์ client `HeroCarousel` (ไม่มีไลบรารีเพิ่ม) อ่านรายการโปรแกรมที่ `available` · `ProductCard` ใช้ป้ายจาก config · หน้า `[slug]` ซ่อนฟอร์มเมื่อ `lineOnly` และแสดงตารางแพ็กเกจเมื่อมี

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind 4, `next/image`, Vitest, Playwright

**Spec:** `docs/superpowers/specs/2026-12-06-home-hero-programs-design.md`

## Global Constraints

- ทำงานใน git worktree ใหม่ `feat/home-hero-programs` จาก `origin/main` (checkout หลักมี session อื่นใช้อยู่และตามหลัง main) · junction `node_modules` (`cmd /c mklink /J`)
- ป้าย: POS/FaceScan/Hotel = `ทดลองใช้ฟรีทุกฟีเจอร์ 15 วัน` · Engineering = `ทดลองใช้ฟรีทุกฟีเจอร์ 7 วัน` + บรรทัดรอง `AI อ่านแบบ 5 ภาพ`
- หัวข้อ hero: `ซอฟต์แวร์สำหรับ` / `เจ้าของกิจการและวิศวกร` · บรรทัดรอง `ทดลองใช้ฟรีทุกฟีเจอร์ สมัครง่ายผ่าน LINE` · ปุ่มหลัก `สมัครทาง LINE` → `site.lineChatUrl("สมัคร")` · ลิงก์รอง `ดูโปรแกรมทั้งหมด` → `#programs`
- Engineering: slug `engineering`, code `tkb-engineering`, fullName `ชุดเครื่องมือวิศวกรรมโยธา`, `delivery: "cloud"`, `lineSignupText: "สมัคร TKB Engineering"`, `appUrl: "https://engineering.tkbcon.com"`, `lineOnly: true`, trialDays 7
- สไลด์: เลื่อนเองทุก 5000 ms · หยุดเมื่อ hover/focus · ไม่เลื่อนเองเมื่อ `prefers-reduced-motion: reduce` · มีปุ่มจุด (aria-label `ไปที่สไลด์ <ชื่อสั้น>`) + ก่อนหน้า/ถัดไป · ไม่มี aria-live ระหว่างเลื่อนเอง
- ไม่แสดงราคาบนเว็บ · ไม่เพิ่ม dependency · ภาษาไทย · ใช้ได้ที่ 360 px · ภาพ OG คงเดิม
- ข้อความ `สมัคร TKB …` ต้องตรงกับบอท tkb-console

## Review Focus

1. มีโปรแกรมเดียวที่ available → สไลด์ไม่เลื่อน ไม่มีปุ่มจุด/ลูกศร — Task 3 test `single slide has no controls`
2. ผู้ใช้ตั้งค่าลดการเคลื่อนไหว → สไลด์ไม่เลื่อนเอง แต่กดปุ่มเปลี่ยนได้ — Task 3 test `reduced motion: no autoplay, dots still work`
3. มือถือ 360 px → ไม่มีแนวนอนล้นจอ ทั้งหน้าแรกและหน้า Engineering — Task 3/4 overflow tests (viewport 360)
4. หน้า Engineering ต้องไม่มีฟอร์ม (ส่งฟอร์มแล้ว API คืน signup/notify ที่ไม่มีความหมายสำหรับ Engineering) — Task 4 test `engineering page has no lead form`
5. POST `/api/leads` ด้วย product `engineering` → 400 (ไม่บันทึกรายชื่อผ่านเว็บ เพราะสมัครทาง LINE เท่านั้น) — Task 1 unit test

---

### Task 1: Config โปรแกรม + TKB Engineering

**Files:**
- Modify: `src/config/products.ts`, `src/lib/lead.ts` (ถ้าต้องปฏิเสธ lineOnly)
- Test: `tests/unit/products.test.ts`, `tests/unit/lead.test.ts`

**Interfaces:**
- Produces (เพิ่มใน `Product`): `badge: string` · `badgeNote?: string` · `accent: string` (สี hex พื้นสไลด์/ไอคอน) · `lineOnly?: boolean` · `appUrl?: string` · `packages?: { name: string; ai: string; highlight: string }[]` · `heroImage?: { src: string; alt: string; width: number; height: number }`

- [ ] **Step 1: เทสต์ที่ล้ม**
```ts
test("ลำดับและสถานะ", () => expect(products.map(p => [p.slug, p.status])).toEqual([["pos","available"],["facescan","available"],["hotel","available"],["engineering","available"]]));
test("ป้าย", () => {
  for (const s of ["pos","facescan","hotel"]) expect(getProduct(s)!.badge).toBe("ทดลองใช้ฟรีทุกฟีเจอร์ 15 วัน");
  expect(getProduct("engineering")).toMatchObject({ badge: "ทดลองใช้ฟรีทุกฟีเจอร์ 7 วัน", badgeNote: "AI อ่านแบบ 5 ภาพ", lineOnly: true, code: "tkb-engineering", lineSignupText: "สมัคร TKB Engineering", appUrl: "https://engineering.tkbcon.com" });
});
test("ทุกโปรแกรม available มี accent และ lineSignupText", () => { for (const p of availableProducts()) { expect(p.accent).toMatch(/^#[0-9a-f]{6}$/i); expect(p.lineSignupText).toMatch(/^สมัคร TKB /); } });
// lead.test.ts
test("โปรแกรม lineOnly ส่งฟอร์มไม่ได้", () => expect(validateLead({ ...ok, product: "engineering" })).toMatchObject({ ok: false, errors: { product: "ไม่พบโปรแกรมนี้" } }));
```
- [ ] **Step 2:** `npx vitest run tests/unit` → FAIL
- [ ] **Step 3:** เพิ่มฟิลด์ + รายการ Engineering (features ≥ 10 ข้อตามสเปก §4.3, requirements, startSteps 3 ข้อ: สมัครในแชต LINE รับรหัส → เข้า engineering.tkbcon.com → ครบ 7 วันใช้แพ็กเกจฟรีต่อหรืออัปเกรด · packages 5 แถว: ฟรี/BASIC/PRO/MAX/Ultra, AI `0/10/30/50/100 หน้า/เดือน`, highlight สั้น) · `validateLead` ปฏิเสธ product ที่ `lineOnly`
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** commit `feat: product badges/accent and TKB Engineering in config`

### Task 2: ภาพหน้าจอ Hotel / FaceScan / Engineering

**Files:**
- Create: `scripts/capture-screenshots.mjs`, `public/screenshots/{hotel,facescan,engineering}/hero.png`
- Modify: `src/config/products.ts` (`heroImage` ทุกตัว; POS ใช้ภาพเดิม)

- [ ] **Step 1:** สคริปต์ Playwright (chromium ที่ติดตั้งแล้ว) viewport 1366×800 ถ่าย `https://hotel.tkbcon.com/`, `https://facescan.tkbcon.com/login`, `https://engineering.tkbcon.com/` → PNG
- [ ] **Step 2:** `node scripts/capture-screenshots.mjs` แล้ว Read ภาพทั้ง 3 ตรวจด้วยตา: ไม่มีชื่อคน/ข้อมูลจริง · ถ้าภาพไม่ดีให้ไม่ใส่ `heroImage` (สไลด์แสดงแผงสี + ไอคอนแทน ตามสเปก §7)
- [ ] **Step 3:** ใส่ `heroImage` (alt `หน้าจอ <ชื่อสั้น>: <สิ่งที่เห็น>`) · commit `feat: hero screenshots for hotel, facescan, engineering`

### Task 3: Hero แบบ B + การ์ดทุกโปรแกรม

**Files:**
- Create: `src/components/HeroCarousel.tsx` (client), `src/components/ProgramIcon.tsx` (ไอคอนตาม slug, fallback)
- Modify: `src/app/page.tsx`, `src/components/ProductCard.tsx`
- Test: `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: Task 1 fields
- Produces: `<HeroCarousel slides: { slug: string; shortName: string; tagline: string; accent: string; image?: {src;alt;width;height} }[] />`

- [ ] **Step 1: เทสต์ที่ล้ม** (`home.spec.ts`)
  - `hero`: h1 มี `เจ้าของกิจการและวิศวกร` · ลิงก์ `สมัครทาง LINE` href = `lineChatUrl("สมัคร")` · มี 4 สไลด์ (`[data-testid=hero-slide]`) · ปุ่ม `ไปที่สไลด์ TKB Hotel` กดแล้วสไลด์ Hotel `aria-hidden="false"`
  - `autoplay`: รอ 5.5 วิ สไลด์ที่แสดงเปลี่ยนจาก POS เป็น FaceScan
  - `reduced motion: no autoplay, dots still work` (`page.emulateMedia({ reducedMotion: "reduce" })`)
  - `cards`: `product-card` 4 ใบ · การ์ด Engineering มี `ทดลองใช้ฟรีทุกฟีเจอร์ 7 วัน` และ `AI อ่านแบบ 5 ภาพ` · การ์ดอื่นมี `ทดลองใช้ฟรีทุกฟีเจอร์ 15 วัน` · ทุกการ์ดมีลิงก์ `ดูรายละเอียด` และปุ่ม LINE `สมัคร`
  - overflow ที่ viewport 360×740
  - `single slide has no controls` (render หน้า test ไม่ได้ → ทดสอบด้วย unit ของฟังก์ชัน `nextIndex(i, n)` และให้คอมโพเนนต์ไม่ render ปุ่มเมื่อ n ≤ 1; unit `tests/unit/carousel.test.ts`: `nextIndex(3,4) === 0`, `prevIndex(0,4) === 3`)
- [ ] **Step 2:** `npx playwright test tests/e2e/home.spec.ts` → FAIL
- [ ] **Step 3:** สร้าง `HeroCarousel` (เฟด, `setInterval` 5000 ที่หยุดเมื่อ hover/focus/reduced-motion, export `nextIndex`/`prevIndex` จาก `src/lib/carousel.ts`) · หน้าแรก: แบรนด์ซ้าย + สไลด์ขวา + ส่วน `#programs` เป็นตาราง `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` · `ProductCard` ใช้ `badge`/`badgeNote`/`accent`/`ProgramIcon` + ปุ่ม LINE `สมัคร` (`site.lineChatUrl(p.lineSignupText)`)
- [ ] **Step 4:** `npm test && npx playwright test` → PASS
- [ ] **Step 5:** commit `feat: home hero B with program carousel and program grid`

### Task 4: หน้า `/programs/engineering`

**Files:**
- Modify: `src/app/programs/[slug]/page.tsx`
- Create: `src/components/PackageTable.tsx`
- Test: `tests/e2e/product.spec.ts`

- [ ] **Step 1: เทสต์ที่ล้ม**
  - `engineering page`: 200 · h1 `ชุดเครื่องมือวิศวกรรมโยธา` · ลิงก์ `สมัครทดลองใช้ทาง LINE` href = `lineChatUrl("สมัคร TKB Engineering")` · ลิงก์ `เปิด engineering.tkbcon.com` · ตาราง `#packages` 5 แถว มี `ฟรี`, `Ultra`, `100 หน้า/เดือน` · ข้อความ `ครบ 7 วันแล้วใช้แพ็กเกจฟรีต่อได้ไม่จำกัดเวลา` · ลิงก์ `ดูแพ็กเกจและราคาในแอป`
  - `engineering page has no lead form`: `#download form` count 0 · ไม่มีลิงก์ `ไม่ใช้ LINE? กรอกฟอร์ม`
  - overflow 360
- [ ] **Step 2:** run → FAIL
- [ ] **Step 3:** `[slug]/page.tsx`: เมื่อ `lineOnly` ซ่อนฟอร์ม/ลิงก์ฟอร์ม/ShareToDesktop, แสดงปุ่ม `เปิด <appUrl host>` · `PackageTable` (`#packages`) เมื่อมี `packages` · แถบท้ายหน้าใช้ข้อความครบ 7 วันสำหรับ Engineering
- [ ] **Step 4:** run all → PASS
- [ ] **Step 5:** commit `feat: TKB Engineering detail page (LINE-only, package summary)`

### Task 5: ตรวจรวมและปล่อย

- [ ] `npm test && npx tsc --noEmit && npm run lint && npx playwright test` → ผ่านทั้งหมด
- [ ] เปิด dev ตรวจด้วยตาที่ desktop และ 360 px (หน้าแรก, `/programs/engineering`)
- [ ] ถาม KAWIN ก่อน push → fast-forward `origin/main` แล้วรอ Vercel ขึ้น ตรวจ live
