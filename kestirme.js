/* KESTIRME: iPhone ve iPad'de uygulama engellemeyi adım adım kurdurur.
   Kestirmeler uygulaması, seçilen uygulama açılınca kişinin adresine sorar; seans sürüyorsa bekle.html açılır (supabase/3-nobet.sql).
   Kaldığı adımı hatırlar, çünkü kurarken iki uygulama arasında gidip gelinir. */
{
const $ = i => document.getElementById(i), O = () => window.OYUN, B = () => window.BULUT, el = (...a) => O().el(...a);
const al = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
let adim = 0, adres = '', bekle = 0;
// Küçük ekran çizimleri: st satır, bak dokunulacak yer, d mavi alan
const y = (t, c = '') => el('span', {className:c, textContent:t}), st = (c, ...x) => el('div', {className:'st ' + c}, ...x), tel = (...x) => { const t = el('div', {className:'tel'}, ...x); t.setAttribute('aria-hidden', 'true'); return t; };
const kopyala = () => { const kutu = el('input', {type:'text', readOnly:true, value:adres, hidden:true}); kutu.setAttribute('aria-label', 'Sana özel adres'); const b = el('button', {type:'button', className:'ana ikinci', textContent:'Adresi kopyala', onclick:async () => { try { await navigator.clipboard.writeText(adres); b.textContent = 'Kopyalandı'; } catch (e) { kutu.hidden = false; kutu.focus(); kutu.setSelectionRange(0, 999); b.textContent = 'Alttakini kopyala'; } }}); return [b, kutu]; };
const ac = () => el('a', {className:'ana ikinci', href:'shortcuts://', textContent:'Kestirmeler’i aç'});

const ADIM = [
  ['Yeni otomasyon aç', 'Kestirmeler’de Otomasyon’a, sonra + düğmesine dokun.', 'Automation → +', () => tel(st('bos', y('Otomasyon', 'b'), y('+', 'tus bak')), st('', y('Tüm Kestirmeler', 'm')), st('bak', y('Otomasyon', 'b'))), () => [ac()]],
  ['Uygulama’yı seç', 'Listeyi biraz kaydır, Uygulama satırına dokun.', 'App', () => tel(st('', y('Günün Saati', 'm')), st('', y('Alarm', 'm')), st('bak', y('Uygulama', 'b'), y('“Hava Durumu” açıldığında', 'm')))],
  ['Kapanacakları işaretle', 'Seç’e dokunup Instagram gibi uygulamaları işaretle. Açık ve Hemen Çalıştır seçili olsun, sonra Sonraki de.', 'Choose, Is Opened, Run Immediately, Next', () => tel(st('bos', y(''), y('Sonraki', 'tus bak')), st('', y('Uygulama'), y('Seç', 'tus bak')), st('', y('Açık'), y('✓', 'tus')), st('bak', y('Hemen Çalıştır'), y('✓', 'tus')))],
  ['Yeni Boş Otomasyon', 'Çıkan ekranda en üstteki Yeni Boş Otomasyon’a dokun.', 'New Blank Automation', () => tel(st('sol bak', y('+', 'tus'), y('Yeni Boş Otomasyon', 'b')), st('', y('Önerilenler', 'm')))],
  ['Adresini yapıştır', 'Önce adresi kopyala. Kestirmeler’de “URL içeriğini al” diye arat, ekle ve mavi URL yazısına yapıştır.', 'Get Contents of URL', () => tel(st('sol', y('⌕', 'm'), y('url içeriğini al')), st('', y('Şunun içeriğini al:'), y('URL', 'd bak'))), kopyala],
  ['Eğer’i ekle', '“Eğer” diye arat ve ekle. Koşula dokunup içeriyor’u seç, yanına bekle yaz.', 'If, contains', () => tel(st('', y('Eğer', 'b'), y('URL İçeriği', 'd'), y('içeriyor', 'd bak'), y('bekle', 'd bak')), st('', y('Aksi Hâlde', 'm')), st('', y('Son Eğer', 'm')))],
  ['Araya URL’leri Aç koy', '“URL’leri Aç” diye arat ve ekle. En alta gelirse basılı tutup Eğer’in hemen altına sürükle. Mavi alanda URL İçeriği yazsın, sonra Bitti de.', 'Open URLs, Done', () => tel(st('bos', y(''), y('Bitti', 'tus bak')), st('', y('Eğer', 'b'), y('URL İçeriği', 'd'), y('içeriyor', 'd'), y('bekle', 'd')), st('ic bak', y('Aç:'), y('URL İçeriği', 'd')), st('', y('Aksi Hâlde', 'm')), st('', y('Son Eğer', 'm')))],
  ['Deneyelim', '', '', null]
];

const kap = () => { clearInterval(bekle); $('kesD').close(); if (window.UYG) window.UYG.ciz(); };
const ust = () => el('div', {className:'kesU'}, el('span', {textContent:`${adim + 1} / ${ADIM.length}`}), el('button', {type:'button', className:'sade', textContent:'Kapat', onclick:kap}));
function git(n) { clearInterval(bekle); adim = Math.max(0, Math.min(ADIM.length - 1, n)); koy('muzcuk-adim', adim); ciz(); $('kesD').scrollTop = 0; }
function ciz() {
  const [b, ne, ing, res, ek] = ADIM[adim], son = adim === ADIM.length - 1, c = el('i'); c.style.width = (adim + 1) / ADIM.length * 100 + '%';
  const alt = (...x) => el('div', {className:'kesA'}, adim ? el('button', {type:'button', className:'ana ikinci', textContent:'Geri', onclick:() => git(adim - 1)}) : null, ...x), h = el('h2', {id:'kesBas', textContent:son && al('muzcuk-kestirme') ? 'Hazır' : b});
  $('kesI').replaceChildren(ust(), el('div', {className:'kesC'}, c), h, ...(son ? deneme(alt) : [el('p', {className:'ne', textContent:ne}), res(), el('p', {className:'ing', textContent:'İngilizce: ' + ing}), ...(ek ? ek() : []), alt(el('button', {type:'button', className:'ana', textContent:'Yaptım', onclick:() => git(adim + 1)}))]));
}
function deneme(alt) {
  if (al('muzcuk-kestirme')) { if (al('muzcuk-dene')) { koy('muzcuk-dene', null); B().dene(false); } const i = el('img', {className:'kesM', alt:''}); O().poziAl('sevin').then(u => { i.src = u; }); return [i, el('p', {className:'ne orta', textContent:'Engelleme çalışıyor. Seans başlatman yeterli.'}), el('button', {type:'button', className:'ana', textContent:'Bitti', onclick:kap}), tekrar(), yeni()]; }
  const t0 = +al('muzcuk-dene') || 0, kalan = () => Math.ceil((t0 + 120000 - Date.now()) / 1000);
  if (kalan() > 0) {
    const s = el('p', {className:'ne orta'}), yaz = () => { if (al('muzcuk-kestirme') || kalan() <= 0) return ciz(); s.textContent = `Şimdi seçtiğin uygulamalardan birini aç. ${kalan()} saniyen var.`; }; clearInterval(bekle); bekle = setInterval(yaz, 1000); setTimeout(yaz, 0);
    return [s, el('p', {className:'orta sonuk', textContent:'İzin sorarsa izin ver. Maymun çıktıysa kurulum tamam.'}), alt(el('button', {type:'button', className:'ana', textContent:'Maymun çıktı', onclick:() => { koy('muzcuk-kestirme', '1'); ciz(); }})), sorun()];
  }
  const b = el('button', {type:'button', className:'ana', textContent:'Denemeyi başlat', onclick:async () => { b.disabled = true; const ok = await B().dene(true).catch(() => false); b.disabled = false; if (!ok) { b.textContent = 'Bağlanamadı, tekrar dene'; return; } koy('muzcuk-dene', Date.now()); ciz(); }});
  return [el('p', {className:'ne', textContent:'Seans başlatmana gerek yok. Düğmeye basınca iki dakikalık bir deneme açılır.'}), alt(b), t0 ? sorun(true) : null].filter(Boolean);
}
const sorun = open => el('details', {open:!!open}, el('summary', {textContent:'Maymun çıkmadı mı?'}), el('ul', {}, ...[['Uygulama normal açılıyorsa: içeriyor’un yanında küçük harfle bekle yazmalı.', 5], ['Hiçbir şey olmuyorsa: Hemen Çalıştır seçili olmalı.', 2], ['Boş ya da yanlış sayfa açılıyorsa: URL’leri Aç’ın içinde URL İçeriği yazmalı.', 6], ['Hata yazıyorsa: adresi yeniden kopyalayıp yapıştır.', 4]].map(([t, n]) => el('li', {}, t + ' ', el('button', {type:'button', className:'sade bag', textContent:'Adıma git', onclick:() => git(n)})))));
const tekrar = () => el('button', {type:'button', className:'sade', textContent:'Adımlara baştan bak', onclick:() => { koy('muzcuk-kestirme', null); git(0); }});
const yeni = () => el('button', {type:'button', className:'sade', textContent:'Adresimi değiştir', onclick:async e => { e.target.disabled = true; try { await hazirla(true); koy('muzcuk-kestirme', null); git(4); } catch (x) { e.target.disabled = false; } }});
async function hazirla(degis) { const kod = await B().rpc('nobet_kodum', degis ? {p_yeni:true} : {}); adres = B().adres + '/rest/v1/rpc/nobet?p_kod=' + kod + '&apikey=' + B().anahtar; }
async function basla() {
  const d = $('kesD'), tek = (...x) => $('kesI').replaceChildren(el('div', {className:'kesU'}, el('span'), el('button', {type:'button', className:'sade', textContent:'Kapat', onclick:kap})), el('h2', {id:'kesBas', textContent:'Uygulama engelleme'}), ...x);
  $('ayarD').close(); d.addEventListener('close', () => clearInterval(bekle), {once:true}); d.showModal();
  if (!B() || !B().kisi()) return tek(el('p', {className:'ne', textContent:'Önce Google ile giriş yap. Telefonun, seansının sürdüğünü hesabından öğrenir.'}), el('button', {type:'button', className:'ana', textContent:'Google ile giriş yap', onclick:() => B() && B().gir()}));
  tek(el('p', {className:'ne', textContent:'Hazırlanıyor'}));
  try { await hazirla(); } catch (e) { return tek(el('p', {className:'ne', textContent:e && e.code === 'PGRST202' ? 'Veritabanının 3. adımı eksik.' : 'Şu an bağlanamadı.'}), el('button', {type:'button', className:'ana', textContent:'Tekrar dene', onclick:() => { d.close(); basla(); }})); }
  git(al('muzcuk-kestirme') ? ADIM.length - 1 : +al('muzcuk-adim') || 0);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('kesD').open && adres && adim === ADIM.length - 1) ciz(); });
window.KESTIRME = {ac:basla, kurulu:() => !!al('muzcuk-kestirme')};
}
