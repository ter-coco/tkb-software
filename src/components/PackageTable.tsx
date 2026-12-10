import type { Product } from "@/config/products";

type Pkg = NonNullable<Product["packages"]>[number];

const baht = (n: number) => n.toLocaleString("th-TH");

/** สรุปแพ็กเกจพร้อมราคา (ราคาไม่ใส่ = ฟรี) */
export function PackageTable({ packages }: { packages: Pkg[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[20rem] text-left text-sm">
        <thead className="bg-slate-50 text-slate-700">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
              แพ็กเกจ
            </th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
              AI อ่านแบบ
            </th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
              ราคา
            </th>
            <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
              เด่น
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-700">
          {packages.map((p) => (
            <tr key={p.name}>
              <th scope="row" className="px-4 py-3 font-semibold text-slate-900">
                {p.name}
              </th>
              <td className="px-4 py-3 whitespace-nowrap">{p.ai} หน้า/เดือน</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {p.month == null && p.year == null ? (
                  <span className="font-semibold text-emerald-700">ฟรี</span>
                ) : (
                  <>
                    {p.month != null ? (
                      <div>
                        <span className="font-semibold text-slate-900">{baht(p.month)}</span> บาท/เดือน
                      </div>
                    ) : null}
                    {p.year != null ? (
                      <div>
                        <span className="font-semibold text-slate-900">{baht(p.year)}</span> บาท/ปี
                        {p.month != null && p.month * 12 > p.year ? (
                          <span className="ml-1 text-xs font-semibold text-emerald-700">
                            (ประหยัด {baht(p.month * 12 - p.year)})
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </>
                )}
              </td>
              <td className="px-4 py-3">{p.highlight}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
