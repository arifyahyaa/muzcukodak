-- Muzcuk Odak, 4. adım: bildirimler (seans bitti, biri seni bekliyor, beklediğin geldi)
-- Bildirim boş gider, yazısını telefon buradan alır. Böylece Apple ve Google yazıyı görmez.
-- Gizli anahtar burada üretilir ve buradan çıkmaz. Tekrar çalıştırmak zarar vermez.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists http with schema extensions;
create schema if not exists bildirim;
revoke all on schema bildirim from public, anon, authenticated;

create table if not exists bildirim.anahtar (tek boolean primary key default true check (tek), gizli numeric not null, acik bytea not null);
create table if not exists bildirim.jeton (sunucu text primary key, jeton text not null, bitis timestamptz not null);
create table if not exists bildirim.cihaz (
  id uuid primary key default gen_random_uuid(),
  kisi uuid not null references auth.users(id) on delete cascade,
  adres text not null unique check (char_length(adres) <= 1000 and adres ~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'),
  kod text not null unique default replace(gen_random_uuid()::text, '-', ''),
  bitis boolean not null default true,   -- seans bitti haberi de gitsin mi (Android'de uygulamanın kendisi veriyor)
  ekle timestamptz not null default now(),
  sonuc int                              -- son gönderimin cevabı: 201 iyi
);
create index if not exists cihaz_kisi on bildirim.cihaz (kisi);
create table if not exists bildirim.mesaj (
  id bigint generated always as identity primary key,
  kisi uuid not null references auth.users(id) on delete cascade,
  tur text not null, baslik text not null, yazi text not null,
  ortak uuid, olus timestamptz not null default now(), gitti timestamptz
);
create index if not exists mesaj_kisi on bildirim.mesaj (kisi, olus desc);
create index if not exists mesaj_bekleyen on bildirim.mesaj (id) where gitti is null;
revoke all on all tables in schema bildirim from public, anon, authenticated;

/* ---------- imza: ES256 (P-256) ---------- */
create or replace function bildirim.sayi(b bytea) returns numeric language plpgsql immutable set search_path = '' as $$
declare n numeric := 0; begin for i in 0..length(b) - 1 loop n := n * 256 + get_byte(b, i); end loop; return n; end $$;
create or replace function bildirim.bayt(n numeric) returns bytea language plpgsql immutable set search_path = '' as $$
declare b bytea := decode(repeat('00', 32), 'hex'); begin for i in reverse 31..0 loop b := set_byte(b, i, mod(n, 256)::int); n := div(n, 256); end loop; return b; end $$;
create or replace function bildirim.b64(b bytea) returns text language sql immutable set search_path = '' as $$
  select rtrim(translate(encode(b, 'base64'), E'+/\n', '-_'), '=') $$;
create or replace function bildirim.ters(a numeric, m numeric) returns numeric language plpgsql immutable set search_path = '' as $$
declare r0 numeric := m; r1 numeric := mod(a, m); t0 numeric := 0; t1 numeric := 1; q numeric; x numeric;
begin while r1 <> 0 loop q := div(r0, r1); x := r0 - q * r1; r0 := r1; r1 := x; x := t0 - q * t1; t0 := t1; t1 := x; end loop; return mod(mod(t0, m) + m, m); end $$;
-- k * G
create or replace function bildirim.carp(k numeric, out x numeric, out y numeric) language plpgsql immutable set search_path = '' as $$
declare
  p constant numeric := 115792089210356248762697446949407573530086143415290314195533631308867097853951;
  gx constant numeric := 48439561293906451759052585252797914202762949526041747995844080717082404635286;
  gy constant numeric := 36134250956749795798585127919587881956611106672985015071877198253568414405109;
  b bytea := bildirim.bayt(k); a numeric; c numeric; z numeric := 0; d numeric; g numeric; e numeric; f numeric; h numeric; r numeric; v numeric; h3 numeric;
begin
  for i in 0..255 loop
    if z <> 0 then
      d := mod(z * z, p); g := mod(c * c, p); e := mod(a * g, p); f := mod(3 * mod(a - d + p, p) * (a + d), p);
      z := mod((c + z) * (c + z) - g - d + 2 * p, p); a := mod(f * f - 8 * e + 8 * p, p); c := mod(f * mod(4 * e - a + p, p) - 8 * mod(g * g, p) + 8 * p, p);
    end if;
    if (get_byte(b, i / 8) >> (7 - i % 8)) & 1 = 1 then
      if z = 0 then a := gx; c := gy; z := 1;
      else
        d := mod(z * z, p); h := mod(gx * d - a + p, p); r := mod(gy * mod(z * d, p) - c + p, p); e := mod(h * h, p); h3 := mod(h * e, p); v := mod(a * e, p);
        a := mod(r * r - h3 - 2 * v + 3 * p, p); c := mod(r * mod(v - a + p, p) - c * h3 + p * p, p); z := mod(z * h, p);
      end if;
    end if;
  end loop;
  d := bildirim.ters(z, p); e := mod(d * d, p); x := mod(a * e, p); y := mod(c * mod(e * d, p), p);
end $$;
create or replace function bildirim.imzala(p_yazi text) returns bytea language plpgsql volatile set search_path = '' as $$
declare n constant numeric := 115792089210356248762697446949407573529996955224135760342422259061068512044369; d numeric; o bytea := sha256(convert_to(p_yazi, 'UTF8')); k numeric; r numeric; s numeric;
begin
  select gizli into d from bildirim.anahtar;
  loop
    k := mod(bildirim.sayi(sha256(bildirim.bayt(d) || o || convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8'))), n); continue when k = 0;
    r := mod((bildirim.carp(k)).x, n); s := mod(bildirim.ters(k, n) * mod(bildirim.sayi(o) + r * d, n), n); exit when r <> 0 and s <> 0;
  end loop;
  return bildirim.bayt(r) || bildirim.bayt(s);
end $$;
do $$ declare g numeric; q record; begin
  if not exists (select 1 from bildirim.anahtar) then
    g := mod(bildirim.sayi(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text || gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8'))), 115792089210356248762697446949407573529996955224135760342422259061068512044368) + 1;
    select * into q from bildirim.carp(g); insert into bildirim.anahtar(gizli, acik) values (g, '\x04'::bytea || bildirim.bayt(q.x) || bildirim.bayt(q.y));
  end if;
end $$;
-- Her bildirim sunucusu için 12 saatlik jeton
create or replace function bildirim.jeton_al(p_sunucu text) returns text language plpgsql volatile set search_path = '' as $$
declare v text; t timestamptz := now() + interval '12 hours'; g text;
begin
  select jeton into v from bildirim.jeton where sunucu = p_sunucu and bitis > now() + interval '1 hour'; if v is not null then return v; end if;
  g := bildirim.b64(convert_to('{"typ":"JWT","alg":"ES256"}', 'UTF8')) || '.' || bildirim.b64(convert_to(json_build_object('aud', p_sunucu, 'exp', floor(extract(epoch from t))::bigint, 'sub', 'https://arifyahyaa.github.io/muzcukodak/')::text, 'UTF8'));
  v := g || '.' || bildirim.b64(bildirim.imzala(g));
  insert into bildirim.jeton values (p_sunucu, v, t) on conflict (sunucu) do update set jeton = excluded.jeton, bitis = excluded.bitis; return v;
end $$;

/* ---------- ne zaman haber verilir ---------- */
-- Seans bitti: canli satırı süresi dolduğu hâlde duruyorsa kişi uygulamada değildir. İki dakikalık kurulum denemesi sayılmaz
alter table public.canli add column if not exists bildir boolean not null default false;
create or replace function bildirim.canli_degisti() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.son = old.son then new.bildir := old.bildir; else new.bildir := new.son > now() + interval '130 seconds'; end if; return new;
end $$;
drop trigger if exists canli_bildir on public.canli;
create trigger canli_bildir before insert or update of son on public.canli for each row execute function bildirim.canli_degisti();

create or replace function bildirim.ortak_degisti() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.bas is null then -- ikinizin odasında biri başlattı, diğeri bekleniyor
      insert into bildirim.mesaj(kisi, tur, baslik, yazi, ortak)
      select u.kisi, 'bekliyor', coalesce(p.ad, 'Maymun') || ' seni bekliyor', new.dk || ' dakika beraber çalışalım mı?', new.id from public.uye u left join public.profil p on p.id = new.kuran
      where u.oda = new.oda and u.kisi <> new.kuran and not exists (select 1 from public.canli c where c.kisi = u.kisi and c.son > now())
        and not exists (select 1 from bildirim.mesaj m where m.kisi = u.kisi and m.tur = 'bekliyor' and m.olus > now() - interval '1 minute');
    end if;
  elsif old.bas is null and new.bas is not null then -- beklenen geldi; bekleyen uygulamadaysa zaten görüyor
    insert into bildirim.mesaj(kisi, tur, baslik, yazi, ortak)
    select new.kuran, 'geldi', coalesce((select p.ad from public.uye u join public.profil p on p.id = u.kisi where u.oda = new.oda and u.kisi <> new.kuran limit 1), 'Maymun') || ' geldi', new.dk || ' dakikalık seansınız başladı.', new.id
    from public.ortak_kisi k where k.ortak = new.id and k.kisi = new.kuran and k.gor < now() - interval '10 seconds';
  end if;
  return null;
end $$;
drop trigger if exists ortak_bildir on public.ortak;
create trigger ortak_bildir after insert or update of bas on public.ortak for each row execute function bildirim.ortak_degisti();

/* ---------- gönderme ---------- */
-- Ara ara commit eder: telefon yazıyı sorduğunda mesaj görünür olmalı, bir cihazdaki hata diğerini bozmamalı
create or replace function bildirim.yolla(p_cihaz uuid) returns int language plpgsql volatile set search_path = '' as $$
declare a text; s text; r int; k text;
begin
  select adres into a from bildirim.cihaz where id = p_cihaz; if a is null then return null; end if;
  s := substring(a from '^https?://[^/]+'); select bildirim.b64(acik) into k from bildirim.anahtar;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '6000'); perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '3000');
  select status into r from extensions.http(('POST', a, array[extensions.http_header('Authorization', 'vapid t=' || bildirim.jeton_al(s) || ', k=' || k), extensions.http_header('TTL', '600'), extensions.http_header('Urgency', 'high')], 'application/octet-stream', '')::extensions.http_request);
  return r;
exception when others then raise warning 'bildirim: %', sqlerrm; return 0;
end $$;
create or replace procedure bildirim.calistir() language plpgsql as $$
declare m bildirim.mesaj; c uuid; r int;
begin
  if not pg_catalog.pg_try_advisory_lock(720415) then return; end if;
  with b as (update public.canli set bildir = false where bildir and son < pg_catalog.now() - interval '8 seconds' returning kisi, son)
  insert into bildirim.mesaj(kisi, tur, baslik, yazi) select kisi, 'bitti', 'Seans bitti', 'Çiçeğin hazır, gel bak.' from b where son > pg_catalog.now() - interval '10 minutes';
  commit;
  for i in 1..50 loop
    update bildirim.mesaj set gitti = pg_catalog.now() where id = (select id from bildirim.mesaj where gitti is null order by id limit 1) returning * into m;
    commit; exit when m.id is null;
    -- vazgeçilmiş ya da başlamış bekleyişe haber gitmesin
    continue when m.tur = 'bekliyor' and not exists (select 1 from public.ortak o where o.id = m.ortak and o.bas is null and not o.iptal);
    continue when m.olus < pg_catalog.now() - interval '10 minutes';
    for c in select pg_catalog.unnest(array(select id from bildirim.cihaz where kisi = m.kisi and (bitis or m.tur <> 'bitti'))) loop
      r := bildirim.yolla(c);
      if r in (404, 410) then delete from bildirim.cihaz where id = c; else update bildirim.cihaz set sonuc = r where id = c; end if; commit;
    end loop;
  end loop;
  perform pg_catalog.pg_advisory_unlock(720415);
end $$;

/* ---------- uygulamanın çağırdıkları ---------- */
create or replace function public.bildirim_anahtari() returns text language sql stable security definer set search_path = '' as $$ select bildirim.b64(acik) from bildirim.anahtar $$;
create or replace function public.bildirim_ac(p_adres text, p_bitis boolean default true) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v text;
begin
  if auth.uid() is null then raise exception 'giris_yok'; end if;
  insert into bildirim.cihaz(kisi, adres, bitis) values (auth.uid(), p_adres, p_bitis)
  on conflict (adres) do update set kod = case when bildirim.cihaz.kisi = excluded.kisi then bildirim.cihaz.kod else excluded.kod end, kisi = excluded.kisi, bitis = excluded.bitis, ekle = now() returning kod into v;
  delete from bildirim.cihaz where kisi = auth.uid() and id not in (select id from bildirim.cihaz where kisi = auth.uid() order by ekle desc limit 10);
  return v;
end $$;
create or replace function public.bildirim_kapat(p_adres text) returns void language sql volatile security definer set search_path = '' as $$ delete from bildirim.cihaz where adres = p_adres and kisi = auth.uid() $$;
create or replace function public.bildirim_dene() returns void language sql volatile security definer set search_path = '' as $$
  insert into bildirim.mesaj(kisi, tur, baslik, yazi) select auth.uid(), 'deneme', 'Bildirimler açık', 'Haberler buradan gelecek.' where auth.uid() is not null and not exists (select 1 from bildirim.mesaj where kisi = auth.uid() and tur = 'deneme' and olus > now() - interval '10 seconds') $$;
create or replace function public.bildirim_sonuc(p_adres text) returns int language sql stable security definer set search_path = '' as $$ select sonuc from bildirim.cihaz where adres = p_adres and kisi = auth.uid() $$;
-- Telefonun arka plandaki parçası giriş bilgisine ulaşamaz, cihaza özel kodla sorar
create or replace function public.bildirim_al(p_kod text) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('tur', m.tur, 'baslik', m.baslik, 'yazi', m.yazi) from bildirim.cihaz c join bildirim.mesaj m on m.kisi = c.kisi
  where c.kod = p_kod and m.gitti is not null and m.olus > now() - interval '15 minutes' and (c.bitis or m.tur <> 'bitti') order by m.id desc limit 1 $$;
revoke all on function public.bildirim_anahtari(), public.bildirim_ac(text, boolean), public.bildirim_kapat(text), public.bildirim_dene(), public.bildirim_sonuc(text), public.bildirim_al(text) from public, anon, authenticated;
grant execute on function public.bildirim_anahtari(), public.bildirim_ac(text, boolean), public.bildirim_kapat(text), public.bildirim_dene(), public.bildirim_sonuc(text) to authenticated;
grant execute on function public.bildirim_al(text) to anon, authenticated;

select cron.schedule('muzcuk-bildirim', '10 seconds', 'call bildirim.calistir()');
select cron.schedule('muzcuk-temizlik', '17 4 * * *', $$delete from bildirim.mesaj where olus < now() - interval '1 day'; delete from cron.job_run_details where end_time < now() - interval '1 day'$$);
notify pgrst, 'reload schema';
