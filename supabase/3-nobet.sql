-- Muzcuk Odak, 3. adım: iPhone ve iPad'de uygulama engelleme
-- Kestirmeler uygulaması giriş yapamaz. Onun yerine kişiye özel, tahmin edilemez bir kod kullanır.
-- Kodla yalnızca "şu an seans sürüyor mu" sorulabilir; not, süre geçmişi ya da oda görünmez. Tekrar çalıştırmak zarar vermez.
create table if not exists public.nobet_kod (
  kisi uuid primary key references auth.users(id) on delete cascade,
  kod text not null unique default replace(gen_random_uuid()::text, '-', '')
);
alter table public.nobet_kod enable row level security;
revoke all on public.nobet_kod from anon, authenticated;

-- Kestirmeler düz yazı bekler: bu tip, cevabın JSON yerine olduğu gibi gitmesini sağlar
do $$ begin create domain public."*/*" as bytea; exception when duplicate_object then null; end $$;

-- Kendi kodum (ilk istekte oluşur, p_yeni ile değişir ve eskisi çalışmaz olur)
create or replace function public.nobet_kodum(p_yeni boolean default false) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare v text;
begin
  if auth.uid() is null then raise exception 'giris_yok'; end if;
  insert into public.nobet_kod(kisi) values (auth.uid()) on conflict (kisi) do nothing;
  if p_yeni then update public.nobet_kod set kod = replace(gen_random_uuid()::text, '-', '') where kisi = auth.uid(); end if;
  select kod into v from public.nobet_kod where kisi = auth.uid(); return v;
end $$;

-- Kestirme bunu sorar: seans sürüyorsa bekleme sayfasının adresi, yoksa "serbest"
create or replace function public.nobet(p_kod text) returns public."*/*"
language plpgsql stable security definer set search_path = '' as $$
declare v boolean;
begin
  perform set_config('response.headers', '[{"Content-Type":"text/plain; charset=utf-8"},{"Cache-Control":"no-store"}]', true);
  select exists (select 1 from public.nobet_kod n join public.canli c on c.kisi = n.kisi where n.kod = p_kod and c.son > now()) into v;
  return convert_to(case when v then 'https://arifyahyaa.github.io/muzcukodak/bekle.html#' || p_kod else 'serbest' end, 'UTF8');
end $$;

-- Bekleme sayfası bunu sorar: kalan saniye ve maymunun görünüşü
create or replace function public.nobet_bak(p_kod text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('kalan', ceil(extract(epoch from c.son - now()))::int, 'ad', coalesce(p.ad, 'Maymun'), 'kurk', p.kurk, 'goz', p.goz, 'ek', p.ek)
  from public.nobet_kod n join public.canli c on c.kisi = n.kisi left join public.profil p on p.id = n.kisi
  where n.kod = p_kod and c.son > now()
$$;

revoke all on function public.nobet_kodum(boolean), public.nobet(text), public.nobet_bak(text) from public, anon, authenticated;
grant execute on function public.nobet_kodum(boolean) to authenticated;
grant execute on function public.nobet(text), public.nobet_bak(text) to anon, authenticated;
notify pgrst, 'reload schema';
