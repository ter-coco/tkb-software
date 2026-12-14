"use client";

import { useEffect, useId, useRef, useState } from "react";
import { site } from "@/config/site";
import { LineButton } from "./LineButton";
import { isMobileDevice } from "@/lib/device";
import { trackPixel } from "@/lib/meta-pixel";
import { trackGoogle, trackGoogleConversion } from "@/lib/google-tag";
import { useUtm } from "@/lib/utm-client";
import { withCampaign } from "@/lib/utm";

type Props = {
  url: string;
  qrSvg: string;
  text: string;
  /** ไม่ใส่ = ไม่มีลิงก์ฟอร์มสำรอง (เช่น โปรแกรมที่สมัครทาง LINE อย่างเดียว) */
  formHref?: string;
  size: "md" | "lg";
  label?: string;
};

export function LineSignupDialog({ url: baseUrl, qrSvg: baseQr, text: baseText, formHref, size, label = "สมัครทดลองใช้ทาง LINE" }: Props) {
  // มาจากแอด: ต่อท้ายข้อความด้วย #แคมเปญ ให้บอทรู้ที่มา · ไม่ได้มาจากแอด = ข้อความ/ลิงก์/QR เดิมจากเซิร์ฟเวอร์
  const campaign = useUtm()?.campaign;
  const text = withCampaign(baseText, campaign);
  const url = campaign ? site.lineChatUrl(text) : baseUrl;
  const [qr, setQr] = useState({ url: baseUrl, svg: baseQr });
  useEffect(() => {
    if (!campaign) return;
    let alive = true;
    import("qrcode")
      .then((Q) => Q.toString(url, { type: "svg", margin: 1, errorCorrectionLevel: "M" }))
      .then((svg) => {
        if (alive) setQr({ url, svg });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [campaign, url]);
  // QR ยังไม่ตรงกับลิงก์ (กำลังสร้าง) → ใช้ของเดิมไปก่อน
  const qrSvg = qr.url === url ? qr.svg : baseQr;
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId(); // หน้าเดียวมีหลายปุ่ม/หลายกล่อง จึงต้องไม่ใช้ id ซ้ำ
  const [copied, setCopied] = useState(false);

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    // วัดผลแอด: กดสมัครทาง LINE (ช่องทางหลัก) — ส่งเฉพาะเมื่อยอมรับคุกกี้ · ไม่มี CAPI เพราะไม่ผ่านเซิร์ฟเวอร์เรา
    const program = baseText.replace(/^สมัคร\s*/, "") || "ไม่ระบุโปรแกรม";
    trackPixel("Contact", { content_name: program, content_category: "line_signup" });
    trackGoogle("line_signup_click", { program });
    trackGoogleConversion("lineSignup");
    if (isMobileDevice(navigator.userAgent, navigator.maxTouchPoints ?? 0)) return; // มือถือ: ไปแชต LINE ตามลิงก์
    e.preventDefault();
    setCopied(false);
    ref.current?.showModal();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <LineButton size={size} href={url} label={label} onClick={onClick} />
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="m-auto w-[min(92vw,24rem)] rounded-2xl p-0 text-slate-700 shadow-xl backdrop:bg-slate-900/50"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close(); // คลิกพื้นหลัง = ปิด
        }}
      >
        <div className="p-6 text-center">
          {/* ไม่ใช้ h2: กล่องนี้อยู่ในส่วน #download ซึ่งมี h2 ของตัวเอง */}
          <p id={titleId} className="text-lg font-bold text-slate-900">
            สแกนด้วยมือถือเพื่อสมัครทาง LINE
          </p>
          <p className="mt-2 text-sm">
            เปิดกล้องมือถือหรือแอป LINE สแกน QR นี้ แชต {site.name} จะเปิดพร้อมข้อความ{" "}
            <strong className="whitespace-nowrap text-slate-900">{text}</strong> กดส่งได้เลย
          </p>
          <div
            role="img"
            aria-label={`QR code เปิดแชต LINE พร้อมข้อความ ${text}`}
            className="mx-auto mt-4 size-52 [&>svg]:size-full"
            // SVG สร้างเองฝั่งเซิร์ฟเวอร์จากไลบรารี qrcode (ไม่ใช่ข้อมูลจากผู้ใช้)
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="mt-4 text-sm">
            หรือแอด LINE {site.lineIds} แล้วพิมพ์ <strong className="whitespace-nowrap text-slate-900">{text}</strong>
          </p>
          <button
            type="button"
            onClick={copy}
            className="mt-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:border-blue-600 hover:text-blue-700"
          >
            {copied ? "คัดลอกแล้ว ✓" : "คัดลอกข้อความ"}
          </button>
          <div className="mt-5 flex flex-col gap-2 border-t border-slate-200 pt-4 text-sm">
            {formHref ? (
              <a href={formHref} onClick={() => ref.current?.close()} className="font-semibold text-blue-700 hover:text-blue-800">
                ไม่ใช้ LINE? กรอกฟอร์มบนเว็บแทน
              </a>
            ) : null}
            <button type="button" onClick={() => ref.current?.close()} className="text-slate-500 hover:text-slate-800">
              ปิด
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
