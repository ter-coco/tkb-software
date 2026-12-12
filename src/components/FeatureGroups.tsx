import type { FeatureGroup } from "@/config/products";
import { ICONS, TONES } from "./FeatureList";

/** ความสามารถแบ่งเป็นกลุ่ม: การ์ดต่อกลุ่ม หัวการ์ดมีไอคอนสีกลุ่มและป้ายโมดูลเสริม */
export function FeatureGroups({ groups }: { groups: FeatureGroup[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {groups.map((g, i) => {
        // กลุ่มสุดท้ายที่เหลือเดี่ยวในแถว (จำนวนกลุ่มเป็นเลขคี่) กางเต็มความกว้าง ไม่ให้เหลือช่องว่างข้าง ๆ
        const wide = groups.length % 2 === 1 && i === groups.length - 1;
        const Icon = ICONS[g.icon];
        const color = TONES[g.tone];
        return (
          <section
            key={g.title}
            data-feature-group={g.title}
            aria-label={g.title}
            className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${wide ? "lg:col-span-2" : ""}`}
          >
            <div className="h-1.5" style={{ backgroundColor: color }} />
            <div className="flex items-center gap-3 px-5 pt-5 sm:px-6">
              <span
                className="grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-sm"
                style={{ backgroundColor: color }}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="min-w-0 flex-1 text-lg font-bold text-slate-900">
                {g.title}
                {g.isNew ? (
                  <span
                    data-new
                    className="ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-xs font-bold text-white"
                    style={{ backgroundColor: color }}
                  >
                    ใหม่
                  </span>
                ) : null}
              </h3>
              {g.badge || g.addon ? (
                <span
                  data-addon={g.addon ? "" : undefined}
                  data-badge={g.badge ? "" : undefined}
                  className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                  style={{ borderColor: color, color }}
                >
                  {g.badge ?? "โมดูลเสริม"}
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  ระบบหลัก
                </span>
              )}
            </div>
            <ul className={`grid gap-4 px-5 py-5 sm:px-6 ${wide ? "lg:grid-cols-2" : ""}`}>
              {g.items.map((it) => (
                <li key={it.title} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{it.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-slate-600">{it.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
