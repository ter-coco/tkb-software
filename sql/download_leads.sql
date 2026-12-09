create table if not exists public.download_leads (
  id              bigserial primary key,
  product         text not null,                       -- รหัสโปรแกรม เช่น tkb-retail (ตรงกับ installs.product)
  name            text not null check (length(name) between 1 and 100),
  phone           text not null check (phone ~ '^0[0-9]{9}$'),  -- ตัวเลขล้วน 10 หลัก ใช้จับคู่ installs.phone ภายหลัง
  kind            text not null check (kind in ('download','notify')),
  consent_version text not null,
  user_agent      text not null default '',
  created_at      timestamptz not null default now()
);
create index if not exists download_leads_phone on public.download_leads (product, phone, created_at desc);
alter table public.download_leads enable row level security;   -- ไม่มี policy = API สาธารณะเข้าไม่ได้

-- เพิ่ม (9 ธ.ค. 2569): ที่มาจากแคมเปญแอด (UTM) — รวมอยู่ใน tkb-console/sql/2026-12-09-ad-attribution.sql (KAWIN รันก่อน deploy) · รันซ้ำได้
alter table public.download_leads
  add column if not exists utm_source   text,
  add column if not exists utm_medium   text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content  text;
create index if not exists download_leads_campaign on public.download_leads (utm_campaign, created_at desc) where utm_campaign is not null;
