/* UYG: uygulama engelleme. iPhone ve iPad'de Kestirmeler uygulaması kullanılır (supabase/3-nobet.sql, bekle.html).
   Android uygulamasıyla konuşan kısım da burada. Uygulama, siteyi içinde açar ve seans sürerken seçilen uygulamaları kapatır (android/).
   oyun.js'ten önce yüklenir. Tarayıcıda ve iPhone'da telefon köprüsü yoktur, her şey eskisi gibi çalışır. */
{
const T = window.MuzcukTelefon, EN_YENI = 1, APK = 'muzcuk-odak.apk', O = () => window.OYUN;
const android = /Android/.test(navigator.userAgent), sitede = /\.github\.io$|^localhost$|^10\.0\.2\.2$/.test(location.hostname);
const oku = f => { try { return JSON.parse(f()); } catch (e) { return null; } };
const elma = !T && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
let son = -1, liste = null;
window.UYG = {
  var:!!T,
  degisti() { if (!T || !O()) return; const {s, adi} = O(), a = s.aktif || s.okul.aktif, y = a ? a.son : 0; if (y === son) return; if (y && son <= 0) resim(); son = y; T.seans(y, adi()); },
  korudu:a => !!(T && a && T.korudu(a.son)),
  ekran:v => { if (T) T.ekran(v); },
  paylas:y => { if (!T) return false; T.paylas(y); return true; },
  tarayici:u => T.tarayici(u),
  dondu() { if (document.getElementById('engelD').open) cizD(); cizA(); },
  geri() { const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) { if (d.id !== 'hesapS') d.close(); return true; } const {s, git} = O(); if (s.aktif || s.okul.aktif || document.querySelector('[data-git=oda]').getAttribute('aria-current')) return false; git('oda'); return true; },
  kur() { cizA(); document.getElementById('engelKapat').onclick = () => document.getElementById('engelD').close(); if (T) { document.getElementById('engelD').addEventListener('close', cizA); this.degisti(); } }
};
// Engel ekranında kendi maymunun görünsün
const resim = () => O().poziAl('calis-bak').then(u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })).then(i => { const c = document.createElement('canvas'); c.width = 560; c.height = 672; c.getContext('2d').drawImage(i, 0, 0, 560, 672); T.resim(c.toDataURL('image/png').split(',')[1]); }).catch(() => {});

function cizA() { // Maymunum penceresindeki bölüm
  const {el} = O(), k = document.getElementById('engel'); if (!T && !((android || elma) && sitede)) return; k.hidden = false;
  if (elma) return k.replaceChildren(el('div', {className:'iki'}, el('div', {}, el('b', {textContent:'Uygulama engelleme'}), el('p', {className:'minik solda', textContent:'Kestirmeler uygulamasıyla'})), el('button', {type:'button', className:'cip dar', textContent:'Kur', onclick:elmaAc})));
  if (!T) return k.replaceChildren(el('b', {textContent:'Uygulama engelleme'}), el('p', {className:'minik solda', textContent:'Seans sürerken seçtiğin uygulamaları maymun kapatır. Bunun için Android uygulaması gerekiyor.'}), el('a', {className:'ana ikinci', href:APK, download:APK, textContent:'Uygulamayı indir'}));
  const i = oku(() => T.izinler()) || {}, n = (oku(() => T.uygulamalar()) || []).filter(u => u.sec).length, hazir = i.kullanim && i.ustte && n;
  k.replaceChildren(...[el('div', {className:'iki'}, el('div', {}, el('b', {textContent:'Uygulama engelleme'}), el('p', {className:'minik solda', textContent:hazir ? `Seansta ${n} uygulama kapanır` : 'Henüz kapalı'})), el('button', {type:'button', className:'cip dar', textContent:hazir ? 'Değiştir' : 'Kur', onclick:ac})),
    T.surum() < EN_YENI ? el('button', {type:'button', className:'ana ikinci', textContent:'Yeni sürümü indir', onclick:() => T.tarayici(new URL(APK, location.href).href)}) : null].filter(Boolean));
}
function ac() { document.getElementById('ayarD').close(); liste = null; cizD(); const d = document.getElementById('engelD'); d.showModal(); d.scrollTop = 0; }
/* ---------- iPhone ve iPad ---------- */
async function elmaAc() {
  const {el} = O(), k = document.getElementById('engelI'), d = document.getElementById('engelD'), B = window.BULUT, yaz = (...x) => k.replaceChildren(...x.filter(Boolean));
  document.getElementById('ayarD').close(); d.showModal(); d.scrollTop = 0;
  if (!B || !B.kisi()) return yaz(el('p', {className:'orta', textContent:'Önce Google ile giriş yap. Kestirme, seansının sürdüğünü hesabından öğrenir.'}), el('button', {type:'button', className:'ana ikinci', textContent:'Google ile giriş yap', onclick:() => B && B.gir()}));
  yaz(el('p', {className:'orta sonuk', textContent:'Adresin hazırlanıyor'}));
  let kod; try { kod = await B.rpc('nobet_kodum', {}); } catch (e) { return yaz(el('p', {className:'orta', textContent:e && e.code === 'PGRST202' ? 'Veritabanının 3. adımı eksik.' : 'Şu an bağlanamadı, biraz sonra tekrar dene.'})); }
  const adres = B.adres + '/rest/v1/rpc/nobet?p_kod=' + kod + '&apikey=' + B.anahtar, kutu = el('input', {type:'text', readOnly:true, value:adres}); kutu.setAttribute('aria-label', 'Sana özel adres');
  const kop = el('button', {type:'button', className:'ana', textContent:'Adresi kopyala', onclick:async () => { try { await navigator.clipboard.writeText(adres); } catch (e) { kutu.hidden = false; kutu.focus(); kutu.select(); kutu.setSelectionRange(0, 999); return; } kop.textContent = 'Kopyalandı'; setTimeout(() => { kop.textContent = 'Adresi kopyala'; }, 2500); }}); kutu.hidden = true;
  const adim = (b, l) => el('section', {className:'adimlar'}, el('h3', {textContent:b}), el('ol', {}, ...l.map(x => el('li', {}, ...x.split('*').map((y, i) => i % 2 ? el('b', {textContent:y}) : y)))));
  yaz(kop, kutu, el('p', {className:'minik orta', textContent:'Bu adres sana özel, başkasıyla paylaşma.'}),
    adim('Kestirmeyi yap', ['Kestirmeler uygulamasını aç, sağ üstteki *+* düğmesine dokun.', '*URL İçeriğini Al* işlemini ara ve ekle. Mavi *URL* yazısına dokunup adresi yapıştır.', '*Eğer* işlemini ekle. Koşulu *içeriyor*, metni *bekle* yap.', '*URL’leri Aç* işlemini ekle ve *Eğer* satırının hemen altına sürükle. İçinde *URL İçeriği* yazsın.', 'Adını *Maymun nöbeti* yap, *Bitti* de.']),
    adim('Otomasyonu kur', ['Kestirmeler’de *Otomasyon* bölümüne geç, *+* düğmesine dokun.', '*Uygulama*’yı seç. *Seç* deyip kapanacak uygulamaları işaretle.', '*Açık* seçili kalsın, *Hemen Çalıştır*’ı seç, *Sonraki* de.', 'Listeden *Maymun nöbeti*’ni seç.']),
    adim('Dene', ['Seans başlat, seçtiğin uygulamayı aç. İlk seferde izin sorarsa *Her Zaman İzin Ver* de.']),
    el('button', {type:'button', className:'sade', textContent:'Adresimi değiştir', onclick:async e => { e.target.disabled = true; try { await B.rpc('nobet_kodum', {p_yeni:true}); d.close(); elmaAc(); } catch (x) { e.target.disabled = false; } }}));
}

const IZIN = [['kullanim','Kullanım erişimi','Hangi uygulamanın açıldığını görmek için'], ['ustte','Üstte gösterme','Maymunun öne geçebilmesi için'], ['pil','Pil kısıtlaması olmasın','Telefon nöbeti yarıda kesmesin diye'], ['bildirim','Bildirim','Kalan süre ve bitiş haberi için']];
function cizD() {
  const {el, s} = O(), i = oku(() => T.izinler()) || {}, surer = !!(s.aktif || s.okul.aktif), k = document.getElementById('engelI');
  liste = liste || (oku(() => T.uygulamalar()) || []).sort((a, b) => b.sec - a.sec || b.cok - a.cok || a.ad.localeCompare(b.ad, 'tr'));
  const eksik = IZIN.filter(x => !i[x[0]]), sayi = el('p', {className:'orta sonuk'}), yaz = () => { const n = liste.filter(u => u.sec).length; sayi.textContent = surer ? 'Seans sürerken liste değişmez.' : n ? n + ' uygulama seçili' : 'Seansta kapanacakları seç'; }; yaz();
  const gor = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { gor.unobserve(x.target); x.target.src = T.simge(x.target.dataset.p) || 'assets/ikon-180.png'; } }), {root:document.getElementById('engelD'), rootMargin:'300px'});
  k.replaceChildren(...[
    eksik.length ? el('div', {className:'liste izinler'}, ...eksik.map(([ad, bas, neden]) => el('div', {className:'iki'}, el('div', {}, el('b', {textContent:bas}), el('p', {className:'minik solda', textContent:neden})), el('button', {type:'button', className:'cip dar yesil', textContent:'İzin ver', onclick:() => T.izinAc(ad)}))),
      !i.kullanim || !i.ustte ? el('details', {}, el('summary', {textContent:'İzin düğmesi açılmıyor mu?'}), el('p', {className:'minik solda', textContent:'Önce izni bir kez açmayı dene. Sonra aşağıdaki sayfada sağ üstteki üç noktaya dokunup “Kısıtlanmış ayarlara izin ver” de ve izne geri dön.'}), el('button', {type:'button', className:'cip', textContent:'Uygulama bilgisini aç', onclick:() => T.izinAc('bilgi')})) : null) : null,
    sayi, el('div', {className:'uygL'}, ...liste.map(u => { const c = el('input', {type:'checkbox', checked:u.sec, disabled:surer}), im = el('img', {alt:'', width:40, height:40}); im.dataset.p = u.p; gor.observe(im); c.onchange = () => { u.sec = c.checked; if (!T.sec(JSON.stringify(liste.filter(x => x.sec).map(x => x.p)))) { u.sec = c.checked = !c.checked; O().balon && O().balon('Seans bitince değiştirebilirsin'); } yaz(); }; return el('label', {}, im, el('span', {textContent:u.ad}), c); }))].filter(Boolean));
}
}
