"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { nextIndex, prevIndex } from "@/lib/carousel";
import { ProgramIcon } from "./ProgramIcon";

export type HeroSlide = {
  slug: string;
  shortName: string;
  tagline: string;
  accent: string;
  iconInk?: string;
  image?: { src: string; alt: string; width: number; height: number };
};

const AUTOPLAY_MS = 5000;

/**
 * สไลด์ภาพหน้าจอโปรแกรม เลื่อนเองทุก 5 วินาที
 * หยุดเมื่อเมาส์อยู่บน/โฟกัสอยู่ภายใน และไม่เลื่อนเองเลยถ้าผู้ใช้ตั้งค่าลดการเคลื่อนไหว
 * มีปุ่มหยุด/เล่น (WCAG 2.2.2) และเมื่อผู้ใช้กดเปลี่ยนสไลด์เองแล้ว จะหยุดเลื่อนอัตโนมัติถาวร
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true); // ก่อนรู้ค่าจริง ถือว่าไม่เลื่อนเอง
  const [stopped, setStopped] = useState(false); // ผู้ใช้กดหยุด หรือกดเปลี่ยนสไลด์เองแล้ว
  const n = slides.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const paused = stopped || hovered || focused || reducedMotion || n <= 1;
  const go = (i: number) => {
    setStopped(true);
    setIndex(i);
  };
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setIndex((i) => nextIndex(i, n)), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [paused, index, n]);

  if (n === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="โปรแกรมของ TKB Software"
      className="min-w-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15">
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <figure
              key={s.slug}
              data-testid="hero-slide"
              aria-roledescription="slide"
              aria-label={`${i + 1} จาก ${n}: ${s.shortName}`}
              aria-hidden={active ? "false" : "true"}
              inert={!active}
              className={`col-start-1 row-start-1 min-w-0 transition-opacity duration-700 motion-reduce:transition-none ${
                active ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
                <span aria-hidden="true" className="size-3 rounded-full bg-slate-300" />
                <span aria-hidden="true" className="size-3 rounded-full bg-slate-300" />
                <span aria-hidden="true" className="size-3 rounded-full bg-slate-300" />
                <span className="ml-2 truncate text-xs font-semibold text-slate-500">{s.shortName}</span>
              </div>
              {s.image ? (
                <Image
                  src={s.image.src}
                  alt={s.image.alt}
                  width={s.image.width}
                  height={s.image.height}
                  priority={i === 0}
                  sizes="(min-width: 1152px) 600px, (min-width: 1024px) 52vw, 100vw"
                  className="aspect-[1366/800] h-auto w-full object-cover object-top"
                />
              ) : (
                <div className="grid aspect-[1366/800] place-items-center bg-slate-50">
                  <ProgramIcon slug={s.slug} className="size-16 text-slate-300" />
                </div>
              )}
              <figcaption className="flex items-center gap-3 border-t border-slate-200 px-4 py-3">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-white"
                  style={{ backgroundColor: s.accent, color: s.iconInk }}
                >
                  <ProgramIcon slug={s.slug} className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-slate-900">{s.shortName}</span>
                  <span className="block truncate text-sm text-slate-600">{s.tagline}</span>
                </span>
                <Link
                  href={`/programs/${s.slug}`}
                  className="shrink-0 text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  ดูเพิ่ม
                  <span className="sr-only"> {s.shortName}</span>
                </Link>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {n > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-3">
          {reducedMotion ? null : (
            <button
              type="button"
              aria-label={stopped ? "เลื่อนสไลด์อัตโนมัติ" : "หยุดเลื่อนสไลด์"}
              onClick={() => setStopped((v) => !v)}
              className="grid size-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-700"
            >
              {stopped ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
            </button>
          )}
          <button
            type="button"
            aria-label="สไลด์ก่อนหน้า"
            onClick={() => go(prevIndex(index, n))}
            className="grid size-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-700"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <div className="flex items-center">
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                aria-label={`ไปที่สไลด์ ${s.shortName}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className="grid size-8 place-items-center"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all motion-reduce:transition-none ${
                    i === index ? "w-6" : "w-2.5 bg-slate-300"
                  }`}
                  style={i === index ? { backgroundColor: s.accent } : undefined}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="สไลด์ถัดไป"
            onClick={() => go(nextIndex(index, n))}
            className="grid size-9 place-items-center rounded-full border border-slate-300 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-700"
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
