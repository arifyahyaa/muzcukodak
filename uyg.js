/* UYG: uygulama engelleme. iPhone ve iPad'de Kestirmeler uygulaması kullanılır (kestirme.js).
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
  // Engelleme kuruluysa uygulamadan çıkmak seansı bozmaz: Notlar serbest, seçilen uygulamalarda maymun çıkar
  korudu:a => !!a && (T ? !!T.korudu(a.son) : elma && window.KESTIRME.kurulu()),
  ekran:v => { if (T) T.ekran(v); },
  paylas:y => { if (!T) return false; T.paylas(y); return true; },
  tarayici:u => T.tarayici(u),
  dondu() { if (document.getElementById('engelD').open) cizD(); cizA(); },
  ciz:() => cizA(),
  geri() { const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) { if (d.id !== 'hesapS') d.close(); return true; } const {s, git} = O(); if (s.aktif || s.okul.aktif || document.querySelector('[data-git=oda]').getAttribute('aria-current')) return false; git('oda'); return true; },
  kur() { if (elma) window.KESTIRME.isle(); cizA(); document.getElementById('engelKapat').onclick = () => document.getElementById('engelD').close(); if (T) { document.getElementById('engelD').addEventListener('close', cizA); this.degisti(); } }
};
// Engel ekranında kendi maymunun görünsün
const resim = () => O().poziAl('calis-bak').then(u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })).then(i => { const c = document.createElement('canvas'); c.width = 560; c.height = 672; c.getContext('2d').drawImage(i, 0, 0, 560, 672); T.resim(c.toDataURL('image/png').split(',')[1]); }).catch(() => {});

function cizA() { // Maymunum penceresindeki bölüm
  const {el} = O(), k = document.getElementById('engel'); if (!T && !((android || elma) && sitede)) return; k.hidden = false;
  if (elma) return k.replaceChildren(el('div', {className:'iki'}, el('div', {}, el('b', {textContent:'Uygulama engelleme'}), el('p', {className:'minik solda', textContent:window.KESTIRME.kurulu() ? 'Kurulu' : 'Henüz kapalı'})), el('button', {type:'button', className:'cip dar', textContent:window.KESTIRME.kurulu() ? 'Adımlar' : 'Kur', onclick:window.KESTIRME.ac})));
  if (!T) return k.replaceChildren(el('b', {textContent:'Uygulama engelleme'}), el('p', {className:'minik solda', textContent:'Seans sürerken seçtiğin uygulamaları maymun kapatır. Bunun için Android uygulaması gerekiyor.'}), el('a', {className:'ana ikinci', href:APK, download:APK, textContent:'Uygulamayı indir'}));
  const i = oku(() => T.izinler()) || {}, n = (oku(() => T.uygulamalar()) || []).filter(u => u.sec).length, hazir = i.kullanim && i.ustte && n;
  k.replaceChildren(...[el('div', {className:'iki'}, el('div', {}, el('b', {textContent:'Uygulama engelleme'}), el('p', {className:'minik solda', textContent:hazir ? `Seansta ${n} uygulama kapanır` : 'Henüz kapalı'})), el('button', {type:'button', className:'cip dar', textContent:hazir ? 'Değiştir' : 'Kur', onclick:ac})),
    T.surum() < EN_YENI ? el('button', {type:'button', className:'ana ikinci', textContent:'Yeni sürümü indir', onclick:() => T.tarayici(new URL(APK, location.href).href)}) : null].filter(Boolean));
}
function ac() { document.getElementById('ayarD').close(); liste = null; cizD(); const d = document.getElementById('engelD'); d.showModal(); d.scrollTop = 0; }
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
