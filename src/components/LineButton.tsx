import { site } from "@/config/site";

type Props = {
  label?: string;
  /** ลิงก์ปลายทาง (ไม่ใส่ = หน้าเพิ่มเพื่อน) เช่น site.lineChatUrl("สมัคร TKB POS") */
  href?: string;
  /** lg = ปุ่มหลักของหน้า */
  size?: "md" | "lg";
  /** ใช้ได้เมื่อเรียกจาก client component (เช่น LineSignupDialog) */
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
};

/** ปุ่ม LINE ของร้าน (เขียว LINE แบบเข้ม --color-line ให้ตัวอักษรขาวผ่าน WCAG AA) */
export function LineButton({ label = `แอด LINE ${site.linePremiumId}`, href = site.lineUrl, size = "md", onClick }: Props) {
  const sizeCls =
    size === "lg" ? "px-6 py-3.5 text-base shadow-md shadow-green-900/20" : "px-4 py-2.5 text-sm shadow-sm";
  return (
    <a
      href={href}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-line font-semibold text-white transition-colors hover:bg-line-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line ${sizeCls}`}
    >
      <LineIcon />
      <span>{label}</span>
    </a>
  );
}

/**
 * ไอคอนกรอบคำพูดแบบ LINE (วาดเอง ไม่ใช้ไฟล์โลโก้)
 * ตัวอักษร "LINE" เป็นรูเจาะ (evenodd) จึงเห็นสีพื้นปุ่มเสมอ รวมทั้งตอน hover
 */
function LineIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 3C6.48 3 2 6.6 2 11.05c0 3.99 3.55 7.33 8.35 7.96.33.07.77.22.88.5.1.25.07.65.03.9l-.14.85c-.04.25-.2.98.86.53 1.06-.45 5.73-3.37 7.82-5.78C21.24 14.43 22 12.82 22 11.05 22 6.6 17.52 3 12 3Z M6.6 9.1h.9v3.6h1.95v.9H6.6V9.1Zm3.45 0h.9v4.5h-.9V9.1Zm1.8 0h.86l1.9 2.84V9.1h.9v4.5h-.86l-1.9-2.84v2.84h-.9V9.1Zm4.55 0h2.75V10h-1.85v.9h1.85v.9h-1.85v.9h1.85v.9H16.4V9.1Z"
      />
    </svg>
  );
}
