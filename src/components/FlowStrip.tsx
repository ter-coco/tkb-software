import { ArrowRight } from "lucide-react";

/** ลำดับงานที่ข้อมูลส่งต่อกันเอง: ป้ายเรียงต่อกันพร้อมลูกศร (ขึ้นบรรทัดใหม่เองบนจอเล็ก) */
export function FlowStrip({ steps, accent }: { steps: string[]; accent: string }) {
  return (
    <ol id="flow" aria-label="ลำดับงานที่ข้อมูลส่งต่อกันเอง" className="flex flex-wrap items-center gap-x-2 gap-y-3">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm">
            <span
              className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: accent }}
            >
              {i + 1}
            </span>
            {s}
          </span>
          {i < steps.length - 1 ? <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-400" /> : null}
        </li>
      ))}
    </ol>
  );
}
