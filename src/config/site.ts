import { resolveSiteUrl } from "./site-url";

/** LINE OA ของ TKB ใช้ Premium ID @tkbcon ทุกที่ (Basic ID เดิม @793lptfr คือบัญชีเดียวกัน — ถ้าวันหนึ่งไม่ต่อ Premium ID ต้องกลับมาใช้ Basic ID ที่นี่) */
const lineId = "@tkbcon";
const linePremiumId = lineId;
const lineIds = lineId;

export const site = {
  name: "TKB Software",
  lineId,
  linePremiumId,
  /** ข้อความแสดง LINE ID ใช้ในประโยค */
  lineIds,
  lineUrl: "https://line.me/R/ti/p/%40tkbcon",
  /** เปิดแชต LINE OA พร้อมพิมพ์ข้อความให้ (บอทใน tkb-console รับคำว่า "สมัคร …") */
  lineChatUrl: (text: string) => `https://line.me/R/oaMessage/%40tkbcon/?${encodeURIComponent(text)}`,
  phone: "085-977-4474",
  phoneHref: "tel:0859774474",
  // TODO(ก่อนเปิดจริง): ยืนยันชื่อนิติบุคคล
  companyName: "บริษัท ทีเคบี คอน จำกัด (TKB CON Co.,Ltd.)",
  companyAddress: "201/16 หมู่ 6 ตำบลทุ่งสุขลา อำเภอศรีราชา จังหวัดชลบุรี",
  email: "support@tkbcon.com",
  // TODO(ก่อนเปิดจริง): ตั้ง NEXT_PUBLIC_SITE_URL เป็นโดเมนจริง
  siteUrl: resolveSiteUrl({
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  }),
  // TODO(ก่อนเปิดจริง): ขอบเขตแคบ ไม่รวมการเสนอขาย จนกว่า KAWIN จะตัดสิน
  consentText:
    "ข้าพเจ้ายินยอมให้ TKB Software เก็บชื่อและเบอร์โทรนี้ เพื่อส่งลิงก์ดาวน์โหลด แจ้งเมื่อโปรแกรมพร้อม และติดต่อช่วยเหลือการติดตั้ง",
  // TODO(ก่อนเปิดจริง): ระยะเวลาเก็บข้อมูล (ตั้งไว้ให้ KAWIN ยืนยัน)
  retentionText: "2 ปีนับจากวันที่กรอกข้อมูล หลังจากนั้นจะลบข้อมูลออก",
  // TODO(ก่อนเปิดจริง): เปลี่ยนเลขเวอร์ชันทุกครั้งที่แก้ consentText
  consentVersion: "2026-12-09",
  /** วันที่ปรับปรุงหน้านโยบายความเป็นส่วนตัวล่าสุด (แก้ทุกครั้งที่แก้เนื้อหา /privacy) */
  policyUpdated: "10 ธันวาคม 2569",
  /** ฉบับข้อกำหนด TKB Engineering (/terms) — ต้องตรงกับ TERMS_VERSION ใน tkb-engineering/shared/terms.js
   *  เปลี่ยนเมื่อแก้เนื้อหา /terms: ผู้ใช้ที่เข้าสู่ระบบอยู่จะถูกขอให้ยอมรับใหม่ */
  termsVersion: "2026-12-19",
  termsUpdated: "4 ธันวาคม 2569",
  /** วันมีผลของฉบับนี้ (ข้อ 9.2: แจ้งล่วงหน้า ≥ 15 วัน) — วันนี้ต้องเปลี่ยน TERMS_VERSION ใน tkb-engineering ด้วย */
  termsEffective: "19 ธันวาคม 2569",
  // TODO(ก่อนเปิดจริง): ตรวจข้อความแจ้งข้อผิดพลาด
  saveErrorMessage: `ระบบบันทึกขัดข้อง กรุณาลองใหม่อีกครั้ง หรือแอด LINE ${lineIds} เพื่อรับลิงก์`,
} as const;
