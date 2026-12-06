import { Check } from "lucide-react";
import { products } from "@/config/products";
import { ProductCard } from "@/components/ProductCard";
import { LineSignupButton } from "@/components/LineSignupButton";
import { HeroCarousel, type HeroSlide } from "@/components/HeroCarousel";

export default function Home() {
  const available = products.filter((p) => p.status === "available");
  const slides: HeroSlide[] = available.map((p) => ({
    slug: p.slug,
    shortName: p.shortName,
    tagline: p.tagline,
    accent: p.accent,
    iconInk: p.iconInk,
    image: p.heroImage,
  }));

  const highlights = ["ทดลองใช้ฟรีก่อนตัดสินใจ", "สมัครง่ายผ่าน LINE", "มีทั้งแบบติดตั้งในเครื่องและบนคลาวด์"];

  return (
    <>
      <section id="hero" className="border-b border-slate-200 bg-gradient-to-b from-blue-50/70 to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:py-20">
          <div>
            <p className="text-sm font-semibold text-blue-700">TKB Software · {available.length} โปรแกรมพร้อมใช้งาน</p>
            <h1 className="mt-3 text-3xl leading-snug font-bold text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.3]">
              {/* แบ่งเป็นวลี inline-block เพื่อไม่ให้ตัดกลางคำ */}
              <span className="inline-block">ซอฟต์แวร์สำหรับ</span>{" "}
              <span className="inline-block text-blue-700">เจ้าของกิจการและวิศวกร</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">ทดลองใช้ฟรีทุกฟีเจอร์ สมัครง่ายผ่าน LINE</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <LineSignupButton text="สมัคร" label="สมัครทาง LINE" />
              <a href="#programs" className="font-semibold text-blue-700 hover:text-blue-800">
                ดูโปรแกรมทั้งหมด
              </a>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-slate-600 sm:flex sm:flex-wrap sm:gap-x-6">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-blue-600" />
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <HeroCarousel slides={slides} />
        </div>
      </section>

      <section id="programs" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">โปรแกรมของเรา</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          ทุกโปรแกรมทดลองใช้ฟรีทุกฟีเจอร์ก่อน มีทั้งแบบติดตั้งในเครื่อง Windows และแบบใช้งานบนคลาวด์ สมัครง่ายผ่าน LINE
        </p>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
