/* KESTIRME: iPhone ve iPad'de uygulama engellemeyi adım adım kurdurur.
   Kestirme hazır dosya olarak eklenir (kestirme/), kullanıcı yalnızca adresini yapıştırır ve uygulamaları seçer.
   Kestirmeler uygulaması, seçilen uygulama açılınca kişinin adresine sorar; seans sürüyorsa bekle.html açılır (supabase/3-nobet.sql).
   Kaldığı adımı hatırlar, çünkü kurarken iki uygulama arasında gidip gelinir. */
{
const $ = i => document.getElementById(i), O = () => window.OYUN, B = () => window.BULUT, el = (...a) => O().el(...a);
const al = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
// Kurulum hesaba da yazılır: ana ekrandaki uygulama ile Safari ayrı kayıt tutar, ikisi de bilsin
const tip = /iPhone/.test(navigator.userAgent) ? 'iPhone' : 'iPad', isaret = v => { koy('muzcuk-kestirme', v ? '1' : null); const o = O(); if (!o || o.s.kes.includes(tip) === v) return; o.s.kes = v ? [...o.s.kes, tip] : o.s.kes.filter(x => x !== tip); o.kaydet(); }, kurulu = () => !!al('muzcuk-kestirme') || !!(O() && O().s.kes && O().s.kes.includes(tip));
let adim = 0, adres = '', bekle = 0;
const kopyala = () => { const kutu = el('input', {type:'text', readOnly:true, value:adres, hidden:true}); kutu.setAttribute('aria-label', 'Sana özel adres'); const b = el('button', {type:'button', className:'ana ikinci', textContent:'Adresi kopyala', onclick:async () => { try { await navigator.clipboard.writeText(adres); b.textContent = 'Kopyalandı'; } catch (e) { kutu.hidden = false; kutu.focus(); kutu.setSelectionRange(0, 999); b.textContent = 'Alttakini kopyala'; } }}); return [b, kutu]; };
const ekle = (dosya, yazi, c = 'ana ikinci') => el('a', {className:c, href:'kestirme/' + dosya + '.shortcut', download:'Maymun Nöbeti.shortcut', textContent:yazi});
const liste = (...x) => el('ol', {}, ...x.map(t => el('li', {textContent:t})));

const ADIM = [
  ['Adresini kopyala', 'Kestirmeyi eklerken bunu yapıştıracaksın.', kopyala],
  ['Kestirmeyi ekle', '', () => [ekle('maymun-nobeti', 'Kestirmeyi ekle'), liste('Dosya inince üstüne dokun, Kestirmeler açılır.', 'Adresi sorunca yapıştır.', 'Otomasyon görünürse açık olsun, kapanacak uygulamaları seç.', 'Ekle düğmesine dokun.')]],
  ['Deneyelim', '']
];

const kap = () => { clearInterval(bekle); $('kesD').close(); if (window.UYG) window.UYG.ciz(); };
const ust = () => el('div', {className:'kesU'}, el('span', {textContent:`${adim + 1} / ${ADIM.length}`}), el('button', {type:'button', className:'sade', textContent:'Kapat', onclick:kap}));
function git(n) { clearInterval(bekle); adim = Math.max(0, Math.min(ADIM.length - 1, n)); koy('muzcuk-adim3', adim); ciz(); $('kesD').scrollTop = 0; }
function ciz() {
  const [b, ne, ek] = ADIM[adim], son = adim === ADIM.length - 1, c = el('i'); c.style.width = (adim + 1) / ADIM.length * 100 + '%';
  const alt = (...x) => el('div', {className:'kesA'}, adim ? el('button', {type:'button', className:'ana ikinci', textContent:'Geri', onclick:() => git(adim - 1)}) : null, ...x), h = el('h2', {id:'kesBas', textContent:son && kurulu() ? 'Hazır' : b});
  $('kesI').replaceChildren(ust(), el('div', {className:'kesC'}, c), h, ...(son ? deneme(alt) : [ne ? el('p', {className:'ne', textContent:ne}) : null, ...ek(), alt(el('button', {type:'button', className:'ana', textContent:'Yaptım', onclick:() => git(adim + 1)}))].filter(Boolean)));
}
function deneme(alt) {
  if (kurulu()) { if (al('muzcuk-dene')) { koy('muzcuk-dene', null); B().dene(false); } const i = el('img', {className:'kesM', alt:''}); O().poziAl('sevin').then(u => { i.src = u; }); return [i, el('p', {className:'ne orta', textContent:'Engelleme çalışıyor. Seansta Notlar gibi uygulamalara geçebilirsin, sadece seçtiklerinde maymun çıkar.'}), el('button', {type:'button', className:'ana', textContent:'Bitti', onclick:kap}), tekrar(), yeni()]; }
  const t0 = +al('muzcuk-dene') || 0, kalan = () => Math.ceil((t0 + 120000 - Date.now()) / 1000);
  if (kalan() > 0) {
    const s = el('p', {className:'ne orta'}), yaz = () => { if (kurulu() || kalan() <= 0) return ciz(); s.textContent = `Şimdi seçtiğin uygulamalardan birini aç. ${kalan()} saniyen var.`; }; clearInterval(bekle); bekle = setInterval(yaz, 1000); setTimeout(yaz, 0);
    return [s, el('p', {className:'orta sonuk', textContent:'İzin sorarsa izin ver. Maymun çıktıysa kurulum tamam.'}), alt(el('button', {type:'button', className:'ana', textContent:'Maymun çıktı', onclick:() => { isaret(true); ciz(); }})), sorun()];
  }
  const b = el('button', {type:'button', className:'ana', textContent:'Denemeyi başlat', onclick:async () => { b.disabled = true; const ok = await B().dene(true).catch(() => false); b.disabled = false; if (!ok) { b.textContent = 'Bağlanamadı, tekrar dene'; return; } koy('muzcuk-dene', Date.now()); ciz(); }});
  return [el('p', {className:'ne', textContent:'Seans başlatmana gerek yok. Düğmeye basınca iki dakikalık bir deneme açılır.'}), alt(b), t0 ? sorun(true) : null].filter(Boolean);
}
const sorun = open => el('details', {open:!!open}, el('summary', {textContent:'Maymun çıkmadı mı?'}), el('div', {className:'liste'},
  el('p', {textContent:'Otomasyon gelmemiş olabilir. Kestirmeler’de Otomasyon bölümüne bak, yoksa şöyle ekle:'}),
  liste('Otomasyon’da + düğmesine, sonra Uygulama’ya dokun.', 'Kapanacak uygulamaları seç, Hemen Çalıştır’ı işaretle, Sonraki de.', 'Listeden Maymun Nöbeti’ni seç.'),
  el('p', {textContent:'Kestirme hiç eklenmediyse bu dosyayı dene:'}), ekle('maymun-nobeti-otomasyonsuz', 'Diğer dosyayı indir')));
const tekrar = () => el('button', {type:'button', className:'sade', textContent:'Adımlara baştan bak', onclick:() => { isaret(false); git(0); }});
const yeni = () => el('button', {type:'button', className:'sade', textContent:'Adresimi değiştir', onclick:async e => { e.target.disabled = true; try { await hazirla(true); isaret(false); git(0); } catch (x) { e.target.disabled = false; } }});
async function hazirla(degis) { const kod = await B().rpc('nobet_kodum', degis ? {p_yeni:true} : {}); adres = B().adres + '/rest/v1/rpc/nobet?p_kod=' + kod + '&apikey=' + B().anahtar; }
async function basla() {
  const d = $('kesD'), tek = (...x) => $('kesI').replaceChildren(el('div', {className:'kesU'}, el('span'), el('button', {type:'button', className:'sade', textContent:'Kapat', onclick:kap})), el('h2', {id:'kesBas', textContent:'Uygulama engelleme'}), ...x);
  $('ayarD').close(); d.addEventListener('close', () => clearInterval(bekle), {once:true}); d.showModal();
  if (!B() || !B().kisi()) return tek(el('p', {className:'ne', textContent:'Önce Google ile giriş yap. Telefonun, seansının sürdüğünü hesabından öğrenir.'}), el('button', {type:'button', className:'ana', textContent:'Google ile giriş yap', onclick:() => B() && B().gir()}));
  tek(el('p', {className:'ne', textContent:'Hazırlanıyor'}));
  try { await hazirla(); } catch (e) { return tek(el('p', {className:'ne', textContent:e && e.code === 'PGRST202' ? 'Veritabanının 3. adımı eksik.' : 'Şu an bağlanamadı.'}), el('button', {type:'button', className:'ana', textContent:'Tekrar dene', onclick:() => { d.close(); basla(); }})); }
  git(kurulu() ? ADIM.length - 1 : +al('muzcuk-adim3') || 0);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('kesD').open && adres && adim === ADIM.length - 1) ciz(); });
window.KESTIRME = {ac:basla, kurulu, isle:() => { if (al('muzcuk-kestirme')) isaret(true); }};
}
