-- Muzcuk Odak, 1. adım: hesaplar, kayıtların telefonlar arası ortak olması, odalar ve çalışma süreleri.
-- Supabase > SQL Editor'e yapıştırıp bir kez Run de. Tekrar çalıştırmak zarar vermez.

-- Herkesin görünen maymunu: aynı odadakiler görür
create table if not exists public.profil (
  id uuid primary key references auth.users(id) on delete cascade,
  ad text not null default 'Maymun' check (char_length(ad) between 1 and 14),
  kurk text not null default 'kahve' check (char_length(kurk) <= 12),
  goz text not null default 'kahve' check (char_length(goz) <= 12),
  ek text not null default '' check (char_length(ek) <= 8),       -- d: doktor önlüğü, k: kirpik
  guncel timestamptz not null default now()
);
-- Oyunun tüm kaydı (muz, bahçe, ayarlar, sınav notları): sadece sahibi görür
create table if not exists public.kayit (
  id uuid primary key references auth.users(id) on delete cascade,
  veri jsonb not null check (pg_column_size(veri) < 2000000),
  guncel timestamptz not null default now()
);
-- Biten her çalışma. Türünü (ders, spor...) sadece sahibi görür, odadakiler toplamı oda_ozet ile alır
create table if not exists public.seans (
  id uuid primary key default gen_random_uuid(),
  kisi uuid not null default auth.uid() references auth.users(id) on delete cascade,
  bas timestamptz not null,
  gun date not null,
  dk int not null check (dk between 1 and 300),
  etiket text not null default 'ders' check (char_length(etiket) <= 12),
  unique (kisi, bas)                                             -- aynı seans iki kez sayılmaz
);
create index if not exists seans_kisi_gun on public.seans (kisi, gun);
create table if not exists public.oda (
  id uuid primary key default gen_random_uuid(),
  tur text not null check (tur in ('cift','grup')),
  ad text not null check (char_length(ad) between 1 and 16),
  kod text not null unique,
  bas date not null default current_date
);
create table if not exists public.uye (
  oda uuid not null references public.oda(id) on delete cascade,
  kisi uuid not null references auth.users(id) on delete cascade,
  katildi timestamptz not null default now(),
  primary key (oda, kisi)
);
create index if not exists uye_kisi on public.uye (kisi);

-- Yardımcılar
create or replace function public.uyesi_mi(o uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.uye where oda = o and kisi = auth.uid()) $$;
create or replace function public.oda_arkadasi(k uuid) returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.uye a join public.uye b on a.oda = b.oda where a.kisi = auth.uid() and b.kisi = k) $$;

-- Koruma: kim neyi görür
alter table public.profil enable row level security;
alter table public.kayit enable row level security;
alter table public.seans enable row level security;
alter table public.oda enable row level security;
alter table public.uye enable row level security;
drop policy if exists profil_gor on public.profil;    create policy profil_gor on public.profil for select to authenticated using (id = (select auth.uid()) or public.oda_arkadasi(id));
drop policy if exists profil_ekle on public.profil;   create policy profil_ekle on public.profil for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists profil_degis on public.profil;  create policy profil_degis on public.profil for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists kayit_benim on public.kayit;    create policy kayit_benim on public.kayit for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists seans_gor on public.seans;      create policy seans_gor on public.seans for select to authenticated using (kisi = (select auth.uid()));
drop policy if exists seans_ekle on public.seans;     create policy seans_ekle on public.seans for insert to authenticated with check (kisi = (select auth.uid()));
drop policy if exists oda_gor on public.oda;          create policy oda_gor on public.oda for select to authenticated using (public.uyesi_mi(id));
drop policy if exists uye_gor on public.uye;          create policy uye_gor on public.uye for select to authenticated using (public.uyesi_mi(oda));

-- Oda kur: rastgele 8 harfli kod üretir. İkimiz odası kişi başı bir tane, grup en fazla 5
create or replace function public.oda_kur(p_tur text, p_ad text) returns public.oda language plpgsql security definer set search_path = '' as $$
declare o public.oda; k text; ben uuid := auth.uid();
begin
  if ben is null then raise exception 'giris_yok'; end if;
  if p_tur is null or p_tur not in ('cift','grup') then raise exception 'tur_yanlis'; end if;
  perform pg_advisory_xact_lock(hashtextextended(ben::text, 0));
  if (select count(*) from public.uye u join public.oda d on d.id = u.oda where u.kisi = ben and d.tur = p_tur) >= (case p_tur when 'cift' then 1 else 5 end) then raise exception 'oda_siniri'; end if;
  loop
    select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + (get_byte(b, i) % 31), 1), '') into k from (select uuid_send(gen_random_uuid()) as b) r, unnest(array[0,1,2,3,4,5,10,11]) as i;
    begin insert into public.oda (tur, ad, kod) values (p_tur, coalesce(nullif(trim(p_ad), ''), 'Odamız'), k) returning * into o; exit; exception when unique_violation then null; end;
  end loop;
  insert into public.uye (oda, kisi) values (o.id, ben); return o;
end $$;
-- Kodla odaya gir: ikimiz 2 kişi, grup 10 kişi
create or replace function public.oda_gir(p_kod text) returns public.oda language plpgsql security definer set search_path = '' as $$
declare o public.oda; ben uuid := auth.uid();
begin
  if ben is null then raise exception 'giris_yok'; end if;
  perform pg_advisory_xact_lock(hashtextextended(ben::text, 0));
  select * into o from public.oda where kod = upper(trim(p_kod)) for update;
  if not found then raise exception 'kod_yok'; end if;
  if exists (select 1 from public.uye where oda = o.id and kisi = ben) then return o; end if;
  if (select count(*) from public.uye where oda = o.id) >= (case o.tur when 'cift' then 2 else 10 end) then raise exception 'oda_dolu'; end if;
  if (select count(*) from public.uye u join public.oda d on d.id = u.oda where u.kisi = ben and d.tur = o.tur) >= (case o.tur when 'cift' then 1 else 5 end) then raise exception 'oda_siniri'; end if;
  insert into public.uye (oda, kisi) values (o.id, ben); return o;
end $$;
-- Kim ne kadar çalıştı: sadece gün ve toplam dakika, tür yok. Odada olmayan boş sonuç alır
create or replace function public.oda_ozet(p_oda uuid, p_ilk date default '2000-01-01') returns table (kisi uuid, gun date, dk bigint) language sql stable security definer set search_path = '' as $$
  select s.kisi, s.gun, sum(s.dk) from public.uye u join public.seans s on s.kisi = u.kisi
  where u.oda = p_oda and s.gun >= p_ilk and public.uyesi_mi(p_oda) group by s.kisi, s.gun $$;

-- Açılan kapılar: giriş yapmayan hiçbir şeye ulaşamaz
revoke all on public.profil, public.kayit, public.seans, public.oda, public.uye from anon, authenticated;
grant select, insert, update on public.profil, public.kayit to authenticated;
grant select, insert on public.seans to authenticated;
grant select on public.oda, public.uye to authenticated;
revoke all on function public.uyesi_mi(uuid), public.oda_arkadasi(uuid), public.oda_kur(text,text), public.oda_gir(text), public.oda_ozet(uuid,date) from public, anon;
grant execute on function public.uyesi_mi(uuid), public.oda_arkadasi(uuid), public.oda_kur(text,text), public.oda_gir(text), public.oda_ozet(uuid,date) to authenticated;
