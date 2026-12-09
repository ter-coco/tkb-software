# แผน: Meta Pixel + Conversions API (software.tkbcon.com)

สเปก: `docs/spec-meta-pixel-capi.md` · branch `feat/meta-pixel-capi` (worktree แยก จาก origin/main a6ae5dc)

## ไฟล์ใหม่
| ไฟล์ | หน้าที่ |
|---|---|
| `src/lib/ad-consent.ts` | อ่าน/เขียนคำตอบยินยอมใน localStorage (`tkb-ad-consent` = `{choice: "granted"\|"denied", version, at}`) + event `tkb:consent-change` ให้คอมโพเนนต์อื่นรู้ |
| `src/lib/meta-pixel.ts` | ตัวช่วยฝั่ง browser: `loadPixel(id)` (ใส่ fbevents.js ครั้งเดียว), `track(name, data, eventID?)` — ไม่ทำอะไรถ้ายังไม่ยินยอม |
| `src/components/ConsentBanner.tsx` | แบนเนอร์ล่างจอ ปุ่ม "ยอมรับ" / "ปฏิเสธ" ขนาด-สีเท่ากัน + ลิงก์ /privacy#cookies · ไม่บล็อกหน้า · ไม่แสดงถ้าตอบแล้ว หรือไม่ได้ตั้ง `NEXT_PUBLIC_META_PIXEL_ID` |
| `src/components/MetaPixel.tsx` | ใน layout: ยินยอมแล้ว → โหลด Pixel + `init` + PageView, แล้ว PageView ทุกครั้งที่ `usePathname()` เปลี่ยน (App Router) |
| `src/components/CookieSettingsLink.tsx` | ลิงก์ "ตั้งค่าคุกกี้" ใน footer → เปิดแบนเนอร์อีกครั้ง · ถ้าเปลี่ยนเป็นปฏิเสธ: `fbq('consent','revoke')` ลบคุกกี้ `_fbp`/`_fbc` แล้วโหลดหน้าใหม่ (ให้สคริปต์ Meta หลุดออกจากหน้า) |
| `src/components/TrackViewContent.tsx` | วางในหน้า /programs/[slug]: `ViewContent` `{content_name: ชื่อโปรแกรม, content_ids: [slug], content_type: "product"}` |
| `src/lib/meta-capi.ts` | ฝั่ง server: `buildCapiEvent(...)` (ฟังก์ชันบริสุทธิ์ ทดสอบง่าย), `hashPhone("0859774474")` → SHA-256 ของ `66859774474`, `sendCapiEvent(event, env, fetch)` — ไม่มี token/pixel id = return เงียบๆ |

## ไฟล์ที่แก้
- **`src/app/layout.tsx`** ใส่ `<MetaPixel/>` + `<ConsentBanner/>`
- **`src/components/LeadForm.tsx`** สร้าง `eventId = crypto.randomUUID()` ต่อการส่ง 1 ครั้ง · ส่ง `eventId` และ `adConsent` (true/false จาก localStorage) ไปกับ body · ถ้า `ok` และ mode เป็น `download`/`signup` → `track("Lead", {content_name, content_category}, {eventID})` (mode `notify` ไม่ยิง)
- **`src/lib/lead.ts`** รับ `eventId` (string ≤ 64 ตัว, ไม่บังคับ) และ `adConsent` (boolean, ไม่บังคับ) เพิ่มใน `LeadInput`
- **`src/lib/handle-lead.ts`** เพิ่ม dep `track?: (lead ctx) => void` เรียกหลัง insert สำเร็จ และเฉพาะ `gotTrial` (ข้าม honeypot / ซ้ำใน 10 นาที / notify / insert ล้มเหลว อยู่แล้วตามลำดับโค้ดเดิม)
- **`src/app/api/leads/route.ts`** ต่อ `track` เข้ากับ `sendCapiEvent` ผ่าน `after()` ของ `next/server` (Vercel ปิดฟังก์ชันทันทีหลังตอบ ถ้าใช้ promise ลอยๆ อาจไม่ได้ส่ง — `after()` รันหลังตอบผู้ใช้แล้ว ไม่บล็อก) · catch + `console.error`
  - IP: `x-forwarded-for` ตัวแรก (Vercel ใส่ให้; ผ่าน Cloudflare ก็ยังเป็น IP ผู้ใช้) · UA จาก header · `fbp`/`fbc` จากคุกกี้ `_fbp`/`_fbc` · `event_source_url` จาก header `referer` (ถ้าไม่มีใช้ `${siteUrl}/programs/{slug}`)
- **`src/app/programs/[slug]/page.tsx`** ใส่ `<TrackViewContent/>`
- **`src/components/SiteFooter.tsx`** ลิงก์ "ตั้งค่าคุกกี้"
- **`src/app/privacy/page.tsx`** (ดูหัวข้อด้านล่าง) · **`src/config/site.ts`** bump `consentVersion` → `2026-12-09`, `policyUpdated` → `9 ธันวาคม 2569`
- **`playwright.config.ts`** `webServer.env.NEXT_PUBLIC_META_PIXEL_ID = "1234567890"` (ค่าปลอม) · เทสต์ทุกตัว stub `connect.facebook.net` ไม่ยิงไป Meta จริง

## payload CAPI (ยินยอมแล้ว)
```json
POST https://graph.facebook.com/v{VER}/{NEXT_PUBLIC_META_PIXEL_ID}/events?access_token={META_CAPI_TOKEN}
{ "data": [{
  "event_name": "Lead", "event_time": <unix s>, "event_id": "<eventId จาก browser>",
  "action_source": "website", "event_source_url": "https://software.tkbcon.com/programs/pos",
  "user_data": { "client_ip_address": "...", "client_user_agent": "...", "fbp": "...", "fbc": "...", "ph": ["<sha256 66xxxxxxxxx>"] },
  "custom_data": { "content_name": "TKB POS", "content_category": "tkb-retail" }
}], "test_event_code": "<META_TEST_EVENT_CODE ถ้าตั้งไว้>" }
```
- เวอร์ชัน Graph API เป็นค่าคงที่ในโค้ด (เช็กเวอร์ชันล่าสุดตอนลงมือ)
- env ใหม่ (KAWIN ใส่เองใน Vercel): `NEXT_PUBLIC_META_PIXEL_ID=2397718324323448`, `META_CAPI_TOKEN`, (ชั่วคราว) `META_TEST_EVENT_CODE` สำหรับทดสอบใน Events Manager แล้วลบออก
- ไม่ใส่ชื่อ (fn/ln) — สเปกกำหนดแค่เบอร์

## นโยบายความเป็นส่วนตัว
- ข้อ "ข้อมูลที่กรอกผ่านเว็บไซต์": ตัด "โดยไม่ได้ใช้คุกกี้" → อธิบายว่าถ้ายินยอมคุกกี้โฆษณา เบอร์โทรแบบเข้ารหัส (hash) จะถูกส่งให้ Meta
- ข้อ 9 ผู้ให้บริการ: เพิ่ม "Meta (Facebook) — วัดผลโฆษณา เฉพาะเมื่อท่านยินยอม"
- ข้อ 10 ต่างประเทศ: Meta อยู่ในรายชื่อที่ส่งข้อมูลไปต่างประเทศ (ฐานความยินยอม)
- ข้อ 13 คุกกี้ (เขียนใหม่, `id="cookies"`): ใช้ Meta Pixel + Conversions API เพื่อวัดผลโฆษณาเมื่อท่านกดยอมรับเท่านั้น · ข้อมูลที่ส่ง: เหตุการณ์ (เปิดหน้า, ดูหน้าโปรแกรม, ส่งฟอร์มทดลองใช้), URL, IP, User-Agent, รหัสคุกกี้ Meta (`_fbp`/`_fbc`), เบอร์โทรแบบ hash SHA-256 (เฉพาะตอนส่งฟอร์ม) · ปฏิเสธ = ไม่โหลด Pixel ไม่ส่งข้อมูลให้ Meta · คำตอบเก็บในเบราว์เซอร์ของท่าน · ถอนได้ทุกเมื่อจาก "ตั้งค่าคุกกี้" ท้ายเว็บ · Meta ใช้ข้อมูลตามนโยบายของ Meta เอง

## เทสต์
- **unit** `meta-capi.test.ts`: hash เบอร์ (`0859774474` → sha256("66859774474")), payload ครบตามด้านบน, `consent=false` → ไม่มี `ph`/IP/UA/fbp/fbc, ไม่มี token → ไม่เรียก fetch, ใส่ `test_event_code` เมื่อมี env, fetch ล้ม → ไม่ throw
- **unit** `handle-lead.test.ts`: track ถูกเรียกครั้งเดียวหลัง insert · ไม่เรียกเมื่อ honeypot / ซ้ำ 10 นาที / notify / insert ล้ม
- **unit** `lead.test.ts`: eventId/adConsent ผ่าน validate, eventId ยาวเกิน/ผิดชนิดถูกทิ้ง
- **e2e** `meta-pixel.spec.ts` (ทั้ง desktop/mobile):
  - กดปฏิเสธ → ไม่มี request ไป `facebook.net`/`facebook.com` เลย (ทั้งตอนโหลด, เปลี่ยนหน้า, ส่งฟอร์ม) · body ฟอร์มมี `adConsent: false`
  - กดยอมรับ → โหลด fbevents.js (stub) · PageView · เปลี่ยนหน้าได้ PageView เพิ่ม · หน้าโปรแกรมได้ ViewContent · ส่งฟอร์ม (stub /api/leads mode download) → Lead พร้อม eventID = `eventId` ใน body
  - คำตอบจำข้ามการโหลดหน้า · ลิงก์ "ตั้งค่าคุกกี้" เปิดแบนเนอร์อีกครั้งได้
- e2e เดิมทั้งหมดต้องยังผ่าน (ถ้าแบนเนอร์บังปุ่มบนมือถือ จะตั้งคำตอบล่วงหน้าใน `addInitScript` ของเทสต์เดิม)
- รัน: `npm test`, `npx tsc --noEmit`, `npm run lint`, `E2E_PORT=3110 npx playwright test`
- หลัง deploy (KAWIN): ใส่ `META_TEST_EVENT_CODE` → กดยอมรับ + ส่งฟอร์มจริง → ดู "เหตุการณ์ทดสอบ" ว่า Lead มาทั้ง Browser + Server และขึ้น "ตัดข้อมูลซ้ำ" → ลบ env

## คำถามที่ต้องให้ KAWIN ตัดสิน
1. **ไม่ยินยอมแล้วส่ง CAPI ไหม** — สเปกให้ "ส่งแบบไม่มี user data" แต่ Meta บังคับให้ event แบบ website มี `client_user_agent` (+IP) ถ้าไม่มีจะถูกปฏิเสธ/จับคู่ไม่ได้ และ IP/UA ก็นับเป็นข้อมูลส่วนบุคคลตาม PDPA → **แนะนำ: ไม่ยินยอม = ไม่ส่ง CAPI เลย** (ปลอดภัยกว่าและนโยบายเขียนง่าย "ปฏิเสธ = ไม่ส่งอะไรให้ Meta")
2. **ปุ่มสมัครทาง LINE (ช่องทางหลักตอนนี้) ไม่อยู่ในสเปก** — ถ้าวัดแค่ฟอร์มเว็บ แอดจะเห็น Lead น้อยมาก → **แนะนำ: ยิง event `Contact` ฝั่ง browser (หลังยินยอม) ตอนกดปุ่มสมัครทาง LINE** (`content_name` = โปรแกรม) ให้ใช้เป็นเป้าหมายแอดเสริมได้ · ไม่มี CAPI เพราะไม่ผ่าน server ของเรา
