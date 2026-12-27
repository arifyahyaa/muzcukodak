-- Muzcuk Odak, 2. adım: aynı odada gerçekten beraber çalışmak, davet, dolap notları.
-- 1-kurulum.sql'den sonra SQL Editor'e yapıştırıp Run de. Tekrar çalıştırmak zarar vermez.

-- Kim şu an çalışıyor (tek başına olanlar dahil)
create table if not exists public.canli (
  kisi uuid primary key references auth.users(id) on delete cascade,
  son timestamptz not null
);
-- Ortak seans. bas boşsa diğerinin katılması bekleniyor
create table if not exists public.ortak (
  id uuid primary key default gen_random_uuid(),
  oda uuid not null references public.oda(id) on delete cascade,
  kuran uuid not null references auth.users(id) on delete cascade,
  dk int not null check (dk between 10 and 180),
  cicek text not null check (char_length(cicek) <= 16),
  gun date not null,
  olus timestamptz not null default now(),
  bas timestamptz, son timestamptz,
  iptal boolean not null default false
);
create index if not exists ortak_oda on public.ortak (oda, olus desc);
create table if not exists public.ortak_kisi (
  ortak uuid not null references public.ortak(id) on delete cascade,
  kisi uuid not null references auth.users(id) on delete cascade,
  durum text not null default 'calisiyor' check (durum in ('calisiyor','birakti','bitti')),
  tepki int not null default 0 check (tepki between 0 and 2),
  dk int not null default 0,
  gor timestamptz not null default now(),                       -- uygulamada en son görüldüğü an
  primary key (ortak, kisi)
);
create index if not exists ortak_kisi_kisi on public.ortak_kisi (kisi);
-- Dolaptaki süs, not ve fotoğraflar. sahip boşsa ikimizin ortak dolabı
create table if not exists public.parca (
  id uuid primary key default gen_random_uuid(),
  oda uuid not null references public.oda(id) on delete cascade,
  sahip uuid references auth.users(id) on delete cascade,
  kim uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tur text not null check (char_length(tur) <= 12),
  x real not null check (x between 0 and 100), y real not null check (y between 0 and 100),
  yazi text check (char_length(yazi) <= 70),
  foto text check (char_length(foto) <= 90000 and foto like 'data:image/jpeg;base64,%'),
  gun date not null default current_date,
  olus timestamptz not null default now()
);
create index if not exists parca_oda on public.parca (oda);

create or replace function public.dolap_olur(p_oda uuid, p_sahip uuid, p_tur text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.oda d where d.id = p_oda and public.uyesi_mi(d.id) and case when d.tur = 'cift' then p_sahip is null
    else p_sahip is not null and exists (select 1 from public.uye u where u.oda = d.id and u.kisi = p_sahip) and (p_sahip = auth.uid() or p_tur in ('not','kalp')) end)
    and (select count(*) from public.parca p where p.oda = p_oda and p.sahip is not distinct from p_sahip) < 80 $$;
create or replace function public.dolap_benim(p_oda uuid, p_sahip uuid, p_kim uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select public.uyesi_mi(p_oda) and (p_sahip is null or p_sahip = auth.uid() or p_kim = auth.uid()) $$;

alter table public.canli enable row level security;
alter table public.ortak enable row level security;
alter table public.ortak_kisi enable row level security;
alter table public.parca enable row level security;
drop policy if exists canli_benim on public.canli;  create policy canli_benim on public.canli for all to authenticated using (kisi = (select auth.uid())) with check (kisi = (select auth.uid()));
drop policy if exists parca_gor on public.parca;    create policy parca_gor on public.parca for select to authenticated using (public.uyesi_mi(oda));
drop policy if exists parca_ekle on public.parca;   create policy parca_ekle on public.parca for insert to authenticated with check (kim = (select auth.uid()) and public.dolap_olur(oda, sahip, tur));
drop policy if exists parca_oynat on public.parca;  create policy parca_oynat on public.parca for update to authenticated using (public.dolap_benim(oda, sahip, kim)) with check (public.dolap_benim(oda, sahip, kim));
drop policy if exists parca_sil on public.parca;    create policy parca_sil on public.parca for delete to authenticated using (public.dolap_benim(oda, sahip, kim));

-- Kodla gir: ikisi de ayrı ayrı oda kurduysa, tek kişilik boş oda silinip diğerine geçilir
create or replace function public.oda_gir(p_kod text) returns public.oda language plpgsql security definer set search_path = '' as $$
declare o public.oda; ben uuid := auth.uid();
begin
  if ben is null then raise exception 'giris_yok'; end if;
  perform pg_advisory_xact_lock(hashtextextended(ben::text, 0));
  select * into o from public.oda where kod = upper(trim(p_kod)) for update;
  if not found then raise exception 'kod_yok'; end if;
  if exists (select 1 from public.uye where oda = o.id and kisi = ben) then return o; end if;
  if (select count(*) from public.uye where oda = o.id) >= (case o.tur when 'cift' then 2 else 10 end) then raise exception 'oda_dolu'; end if;
  if o.tur = 'cift' then
    delete from public.oda d where d.tur = 'cift' and exists (select 1 from public.uye u where u.oda = d.id and u.kisi = ben)
      and (select count(*) from public.uye u where u.oda = d.id) = 1 and not exists (select 1 from public.ortak t where t.oda = d.id and t.bas is not null);
  end if;
  if (select count(*) from public.uye u join public.oda d on d.id = u.oda where u.kisi = ben and d.tur = o.tur) >= (case o.tur when 'cift' then 1 else 5 end) then raise exception 'oda_siniri'; end if;
  insert into public.uye (oda, kisi) values (o.id, ben); return o;
end $$;
-- Gruptan ayrıl (ikimizin odası kalıcıdır)
create or replace function public.gruptan_ayril(p_oda uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.oda where id = p_oda and tur = 'grup') or not public.uyesi_mi(p_oda) then raise exception 'oda_yok'; end if;
  delete from public.parca where oda = p_oda and sahip = auth.uid(); delete from public.uye where oda = p_oda and kisi = auth.uid();
end $$;

-- Süren ya da bekleyen ortak seans
create or replace function public.acik_ortak(p_oda uuid) returns public.ortak language sql stable security definer set search_path = '' as $$
  select o.* from public.ortak o where o.oda = p_oda and not o.iptal and ((o.bas is null and o.olus > now() - interval '15 minutes') or o.son > now()) order by o.olus desc limit 1 $$;
create or replace function public.ortak_json(o public.ortak) returns jsonb language sql stable security definer set search_path = '' as $$
  select case when o.id is null then null else jsonb_build_object('id', o.id, 'dk', o.dk, 'cicek', o.cicek, 'bas', o.bas, 'son', o.son, 'kuran', o.kuran, 'simdi', now(),
    'kisiler', coalesce((select jsonb_agg(jsonb_build_object('id', k.kisi, 'durum', k.durum, 'tepki', k.tepki, 'dk', k.dk, 'once', extract(epoch from now() - k.gor)::int)) from public.ortak_kisi k where k.ortak = o.id), '[]'::jsonb)) end $$;

-- Beraber başla ya da süren/bekleyen seansa katıl. İkimiz'de diğeri katılınca, grupta hemen başlar
create or replace function public.ortak_basla(p_oda uuid, p_dk int, p_cicek text, p_gun date) returns jsonb language plpgsql security definer set search_path = '' as $$
declare d public.oda; o public.ortak; ben uuid := auth.uid(); kalan int;
begin
  if not public.uyesi_mi(p_oda) then raise exception 'oda_yok'; end if;
  select * into d from public.oda where id = p_oda for update;
  select * into o from public.acik_ortak(p_oda);
  if o.id is null then
    if d.tur = 'cift' and (select count(*) from public.uye where oda = p_oda) < 2 then raise exception 'yalniz'; end if;
    insert into public.ortak (oda, kuran, dk, cicek, gun, bas, son) values (p_oda, ben, p_dk, p_cicek, p_gun, case when d.tur = 'grup' then now() end, case when d.tur = 'grup' then now() + make_interval(mins => p_dk) end) returning * into o;
    insert into public.ortak_kisi (ortak, kisi, dk) values (o.id, ben, p_dk);
  elsif d.tur = 'cift' then
    if o.bas is null and o.kuran <> ben then
      update public.ortak set bas = now(), son = now() + make_interval(mins => dk) where id = o.id returning * into o;
      insert into public.ortak_kisi (ortak, kisi, dk) values (o.id, ben, o.dk) on conflict (ortak, kisi) do update set durum = 'calisiyor', gor = now();
      update public.ortak_kisi set gor = now() where ortak = o.id;
    elsif exists (select 1 from public.ortak_kisi where ortak = o.id and kisi = ben and durum <> 'calisiyor') then raise exception 'suruyor'; end if;
  else
    kalan := floor(extract(epoch from o.son - now()) / 60);
    if not exists (select 1 from public.ortak_kisi where ortak = o.id and kisi = ben and durum = 'calisiyor') then
      if kalan < 5 then raise exception 'bitmek_uzere'; end if;
      insert into public.ortak_kisi (ortak, kisi, dk) values (o.id, ben, kalan) on conflict (ortak, kisi) do update set durum = 'calisiyor', dk = kalan, gor = now();
    end if;
  end if;
  return public.ortak_json(o);
end $$;
create or replace function public.ortak_vazgec(p_id uuid) returns void language sql security definer set search_path = '' as $$
  update public.ortak set iptal = true where id = p_id and kuran = auth.uid() and bas is null $$;
create or replace function public.ortak_birak(p_id uuid, p_tepki int) returns void language sql security definer set search_path = '' as $$
  update public.ortak_kisi set durum = 'birakti', tepki = p_tepki, gor = now() where ortak = p_id and kisi = auth.uid() and durum = 'calisiyor' $$;
create or replace function public.ortak_bitir(p_id uuid) returns void language sql security definer set search_path = '' as $$
  update public.ortak_kisi k set durum = 'bitti', gor = now() from public.ortak o where o.id = p_id and k.ortak = o.id and k.kisi = auth.uid() and k.durum = 'calisiyor' and now() >= o.son - interval '30 seconds' $$;

-- Odanın o anki hâli: kim var, bugün ne kadar çalıştı, kim çalışıyor, ortak seans. Çağıran "buradayım" demiş olur
create or replace function public.oda_durum(p_oda uuid, p_gun date) returns jsonb language plpgsql security definer set search_path = '' as $$
declare o public.ortak; sonuc jsonb;
begin
  if not public.uyesi_mi(p_oda) then raise exception 'oda_yok'; end if;
  select * into o from public.acik_ortak(p_oda);
  if o.id is null then select * into o from public.ortak t where t.oda = p_oda and not t.iptal and t.son > now() - interval '3 minutes' order by t.olus desc limit 1; end if;
  update public.ortak_kisi set gor = now() where ortak = o.id and kisi = auth.uid();
  select jsonb_build_object('oda', jsonb_build_object('id', d.id, 'tur', d.tur, 'ad', d.ad, 'kod', d.kod, 'bas', d.bas), 'ortak', public.ortak_json(o),
    'uye', (select jsonb_agg(jsonb_build_object('id', u.kisi, 'ad', coalesce(p.ad, 'Maymun'), 'kurk', coalesce(p.kurk, 'kahve'), 'goz', coalesce(p.goz, 'kahve'), 'ek', coalesce(p.ek, ''),
        'dk', coalesce((select sum(s.dk) from public.seans s where s.kisi = u.kisi and s.gun = p_gun), 0), 'calisiyor', exists (select 1 from public.canli c where c.kisi = u.kisi and c.son > now()),
        'kus', coalesce((select k.durum = 'birakti' from public.ortak_kisi k join public.ortak t on t.id = k.ortak where k.kisi = u.kisi and t.oda = p_oda and t.gun = p_gun order by t.olus desc limit 1), false)) order by u.katildi)
      from public.uye u left join public.profil p on p.id = u.kisi where u.oda = p_oda)) into sonuc from public.oda d where d.id = p_oda;
  return sonuc;
end $$;
-- Beraber bitirilenler: ortak bahçenin çiçekleri
create or replace function public.oda_gecmis(p_oda uuid) returns table (gun date, dk int, cicek text) language sql stable security definer set search_path = '' as $$
  select o.gun, o.dk, o.cicek from public.ortak o where o.oda = p_oda and public.uyesi_mi(p_oda) and (select count(*) from public.ortak_kisi k where k.ortak = o.id and k.durum = 'bitti') >= 2 order by o.olus limit 5000 $$;
-- Odalarımda beni bekleyen var mı
create or replace function public.davetlerim() returns table (id uuid, tur text, ad text, dk int) language sql stable security definer set search_path = '' as $$
  select o.id, d.tur, coalesce(p.ad, 'Maymun'), o.dk from public.uye u join public.oda d on d.id = u.oda join public.ortak o on o.oda = d.id left join public.profil p on p.id = o.kuran
  where u.kisi = auth.uid() and not o.iptal and o.kuran <> auth.uid() and not exists (select 1 from public.ortak_kisi k where k.ortak = o.id and k.kisi = auth.uid())
    and ((o.bas is null and o.olus > now() - interval '15 minutes') or (d.tur = 'grup' and o.son > now() + interval '5 minutes' and o.olus > now() - interval '15 minutes')) order by o.olus desc limit 3 $$;

revoke all on public.canli, public.ortak, public.ortak_kisi, public.parca from anon, authenticated;
grant select, insert, update, delete on public.canli to authenticated;
grant select, insert, delete on public.parca to authenticated;
grant update (x, y) on public.parca to authenticated;
do $$ declare f text; begin
  foreach f in array array['oda_gir(text)','gruptan_ayril(uuid)','ortak_basla(uuid,int,text,date)','ortak_vazgec(uuid)','ortak_birak(uuid,int)','ortak_bitir(uuid)','oda_durum(uuid,date)','oda_gecmis(uuid)','davetlerim()','dolap_olur(uuid,uuid,text)','dolap_benim(uuid,uuid,uuid)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon'; execute 'grant execute on function public.' || f || ' to authenticated'; end loop;
  foreach f in array array['acik_ortak(uuid)','ortak_json(public.ortak)'] loop execute 'revoke all on function public.' || f || ' from public, anon, authenticated'; end loop;
end $$;
