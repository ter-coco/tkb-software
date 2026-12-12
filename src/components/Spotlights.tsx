import Image from "next/image";
import { CheckCircle2, Sparkles } from "lucide-react";
import type { Spotlight } from "@/config/products";

/** ฟีเจอร์เด่นพร้อมภาพหน้าจอ สลับข้างกันทีละแถว (จอเล็กเรียงข้อความก่อนภาพ) */
export function Spotlights({ items, accent, appName }: { items: Spotlight[]; accent: string; appName: string }) {
  return (
    <div className="grid gap-16">
      {items.map((it, i) => (
        <article
          key={it.title}
          data-spotlight={it.title}
          className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12"
        >
          <div className={`min-w-0 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
            {it.kicker ? (
              <p
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold text-white"
                style={{ backgroundColor: accent }}
              >
                <Sparkles aria-hidden="true" className="size-4" />
                {it.kicker}
              </p>
            ) : null}
            <h3 className="mt-4 text-2xl font-bold text-slate-900">{it.title}</h3>
            <p className="mt-3 leading-relaxed text-slate-600">{it.detail}</p>
            <ul className="mt-5 grid gap-2.5">
              {it.points.map((pt) => (
                <li key={pt} className="flex gap-2.5 text-slate-800">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0" style={{ color: accent }} />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <figure className={`min-w-0 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
            <a
              href={it.image.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`เปิดภาพเต็ม: ${it.image.alt}`}
              className="block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 transition-shadow hover:shadow-slate-900/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <div aria-hidden="true" className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
                <span className="size-3 rounded-full bg-slate-300" />
                <span className="size-3 rounded-full bg-slate-300" />
                <span className="size-3 rounded-full bg-slate-300" />
                <span className="ml-2 truncate text-xs font-semibold text-slate-500">{appName}</span>
              </div>
              <div className="bg-slate-50">
                <Image
                  src={it.image.src}
                  alt={it.image.alt}
                  width={it.image.width}
                  height={it.image.height}
                  sizes="(min-width: 1152px) 560px, (min-width: 1024px) 48vw, 100vw"
                  className={`mx-auto h-auto ${it.image.height > it.image.width ? "max-h-[560px] w-auto" : "w-full"}`}
                />
              </div>
            </a>
            <figcaption className="mt-3 text-sm text-slate-600">{it.image.alt}</figcaption>
          </figure>
        </article>
      ))}
    </div>
  );
}
