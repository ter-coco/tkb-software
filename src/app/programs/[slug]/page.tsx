import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, BellRing, CheckCircle2, ExternalLink, Phone, Rocket } from "lucide-react";
import { availableProducts, getProduct } from "@/config/products";
import { getInstaller } from "@/config/installers";
import { site } from "@/config/site";
import { LineButton } from "@/components/LineButton";
import { LineSignupButton } from "@/components/LineSignupButton";
import { VideoEmbed } from "@/components/VideoEmbed";
import { FeatureList, ICONS } from "@/components/FeatureList";
import { FeatureGroups } from "@/components/FeatureGroups";
import { FlowStrip } from "@/components/FlowStrip";
import { Spotlights } from "@/components/Spotlights";
import { Screenshots } from "@/components/Screenshots";
import { LeadForm } from "@/components/LeadForm";
import { ShareToDesktop } from "@/components/ShareToDesktop";
import { PackageTable } from "@/components/PackageTable";
import { TrackViewContent } from "@/components/TrackViewContent";
import { PricingTable } from "@/components/PricingTable";
import { HeroPrice } from "@/components/HeroPrice";
import { StickyCta } from "@/components/StickyCta";

export const dynamicParams = false;

type Params = { slug: string };

export function generateStaticParams() {
  return availableProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || product.status !== "available") return {};
  return { title: product.fullName, description: product.tagline };
}

export default async function ProgramPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || product.status !== "available") notFound();

  const cloud = product.delivery === "cloud";
  const lineOnly = Boolean(product.lineOnly); // สมัครทาง LINE อย่างเดียว ไม่มีฟอร์มบนเว็บ
  const ready = lineOnly || (cloud ? Boolean(product.signupUrl) : getInstaller(slug) !== null);
  const appHost = product.appUrl ? new URL(product.appUrl).host : undefined;
  const ctaLabel = !ready
    ? "ลงชื่อรับแจ้งเมื่อพร้อม"
    : cloud
      ? `ทดลองใช้ฟรี ${product.trialDays} วัน`
      : `ดาวน์โหลดฟรี ทดลองใช้ ${product.trialDays} วัน`;
  const steps = product.startSteps;
  const shot = product.pageImage ?? product.heroImage; // ภาพข้างแบนเนอร์ด้านบน
  const lineSignup = ready ? product.lineSignupText : undefined;
  const h2 = "text-2xl font-bold text-slate-900 sm:text-3xl";
  const section = "mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6";

  const signupFirst = Boolean(product.signupFirst);
  const downloadSection = (
    <section id="download" className="scroll-mt-20 border-y border-blue-100 bg-blue-50/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className={h2}>
          {ready
            ? cloud
              ? `สมัครทดลองใช้ฟรี ${product.trialDays} วัน`
              : `ดาวน์โหลดฟรี ทดลองใช้ ${product.trialDays} วัน`
            : cloud
              ? "ลงชื่อรับแจ้งเมื่อเปิดให้ทดลองใช้"
              : "ลงชื่อรับแจ้งเมื่อพร้อมดาวน์โหลด"}
        </h2>
        <div className={signupFirst ? "lg:grid lg:grid-cols-2 lg:items-start lg:gap-8" : undefined}>
          {lineSignup ? (
            <div className="mt-6 max-w-xl rounded-2xl border border-green-200 bg-white p-6 shadow-sm">
              <p className="font-semibold text-slate-900">เร็วที่สุด: สมัครในแชต LINE</p>
              <p className="mt-1 text-sm text-slate-600">
                {lineOnly
                  ? "ตอบคำถามสั้น ๆ ในแชต แล้วรับรหัสเข้าใช้ทันที มีคำถามก็ถามต่อในแชตเดียวกันได้เลย"
                  : "ตอบชื่อและเบอร์ในแชต แล้วรับลิงก์ทดลองใช้ทันที มีคำถามก็ถามต่อในแชตเดียวกันได้เลย"}
              </p>
              <div className="mt-4">
                <LineSignupButton text={lineSignup} formHref={lineOnly ? undefined : "#download"} />
              </div>
            </div>
          ) : null}
          {lineOnly ? null : (
            <div>
              {lineSignup ? (
                <p className="mt-8 max-w-xl font-semibold text-slate-900">หรือกรอกฟอร์มนี้ (ไม่ใช้ LINE)</p>
              ) : null}
              <div className={lineSignup ? "mt-3 max-w-xl" : "mt-6 max-w-xl"}>
                <LeadForm
                  slug={slug}
                  productName={product.fullName}
                  trackName={product.shortName}
                  trackCategory={product.code}
                  trialDays={product.trialDays}
                  ready={ready}
                  cloud={cloud}
                  steps={product.startSteps}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <>
      <TrackViewContent slug={product.slug} name={product.shortName} />
      <section id="program-hero" className="border-b border-slate-200 bg-gradient-to-b from-blue-50/70 to-white">
        <div
          className={`mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16 ${
            shot ? "grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]" : ""
          }`}
        >
          <div className="min-w-0">
            <h1 className="max-w-3xl text-3xl leading-snug font-bold text-slate-900 sm:text-4xl lg:leading-[1.3]">
              {product.fullName}
            </h1>
            <p className="mt-2 text-sm font-semibold text-blue-700">by TKB Software</p>
            <p className="mt-5 max-w-2xl text-lg text-slate-600">{product.tagline}</p>
            {product.highlights ? (
              <ul id="highlights" className="mt-5 flex flex-wrap gap-2">
                {product.highlights.map((h) => (
                  <li
                    key={h}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm"
                  >
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" style={{ color: product.accent }} />
                    {h}
                  </li>
                ))}
              </ul>
            ) : null}
            {signupFirst && product.pricing ? <HeroPrice pricing={product.pricing} /> : null}
            <div className={`${signupFirst ? "mt-6" : "mt-8"} flex flex-wrap items-center gap-4`}>
              {lineSignup ? <LineSignupButton text={lineSignup} formHref={lineOnly ? undefined : "#download"} /> : null}
              {lineOnly ? (
                product.appUrl ? (
                  <a
                    href={product.appUrl}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 transition-colors hover:border-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    <ExternalLink aria-hidden="true" className="size-5" />
                    เปิด {appHost}
                  </a>
                ) : null
              ) : (
                <Link
                  href="#download"
                  className={
                    lineSignup
                      ? "inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 transition-colors hover:border-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                      : "inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/25 transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  }
                >
                  {!ready ? (
                    <BellRing aria-hidden="true" className="size-5" />
                  ) : cloud ? (
                    <Rocket aria-hidden="true" className="size-5" />
                  ) : (
                    <Download aria-hidden="true" className="size-5" />
                  )}
                  {lineSignup ? "ไม่ใช้ LINE? กรอกฟอร์ม" : ctaLabel}
                </Link>
              )}
            </div>
            {lineSignup ? (
              <p className="mt-3 text-sm text-slate-600">
                กดแล้วเปิดแชต LINE {site.linePremiumId} พร้อมข้อความสมัคร (บนคอมพิวเตอร์สแกน QR ด้วยมือถือ) แค่กดส่ง แล้วตอบคำถามสั้น ๆ
                ในแชต
              </p>
            ) : null}
            {cloud || lineOnly ? null : (
              <ShareToDesktop url={`${site.siteUrl}/programs/${slug}`} hint="เปิดจากมือถือ? ส่งลิงก์ไปเปิดบนคอมพิวเตอร์" />
            )}
          </div>
          {shot ? (
            <figure className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15">
              <div
                aria-hidden="true"
                className="flex items-center gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5"
              >
                <span className="size-3 rounded-full bg-slate-300" />
                <span className="size-3 rounded-full bg-slate-300" />
                <span className="size-3 rounded-full bg-slate-300" />
                <span className="ml-2 truncate text-xs font-semibold text-slate-500">{product.shortName}</span>
              </div>
              <Image
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                priority
                sizes="(min-width: 1152px) 560px, (min-width: 1024px) 50vw, 100vw"
                className="h-auto w-full"
              />
            </figure>
          ) : null}
        </div>
      </section>

      {signupFirst ? downloadSection : null}

      {product.youtubeId ? (
        <section id="video" className={section}>
          <h2 className={h2}>ดูคลิปแนะนำโปรแกรม</h2>
          <div className="mt-6 max-w-4xl">
            <VideoEmbed youtubeId={product.youtubeId} title={`คลิปแนะนำ ${product.shortName}`} />
          </div>
        </section>
      ) : null}

      <section id="features" className={section}>
        {product.featureGroups ? (
          <>
            <h2 className={h2}>ใช้กับงานไหนได้บ้าง</h2>
            <p className="mt-2 max-w-3xl text-slate-600">
              {product.featureGroupsIntro ??
                `เริ่มจากระบบลงเวลา แล้วเพิ่มเฉพาะโมดูลที่ต้องใช้ ทดลองใช้ได้ครบทุกโมดูล ${product.trialDays} วัน`}
            </p>
            {product.flow ? (
              <div className="mt-5">
                <p className="mb-3 text-sm font-semibold text-slate-700">ข้อมูลส่งต่อกันเอง ไม่ต้องคีย์ซ้ำ</p>
                <FlowStrip steps={product.flow} accent={product.accent} />
              </div>
            ) : null}
            <div className="mt-6">
              <FeatureGroups groups={product.featureGroups} />
            </div>
          </>
        ) : (
          <>
            <h2 className={h2}>สิ่งที่ {product.shortName} ทำได้</h2>
            <div className="mt-6">
              <FeatureList features={product.features} />
            </div>
          </>
        )}
      </section>

      {product.spotlights ? (
        <section id="spotlights" className={`${section} border-t border-slate-200`}>
          <h2 className={h2}>{product.spotlightsTitle ?? `มีอะไรใหม่ใน ${product.shortName}`}</h2>
          {product.spotlightsIntro ? <p className="mt-2 text-slate-600">{product.spotlightsIntro}</p> : null}
          <div className="mt-8">
            <Spotlights items={product.spotlights} accent={product.accent} appName={product.shortName} />
          </div>
        </section>
      ) : null}

      {product.screenshots.length > 0 ? (
        <section id="screenshots" className={`${section} border-t border-slate-200`}>
          <h2 className={h2}>{product.screenshotsTitle ?? "หน้าตาโปรแกรม"}</h2>
          <p className="mt-2 text-slate-600">คลิกที่ภาพเพื่อดูขนาดเต็ม</p>
          <div className="mt-6">
            <Screenshots screenshots={product.screenshots} />
          </div>
        </section>
      ) : null}

      {product.reasons ? (
        <section id="reasons-section" className={`${section} border-t border-slate-200`}>
          <h2 className={h2}>{product.reasonsTitle ?? `ทำไมบริษัทเลือก ${product.shortName}`}</h2>
          <ul id="reasons" className="mt-6 grid gap-4 sm:grid-cols-3">
            {product.reasons.map((r) => {
              const Icon = ICONS[r.icon];
              return (
                <li key={r.title} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
                  <span
                    className="grid size-11 place-items-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: product.accent }}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <p className="mt-4 font-bold text-slate-900">{r.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{r.detail}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {product.pricing ? (
        <section id="pricing" className={`${section} border-t border-slate-200`}>
          <h2 className={h2}>ราคา {product.shortName}</h2>
          <div className="mt-4">
            <PricingTable
              pricing={product.pricing}
              buttonHref={product.lineSignupText ? site.lineChatUrl(`สนใจซื้อ ${product.shortName}`) : site.lineUrl}
            />
          </div>
        </section>
      ) : null}

      {signupFirst ? null : downloadSection}

      {product.packages && product.packages.length > 0 ? (
        <section id="packages" className={section}>
          <h2 className={h2}>แพ็กเกจของ {product.shortName}</h2>
          <p className="mt-2 max-w-3xl text-slate-600">
            ทดลองใช้ฟรีทุกฟีเจอร์ {product.trialDays} วัน ครบ {product.trialDays} วันแล้วใช้แพ็กเกจฟรีต่อได้ไม่จำกัดเวลา
            หรืออัปเกรดเพื่อใช้โมดูลเพิ่ม
          </p>
          <div className="mt-6 max-w-3xl">
            <PackageTable packages={product.packages} />
          </div>
          {product.appUrl ? (
            <a
              href={product.appUrl}
              className="mt-4 inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-800"
            >
              ดูแพ็กเกจและราคาในแอป
              <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          ) : null}
        </section>
      ) : null}

      <section id="requirements" className={section}>
        <h2 className={h2}>ความต้องการของระบบ</h2>
        <ul className="mt-6 grid max-w-3xl list-disc gap-2 pl-6 text-slate-700 marker:text-blue-600">
          {product.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>

      <section id="install" className={`${section} border-t border-slate-200`}>
        <h2 className={h2}>
          {cloud ? "เริ่มใช้งาน" : "ติดตั้งง่าย"}ใน {steps.length} ขั้นตอน
        </h2>
        <ol className="mt-6 grid max-w-3xl gap-3">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-4 text-slate-800">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-600 font-bold text-white">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        {cloud ? (
          <p className="mt-6 max-w-3xl text-slate-600">ไม่ต้องติดตั้งโปรแกรม ใช้งานผ่านเว็บเบราว์เซอร์ได้ทันที</p>
        ) : (
          <Link href="/install" className="mt-6 inline-block font-semibold text-blue-700 hover:text-blue-800">
            ดูวิธีติดตั้งแบบละเอียด
          </Link>
        )}
      </section>

      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-2 text-lg font-semibold text-slate-900">
            <Phone aria-hidden="true" className="mt-1 size-5 shrink-0 text-blue-600" />
            <span>
              {product.packages
                ? `ครบ ${product.trialDays} วันแล้วใช้แพ็กเกจฟรีต่อได้ไม่จำกัดเวลา อยากอัปเกรด? แอด LINE ${site.lineIds} หรือโทร`
                : `ครบ ${product.trialDays} วันแล้วอยากใช้ต่อ? แอด LINE ${site.lineIds} หรือโทร`}{" "}
              <a href={site.phoneHref} className="text-blue-700 hover:text-blue-800">
                {site.phone}
              </a>
            </span>
          </p>
          <LineButton />
        </div>
      </section>

      {signupFirst && lineSignup ? (
        <StickyCta>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm leading-snug text-slate-600">
              <strong className="block text-slate-900">ฟรี {product.trialDays} วัน</strong>
              {product.pricing ? <HeroPrice pricing={product.pricing} compact /> : null}
            </p>
            <LineSignupButton text={lineSignup} formHref="#download" size="md" label="ทดลองฟรีทาง LINE" />
          </div>
        </StickyCta>
      ) : null}
    </>
  );
}
