import type { Product } from "@/config/products";

type Pkg = NonNullable<Product["packages"]>[number];

/** สรุปแพ็กเกจ (ไม่แสดงราคา — ราคาดูในแอป) */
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
              <td className="px-4 py-3">{p.highlight}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
