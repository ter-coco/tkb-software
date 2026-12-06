import "server-only";
import QRCode from "qrcode";
import { site } from "@/config/site";
import { LineSignupDialog } from "./LineSignupDialog";

type Props = {
  /** ข้อความที่พิมพ์ให้ในแชต เช่น "สมัคร TKB POS" — บอทใน tkb-console รับข้อความนี้ ห้ามเปลี่ยนโดยไม่แก้บอท */
  text: string;
  /** ลิงก์ฟอร์มบนเว็บ (ทางสำรองสำหรับคนไม่ใช้ LINE) · ไม่ใส่ = ไม่มีทางสำรอง */
  formHref?: string;
  size?: "md" | "lg";
  label?: string;
};

/**
 * ปุ่ม "สมัครทดลองใช้ทาง LINE"
 * มือถือ: เปิดแชต LINE OA พร้อมข้อความ · คอมพิวเตอร์: ลิงก์ line.me/R/oaMessage เด้งไปหน้าแรก line.me
 * จึงเปิดกล่อง QR ของลิงก์เดียวกันให้สแกนด้วยมือถือแทน (QR สร้างฝั่งเซิร์ฟเวอร์ ไม่พึ่งบริการภายนอก)
 */
export async function LineSignupButton({ text, formHref, size = "lg", label }: Props) {
  const url = site.lineChatUrl(text);
  const qrSvg = await QRCode.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  return <LineSignupDialog url={url} qrSvg={qrSvg} text={text} formHref={formHref} size={size} label={label} />;
}
