/* OKUL: ikimiz ve grup. Şimdilik internetsiz: diğer kişiler hayali.
   Supabase'e geçince s.okul yerine sunucudaki oda okunacak, ekranlar aynı kalacak. */
{
const O = window.OYUN, {s, $, el, KURAL, CICEK, KURK, kaydet, gun, tarih, adi} = O, ok = s.okul;
const SUSLER = { not:['Not kâğıdı',0,21], kalp:['Kalpli not',0,20], foto:['Fotoğraf',0,20], yildiz:['Yıldız',5,14], muz:['Muz',5,14], futbol:['Futbol posteri',10,20], muzik:['Müzik posteri',10,20], ayna:['Ayna',10,17], saksi:['Minik saksı',10,12] };
const TEPKI = [
  ['c-tokat', (v, y) => v ? `${y} sana tokat attı!` : `Sen ona tokat attın!`],
  ['c-sandalye', (v, y) => v ? `${y} sandalyeni çekti!` : `${nin(y)} sandalyesini çektin!`],
  ['c-trip', (v, y) => v ? `${y} sana trip atıyor.` : `Ona trip atıyorsun.`]
];
let ekran = 'giris', kim = 'cift', dolapKim = 'ben', secili = null, bAy = 0, tepki = null, bitis = null, dkSec = 25, ayril = 0;
const oda = () => ok[kim], ayrac = t => el('p', {className:'minik', textContent:t});
const dugme = (yazi, f, cls = 'ana') => el('button', {type:'button', className:cls, textContent:yazi, onclick:f});
const panel = (...c) => $('okulPanel').replaceChildren(el('div', {}, ...c.filter(Boolean)));
const sahne = (ark, ...c) => $('okStage').replaceChildren(el('img', {className:'zemin', src:'assets/' + ark + '.webp', alt:'', draggable:false}), ...c.filter(Boolean));
const yer = (e, l, t, w) => { e.style.left = l + '%'; e.style.top = t + '%'; if (w) e.style.width = w + '%'; return e; };
const kod = () => 'MUZ' + (1000 + Math.random() * 9000 | 0);
let balonT; const balon = (t, ms = 2400) => { const b = $('okBalon'); b.textContent = t; b.hidden = false; b.style.left = '50%'; b.style.top = '40%'; clearTimeout(balonT); balonT = setTimeout(() => { b.hidden = true; }, ms); };

/* İki maymunlu görsel: solda a rengi, sağda b rengi. null = kendi maymunum (rengi, önlüğü, kirpiği) */
const onbellek = new Map();
function ciftBoya(ad, a, b) {
  const ek = [a, b].map(v => v ? '' : O.ekim()); a = a || s.kurk; b = b || s.kurk;
  const dok = ek[0].includes('d') ? '-l' : ek[1].includes('d') ? '-r' : '', kat = dok ? [] : ek.flatMap((e, i) => e.includes('k') ? [ad + (i ? '-r-ki' : '-l-ki')] : []), k = ad + a + b + ek; if (onbellek.has(k)) return onbellek.get(k);
  const p = (async () => {
    const d = 'assets/' + ad, ana = d + (dok && dok + '-dr') + '.webp', mas = y => d + y + (dok === y ? '-dr-m' : '') + '.webp'; if (!kat.length && !KURK[a][2] && !KURK[b][2]) return ana;
    try {
      const [im, l, r, ...kt] = await Promise.all([O.yukle(ana), O.yukle(mas('-l')), O.yukle(mas('-r')), ...kat.map(n => O.katman('assets/' + n + '.webp'))]), c = el('canvas', {width:im.width, height:im.height}), x = c.getContext('2d', {willReadFrequently:true}), al = i => { x.clearRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
      const ml = al(l).data, mr = al(r).data, g = al(im), q = g.data;
      [[ml, KURK[a][2]], [mr, KURK[b][2]]].forEach(([m, renk]) => { if (!renk) return; for (let i = 0; i < q.length; i += 4) { const o = m[i + 3] / 255; if (o < .02) continue; const L = .35 + .65 * (q[i] * .3 + q[i + 1] * .59 + q[i + 2] * .11) / 112; for (let t = 0; t < 3; t++) q[i + t] = q[i + t] * (1 - o) + Math.min(255, renk[t] * L) * o; } });
      x.putImageData(g, 0, 0); kt.forEach(i => { if (i) x.drawImage(i, 0, 0); }); return URL.createObjectURL(await new Promise(t => c.toBlob(t, 'image/webp', .92)));
    } catch (e) { onbellek.delete(k); return ana; }
  })(); onbellek.set(k, p); return p;
}
const ciftGor = (ad, a, b, cls = '') => { const i = el('img', {alt:''}), d = yer(el('div', {className:'cift ' + cls}, i), 7, 45, 86); ciftBoya(ad, a, b).then(u => { i.src = u; }); return d; };
const tekGor = (ad, k, x, y, w, cls = '') => { const i = el('img', {alt:''}), d = el('div', {className:'tek ' + cls}, i); (k ? O.poziAl(ad, k, 'kahve') : O.poziAl(ad)).then(u => { i.src = u; }); return yer(d, x - w / 2, y - w * .9, w); };
const isim = (t, x, y, alt) => yer(el('span', {className:'isim'}, t, alt ? el('small', {textContent:alt}) : ''), x, y);

/* ---------- ekranlar ---------- */
function ciz() {
  const a = ok.aktif; $('app').classList.toggle('seansta', !!a || !!bitis); $('okBalon').hidden = true;
  const geri = {ikimiz:'giris', sinif:'giris', dolap:kim === 'cift' ? 'ikimiz' : 'sinif', bahce:kim === 'cift' ? 'ikimiz' : 'sinif'}[ekran];
  $('okSag').replaceChildren(...(geri && !a && !bitis ? [dugme('Geri', () => { secili = null; tepki = null; ekran = geri; ciz(); }, 'pul')] : []));
  ({giris, ikimiz, sinif, dolap, bahce})[ekran]();
}
function giris() {
  $('okBas').textContent = 'Okul';
  const kapi = (ad, x, f) => { const b = yer(el('button', {type:'button', className:'kapi', onclick:f}), x, 36, 21.5); b.style.height = '29%'; b.setAttribute('aria-label', ad); return b; };
  const git = (k, e) => () => { kim = k; ekran = e; ciz(); };
  sahne('ark-okul', kapi('İkimiz', 24.5, git('cift', 'ikimiz')), kapi('Grubum', 54, git('grup', 'sinif')), yer(el('span', {className:'tabela', textContent:'İkimiz'}), 35.3, 31.4), yer(el('span', {className:'tabela', textContent:'Grubum'}), 64.6, 31.4), tekGor('dur', null, 50, 91.5, 46, 'nefes'));
  panel(el('h2', {className:'orta b1', textContent:'Kiminle çalışalım?'}), el('div', {className:'sira'}, dugme('İkimiz', git('cift', 'ikimiz'), 'ana ikinci'), dugme('Grubum', git('grup', 'sinif'), 'ana ikinci')), ayrac('Diğer kişiler şimdilik hayali. İnternet bağlantısı gelince gerçekten beraber çalışacaksınız.'));
  [...$('okulPanel').querySelectorAll('.sira .ana')].forEach(b => { b.style.flex = 1; });
}

/* Oda kurma: oda bir kez kurulur, silinmez */
function kurma(cift) {
  let kurk = cift ? 'bordo' : null; const ad = el('input', {type:'text', maxLength:16, placeholder:cift ? 'Onun maymununun adı' : 'Grubun adı', autocomplete:'off'}), k = el('input', {type:'text', maxLength:8, placeholder:'Kodun varsa yaz', autocomplete:'off'}); ad.setAttribute('aria-label', ad.placeholder); k.setAttribute('aria-label', k.placeholder);
  const renk = el('div', {className:'renkler'}), rc = () => renk.replaceChildren(...Object.entries(KURK).map(([q, v]) => { const b = el('button', {type:'button', title:v[0], onclick:() => { kurk = q; rc(); }}); b.style.background = v[1]; b.setAttribute('aria-label', v[0]); b.setAttribute('aria-pressed', q === kurk); return b; })); rc();
  const yap = () => {
    const c = k.value.trim().toUpperCase() || kod(), n = ad.value.trim();
    if (cift) ok.cift = {kod:c, ad:n || 'Sevgilim', kurk, bas:gun(), seans:[], dolap:[]};
    else ok.grup = {kod:c, ad:n || 'Bizim sınıf', bas:gun(), seans:[], uye:[['Deniz','mor',95,1],['Can','gri',40,0],['Zeynep','acik',150,1],['Mert','yesil',0,0],['Elif','bordo',70,1]].map(([ad, kurk, dk, c]) => ({ad, kurk, dk, c:!!c, dolap:ORNEK[ad] || []}))};
    kaydet(); ciz();
  };
  panel(el('h2', {className:'orta b2', textContent:cift ? 'İkinizin odası' : 'Grubunu kur'}), ad, cift ? renk : null, k, dugme('Odaya gir', yap), ayrac('Oda bir kez kurulur ve hep sizin kalır.'));
}
const ORNEK = { Deniz:[{id:1, tur:'muzik', x:47, y:32}, {id:2, tur:'not', x:69, y:58, yazi:'Yarın 9’da başlıyoruz', kim:'Deniz'}], Zeynep:[{id:1, tur:'yildiz', x:45, y:28}, {id:2, tur:'ayna', x:68, y:38}, {id:3, tur:'saksi', x:46, y:70}], Can:[{id:1, tur:'futbol', x:58, y:40}] };

const sureler = () => { const d = el('div', {className:'sira'}); d.append(...O.SURE.filter(q => q[0] >= 25).map(([v, ad]) => { const b = dugme(ad, () => { dkSec = v; ciz(); }, 'cip'); b.setAttribute('aria-pressed', v === dkSec); return b; })); return d; };
const sayac = () => [el('p', {className:'sure', id:'okSure', textContent:O.saat((ok.aktif.son - Date.now()) / 1000)}), (() => { const c = el('div', {className:'cubuk'}, el('i', {id:'okBar'})); return c; })()];
function basla() { O.sesAc(); O.ekranAcik(); tepki = null; const t = Date.now(); ok.aktif = {kim, dk:dkSec, bas:t, son:t + dkSec * O.DAKIKA, gorulme:t, cicek:s.cicek, tek:false}; kaydet(); ciz(); }
function emin() { panel(el('h2', {className:'orta b1', textContent:'Bırakıyor musun?'}), el('p', {className:'orta sonuk', textContent:kim === 'cift' ? oda().ad + ' bunu yanına bırakmaz.' : 'Grup sensiz devam eder.'}), dugme('Devam et', ciz), dugme('Bırak', () => birak(true), 'sade')); }
function birak(ben) {
  const a = ok.aktif; if (!a) return;
  if (kim === 'cift') { tepki = [TEPKI[Math.random() * 3 | 0], ben]; O.titre([80, 60, 80]); }
  if (ben) { ok.aktif = null; O.ekranBirak(); if (kim === 'grup') oda().kus = gun(); } else a.tek = true;
  kaydet(); ciz(); if (!ben) setTimeout(() => { if (tepki && ok.aktif) { tepki = null; ciz(); } }, 5000);
}
function bitti() {
  const a = ok.aktif; ok.aktif = null; O.ekranBirak(); const muz = Math.floor(a.dk / KURAL.muzHer) + KURAL.bonus * Math.floor(a.dk / 25); s.muz += muz; s.seanslar.push({t:a.bas, gun:gun(), dk:a.dk, etiket:'ders', cicek:a.cicek}); kim = a.kim;
  if (a.tek) O.yeniEsya({tur:a.cicek, dk:a.dk, etiket:'ders'}); else oda().seans.push({gun:gun(), dk:a.dk, cicek:a.cicek});
  if (oda().kus) oda().kus = null; bitis = {muz, cicek:a.cicek, tek:a.tek}; tepki = null; ekran = kim === 'cift' ? 'ikimiz' : 'sinif'; kaydet(); O.sayilar(); O.zil([523, 659, 784, 1047]); ciz();
}
const bittiPanel = () => { const b = bitis, c = O.kucuk(CICEK[b.cicek][0]); return [el('h1', {className:'orta b1', textContent:b.tek ? 'Sen bitirdin!' : 'Başardınız!'}), el('p', {className:'orta sonuk', textContent:b.tek ? `${b.muz} muz kazandın. ${CICEK[b.cicek][0]} bu sefer kendi bahçene geldi.` : `${b.muz} muz ve ortak bahçenize bir ${c}.`}), dugme(b.tek ? 'Tamam' : 'Bahçemize bak', () => { bitis = null; if (!b.tek) { bAy = 0; ekran = 'bahce'; } ciz(); }), b.tek ? null : dugme('Odaya dön', () => { bitis = null; ciz(); }, 'sade')]; };

function ikimiz() {
  const c = ok.cift; $('okBas').textContent = 'İkimiz';
  if (!c) { sahne('ark-ikimiz', tekGor('dur', null, 50, 92, 58, 'nefes')); return kurma(true); }
  const ben = null, ad = [isim(c.ad, 27, 93.5), isim(adi(), 73, 93.5)];
  if (tepki) { const [t, v] = tepki; sahne('ark-ikimiz', ciftGor(t[0], v ? c.kurk : ben, v ? ben : c.kurk, 'salla'), isim(v ? c.ad : adi(), 27, 93.5), isim(v ? adi() : c.ad, 73, 93.5)); panel(el('h2', {className:'orta b1', textContent:t[1](v, c.ad)}), el('p', {className:'orta sonuk', textContent:v ? 'Çift çiçeği gelmedi. Beraber bir seans barıştırır.' : c.ad + ' bıraktı, sen devam ediyorsun.'}), dugme(v ? 'Tamam' : 'Devam et', () => { tepki = null; ciz(); })); return; }
  if (bitis) { sahne('ark-ikimiz', ciftGor(bitis.tek ? 'c-trip' : 'c-saril', c.kurk, ben, bitis.tek ? '' : 'mutlu'), ...ad); panel(...bittiPanel()); return; }
  if (ok.aktif) { const a = ok.aktif; sahne('ark-ikimiz', ...(a.tek ? [tekGor('uyku', c.kurk, 24, 92, 46), tekGor('calis', ben, 66, 92, 62)] : [ciftGor('c-calis', c.kurk, ben, 'nefes')]), ...ad); panel(...sayac(), el('p', {className:'orta sonuk', textContent:a.tek ? 'Tek başına devam ediyorsun' : CICEK[a.cicek][0] + ' ikiniz için büyüyor'}), dugme('Bırak', emin, 'sade')); return; }
  sahne('ark-ikimiz', tekGor('dur', c.kurk, 29, 92, 56, 'nefes'), tekGor('dur', ben, 71, 92, 56, 'nefes'), ...ad);
  panel(sureler(), dugme('Beraber çalış', basla), menu(['Notlar', () => { dolapKim = 'cift'; ekran = 'dolap'; ciz(); }]));
}
const menu = ilk => el('div', {className:'sira'}, dugme(ilk[0], ilk[1], 'cip'), dugme('Bahçe', () => { bAy = 0; ekran = 'bahce'; ciz(); }, 'cip'), dugme('Anılar', anilar, 'cip'), dugme('Süreler', () => { ozetSec = 'hafta'; ozetKim = null; ozet(); }, 'cip'));

const SIRA = [[50,97],[27,67],[50,67],[73,67],[21,82],[41,82],[60,82],[80,82],[24,97],[76,97]];
function sinif() {
  const g = ok.grup; $('okBas').textContent = g ? g.ad : 'Grubum';
  if (!g) { sahne('ark-sinif', tekGor('dur', null, 50, 92, 58, 'nefes')); return kurma(false); }
  const bugun = O.s.seanslar.reduce((t, x) => t + (x.gun === gun() ? x.dk : 0), 0), hep = [{ad:adi(), kurk:s.kurk, dk:bugun, c:!!ok.aktif, ben:true, kus:g.kus === gun()}, ...g.uye], top = hep.reduce((t, u) => t + u.dk, 0), kisa = d => { const h = d / 60 | 0; return [h && h + ' sa', (d % 60 || !h) && d % 60 + ' dk'].filter(Boolean).join(' '); };
  const kisi = (u, i) => { const cok = hep.length > 6, [x, y] = (cok ? SIRA : [[50, 97], [25, 73], [50, 72], [75, 73], [19, 97], [81, 97]])[i], w = cok ? 19 : y > 80 ? 30 : 25, im = el('img', {alt:''}), b = el('button', {type:'button', className:'sira3', onclick:() => { if (ok.aktif) return; dolapKim = u.ben ? 'ben' : u.ad; ekran = 'dolap'; ciz(); }}, im); b.setAttribute('aria-label', nin(u.ad) + ' dolabı'); yer(b, x, y, w); b.style.zIndex = Math.round(y); (p => u.ben ? O.poziAl(p) : O.poziAl(p, u.kurk, 'kahve'))(bitis ? 'sevin' : u.c || (ok.aktif && !u.ben) ? 'calis' : u.kus ? 'kus' : u.ben ? 'dur' : 'uyku').then(q => { im.src = q; }); return [b, isim(u.ad, x, y - 3.4, kisa(u.dk))]; };
  sahne('ark-sinif', el('div', {className:'tahta'}, el('b', {textContent:g.ad}), el('span', {textContent:'Bugün ' + O.yazSure(top)})), ...hep.flatMap(kisi));
  if (bitis) return panel(...bittiPanel());
  if (ok.aktif) return panel(...sayac(), el('p', {className:'orta sonuk', textContent:CICEK[ok.aktif.cicek][0] + ' grup bahçesi için büyüyor'}), dugme('Bırak', emin, 'sade'));
  panel(sureler(), dugme('Beraber başla', basla), menu(['Dolaplar', () => { dolapKim = 'ben'; ekran = 'dolap'; ciz(); }]));
}

/* ---------- dolap ---------- */
/* Not yazısı SVG olarak çizilir: her tarayıcıda aynı görünür, uzunsa küçülür */
const olcer = el('canvas').getContext('2d'), KUTU = {not:[53, 53, 72, 52, 94], kalp:[50, 38, 66, 40, 87]}; // orta x, orta y, en, boy, görselin boyu
function yaziGor(t, tur) {
  const [cx, cy, W, H, B] = KUTU[tur]; let fs = 15, sat = [];
  for (; fs >= 5; fs -= .5) {
    olcer.font = `600 ${fs * 10}px 'Baloo 2', system-ui, sans-serif`; const en = x => olcer.measureText(x).width / 10; sat = ['']; let uygun = true;
    t.split(/\s+/).forEach(k => { if (en(k) > W) uygun = false; const son = sat[sat.length - 1], y = son ? son + ' ' + k : k; if (en(y) <= W) sat[sat.length - 1] = y; else sat.push(k); });
    if (uygun && sat.length * fs * 1.12 <= H) break;
  }
  const NS = 'http://www.w3.org/2000/svg', v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', `0 0 100 ${B}`); v.setAttribute('class', 'yazi');
  sat.forEach((x, i) => { const q = document.createElementNS(NS, 'text'); q.textContent = x; q.setAttribute('x', cx); q.setAttribute('y', cy + (i - (sat.length - 1) / 2) * fs * 1.12 + fs * .34); q.setAttribute('font-size', fs); v.append(q); });
  return v;
}
const dolapL = () => dolapKim === 'cift' ? ok.cift.dolap : dolapKim === 'ben' ? ok.dolap : ok.grup.uye.find(u => u.ad === dolapKim).dolap;
function dolap() {
  const l = dolapL(), benim = dolapKim === 'ben' || dolapKim === 'cift'; $('okBas').textContent = dolapKim === 'cift' ? 'İkimizin dolabı' : dolapKim === 'ben' ? 'Dolabım' : nin(dolapKim) + ' dolabı';
  const parca = e => {
    const b = el('button', {type:'button', className:'sus s-' + e.tur + (secili === e.id ? ' sec' : '')}, el('img', {src:'assets/d-' + e.tur + '.webp', alt:SUSLER[e.tur][0], draggable:false})); yer(b, e.x, e.y, SUSLER[e.tur][2]); b.style.setProperty('--r', (e.id * 37 % 13 - 6) + 'deg');
    if (e.yazi) b.append(yaziGor(e.yazi, e.tur)); if (e.foto) b.append(el('img', {className:'fo', src:e.foto, alt:'Fotoğraf'}));
    let t = null; const oynar = benim || e.kim === 'ben';
    b.onpointerdown = q => { t = {x:q.clientX, y:q.clientY, ex:e.x, ey:e.y, git:false}; try { b.setPointerCapture(q.pointerId); } catch (h) {} };
    b.onpointermove = q => { if (!t || !oynar) return; const r = $('okStage').getBoundingClientRect(), dx = q.clientX - t.x, dy = q.clientY - t.y; if (Math.hypot(dx, dy) > 6) t.git = true; if (t.git) { e.x = Math.max(38, Math.min(80, t.ex + dx / r.width * 100)); e.y = Math.max(22, Math.min(71, t.ey + dy / r.height * 100)); yer(b, e.x, e.y); } };
    b.onpointerup = () => { if (!t) return; const g = t.git; t = null; if (g) kaydet(); else { secili = secili === e.id ? null : e.id; ciz(); } };
    return b;
  };
  sahne('ark-dolap', ...l.map(parca));
  const kisiler = dolapKim === 'cift' ? null : el('div', {className:'sira'}, ...['ben', ...ok.grup.uye.map(u => u.ad)].map(k => { const b = dugme(k === 'ben' ? 'Benim' : k, () => { dolapKim = k; secili = null; ciz(); }, 'cip'); b.setAttribute('aria-pressed', k === dolapKim); return b; }));
  const e = l.find(q => q.id === secili);
  if (e) return panel(e.yazi ? el('p', {className:'orta b2', textContent:e.yazi}) : el('p', {className:'orta b2', textContent:SUSLER[e.tur][0]}), e.kim ? ayrac((e.kim === 'ben' ? adi() : e.kim) + ' bıraktı' + (e.gun ? ', ' + O.guzelGun(e.gun) : '')) : null, benim || e.kim === 'ben' ? dugme('Çıkar', () => { l.splice(l.indexOf(e), 1); secili = null; kaydet(); ciz(); }, 'ana ikinci') : null, dugme('Kapat', () => { secili = null; ciz(); }, 'sade'));
  const koy = (tur, ek = {}) => { const aday = Array.from({length:24}, () => [44 + Math.random() * 30, tur === 'saksi' ? 70 : 25 + Math.random() * 38]), uzak = p => Math.min(99, ...l.map(q => Math.hypot(q.x - p[0], (q.y - p[1]) * 1.33))), [x, y] = aday.sort((a, b) => uzak(b) - uzak(a))[0]; l.push({id:s.no++, tur, x, y, kim:'ben', gun:gun(), ...ek}); kaydet(); ciz(); };
  const tepsi = el('div', {className:'sira'}, ...Object.entries(SUSLER).filter(([k]) => benim || k === 'not' || k === 'kalp').map(([k, v]) => { const var_ = !v[1] || ok.sahip.includes(k), b = el('button', {type:'button', className:'cip res', onclick:() => { if (k === 'not' || k === 'kalp') return notYaz(k, koy); if (k === 'foto') return fotoSec(koy); if (!var_) { if (!O.ode(v[1])) return balon('Bunun için ' + v[1] + ' muz gerekiyor'); ok.sahip.push(k); O.sayilar(); } koy(k); }}, el('img', {src:'assets/d-' + k + '.webp', alt:''})); b.style.flex = '0 0 64px'; if (!var_) b.append(el('b', {textContent:v[1]})); b.setAttribute('aria-label', v[0] + (var_ ? '' : ', ' + v[1] + ' muz')); return b; }));
  panel(kisiler, tepsi, ayrac(dolapKim === 'cift' ? 'Buradaki notları sadece ikiniz görürsünüz.' : benim ? 'Sürükleyip yerleştir. Notları bütün grup görür.' : dolapKim + ' için not bırakabilirsin. Bütün grup görür.'));
}
function pencere(...c) { $('okulDI').replaceChildren(...c.filter(Boolean)); $('okulD').showModal(); }
const kapat = () => $('okulD').close();
function notYaz(tur, koy) { const t = el('textarea', {maxLength:70, placeholder:'Kısa bir not yaz'}); t.setAttribute('aria-label', 'Not'); pencere(el('h2', {className:'b2 orta', textContent:SUSLER[tur][0]}), t, dugme('Dolaba as', () => { const y = t.value.trim(); if (!y) return t.focus(); kapat(); koy(tur, {yazi:y}); }), dugme('Vazgeç', kapat, 'sade')); }
function fotoSec(koy) { const i = el('input', {type:'file', accept:'image/*'}); i.onchange = async () => { const f = i.files[0]; if (!f) return; try { const u = URL.createObjectURL(f), m = await O.yukle(u), n = Math.min(m.width, m.height), c = el('canvas', {width:260, height:260}); c.getContext('2d').drawImage(m, (m.width - n) / 2, (m.height - n) / 2, n, n, 0, 0, 260, 260); URL.revokeObjectURL(u); koy('foto', {foto:c.toDataURL('image/jpeg', .8)}); } catch (e) { balon('Bu fotoğraf açılamadı'); } }; i.click(); }

/* ---------- ortak bahçe ve anılar ---------- */
const aylar = () => { const a = [...new Set([O.buAy(), ...oda().seans.map(x => x.gun.slice(0, 7))])].sort().reverse(); return a; };
const CICEK_YER = O.YERLER.map((q, i) => [...q, i]).filter(q => q[3] === 'cicek').sort((a, b) => Math.hypot(a[0] - 50, (a[1] - 88) * 2) - Math.hypot(b[0] - 50, (b[1] - 88) * 2));
const nin = ad => { const u = (ad.toLocaleLowerCase('tr').match(/[aıoueiöü]/g) || ['i']).pop(), e = {a:'ı', ı:'ı', o:'u', u:'u', e:'i', i:'i', ö:'ü', ü:'ü'}[u]; return ad + '’' + (/[aıoueiöü]$/i.test(ad) ? 'n' : '') + e + 'n'; };
function bahce() {
  const l = aylar(), ay = l[Math.min(bAy, l.length - 1)], c = oda().seans.filter(x => x.gun.slice(0, 7) === ay), son = c.slice(-CICEK_YER.length); $('okBas').textContent = kim === 'cift' ? 'İkimizin bahçesi' : 'Grup bahçesi';
  sahne(kim === 'cift' ? 'ark-ciftbahce' : 'ark-bahce', ...son.map((e, i) => { const [x, y, b] = CICEK_YER[i], d = el('div', {className:'yer canli'}, O.bGorsel(e.cicek)); Object.assign(d.style, {left:x + '%', top:y + '%', height:O.boyu(e.cicek, b) + '%', width:14 * b + '%', zIndex:Math.round(y)}); d.style.setProperty('--d', -(i * 1.3 % 4) + 's'); return d; }));
  const o = dugme('Önceki', () => { bAy++; ciz(); }, 'sade'), n = dugme('Sonraki', () => { bAy--; ciz(); }, 'sade'); o.disabled = bAy >= l.length - 1; n.disabled = !bAy;
  panel(el('div', {className:'iki'}, o, el('b', {textContent:O.ayAdi(ay) + ' ' + ay.slice(0, 4)}), n), el('p', {className:'orta', textContent:c.length ? c.length + ' çiçek, hepsi beraber.' : 'Beraber 25 dakika çalışınca ilk çiçek gelir.'}));
}
/* ---------- kim ne kadar çalıştı ---------- */
// Supabase gelince bu işlev oda_ozet'ten okuyacak: [{ad, kurk, ben, gunler:{gün:dakika}}]. Şimdilik diğerlerinin süreleri hayali
function ozetVeri() {
  const ben = {ad:adi(), kurk:s.kurk, ben:true, gunler:{}}; s.seanslar.forEach(x => { ben.gunler[x.gun] = (ben.gunler[x.gun] || 0) + x.dk; });
  const hayali = (ad, kurk, bugun) => { const g = {}; let t = [...ad].reduce((a, h) => a * 31 + h.charCodeAt(0) >>> 0, 7); for (let i = 0; i < 40; i++) { t = t * 1103515245 + 12345 >>> 0; const d = new Date(); d.setDate(d.getDate() - i); const dk = i || bugun === undefined ? (t >>> 16) % 4 * 25 + (t >>> 20) % 3 * 50 : bugun; if (dk) g[gun(d)] = dk; } return {ad, kurk, gunler:g}; };
  return [ben, ...(kim === 'cift' ? [hayali(ok.cift.ad, ok.cift.kurk)] : ok.grup.uye.map(u => hayali(u.ad, u.kurk, u.dk)))];
}
const ARALIK = [['bugun','Bugün'],['hafta','Bu hafta'],['ay','Bu ay'],['hep','Toplam']];
let ozetSec = 'hafta', ozetKim = null;
const haftaninGunleri = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return Array.from({length:7}, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return gun(x); }); };
const topla = (g, sec) => { const b = gun(), ilk = sec === 'bugun' ? b : sec === 'hafta' ? haftaninGunleri()[0] : sec === 'ay' ? b.slice(0, 8) + '01' : ''; return Object.entries(g).reduce((t, [k, v]) => t + (k >= ilk && k <= b ? v : 0), 0); };
const kisaSure = d => { const h = d / 60 | 0; return [h && h + ' sa', (d % 60 || !h) && d % 60 + ' dk'].filter(Boolean).join(' '); };
const yuz = u => { const i = el('img', {alt:''}); (u.ben ? O.poziAl('dur') : O.poziAl('dur', u.kurk, 'kahve', u.ek || '')).then(q => { i.src = q; }); return el('span', {className:'yuz'}, el('span', {}, i)); };
function ozet() {
  const grup = kim === 'grup', l = ozetVeri().map(u => ({...u, dk:topla(u.gunler, ozetSec)})), top = l.reduce((t, u) => t + u.dk, 0), mx = Math.max(1, ...l.map(u => u.dk));
  if (grup) l.sort((a, b) => b.dk - a.dk);
  const sec = el('div', {className:'sira'}, ...ARALIK.map(([k, ad]) => { const b = dugme(ad, () => { ozetSec = k; ozet(); }, 'cip'); b.setAttribute('aria-pressed', k === ozetSec); return b; }));
  const satir = (u, i) => {
    const acik = ozetKim === u.ad, cb = el('i'), f = yuz(u); cb.style.width = u.dk / mx * 100 + '%';
    if (grup && !i && u.dk) { const t = el('span', {className:'tac'}); t.innerHTML = '<svg viewBox="0 0 60 44" role="img" aria-label="Birinci"><use href="#muzI" width="26" height="24" transform="translate(1 12) rotate(-8 13 12)"/><use href="#muzI" width="26" height="24" transform="translate(59 12) scale(-1 1) rotate(-8 13 12)"/><use href="#muzI" width="30" height="28" transform="translate(16 -2) rotate(38 15 14)"/><rect x="8" y="30" width="44" height="11" rx="5.500" fill="#FFCE4F" stroke="#43190A" stroke-width="2.600"/><circle cx="30" cy="35.500" r="2.800" fill="#E45B74"/></svg>'; f.append(t); }
    const b = el('button', {type:'button', className:'ozS', onclick:() => { ozetKim = acik ? null : u.ad; ozet(); }}, f, el('span', {className:'ozO'}, el('b', {textContent:u.ad}), grup ? el('div', {className:'cubuk'}, cb) : ''), el('span', {className:'ozD', textContent:kisaSure(u.dk)})); b.setAttribute('aria-expanded', acik); return b;
  };
  const gunler = u => { const hg = haftaninGunleri(), en = Math.max(60, ...hg.map(g => u.gunler[g] || 0)); return el('div', {className:'ozG'}, el('p', {className:'orta', textContent:nin(u.ad) + ' bu haftası'}), el('div', {className:'ozGc'}, ...hg.map((g, i) => { const dk = u.gunler[g] || 0, c = el('i'); c.style.height = dk / en * 64 + 'px'; return el('div', {className:g === gun() ? 'bug' : ''}, el('small', {textContent:g > gun() ? '' : dk ? (dk / 60 | 0) + ':' + String(dk % 60).padStart(2, '0') : '-'}), c, el('span', {textContent:['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i]})); }))); };
  const sonuc = {bugun:'Bugün', hafta:'Bu hafta', ay:'Bu ay', hep:'Şimdiye kadar'}[ozetSec] + ' beraber', secili = l.find(u => u.ad === ozetKim);
  const toplam = el('div', {className:'ozT'}, el('span', {textContent:sonuc}), el('b', {textContent:O.yazSure(top)}));
  const govde = grup ? l.flatMap((u, i) => u === secili ? [satir(u, i), gunler(u)] : [satir(u, i)]) : [toplam, el('div', {className:'ozI'}, ...l.map(satir)), secili ? gunler(secili) : null];
  const icerik = [el('h2', {className:'b2 orta', textContent:'Kim ne kadar çalıştı?'}), sec, ...govde, grup ? toplam : null, ayrac('Tek başına çalıştığınız süreler de sayılır. Diğerlerinin süreleri şimdilik hayali.'), dugme('Kapat', kapat)];
  if ($('okulD').open) $('okulDI').replaceChildren(...icerik.filter(Boolean)); else pencere(...icerik);
}
function anilar() {
  const o = oda(), dk = o.seans.reduce((t, x) => t + x.dk, 0), g = Math.round((tarih(gun()) - tarih(o.bas)) / 864e5) + 1, uzun = Math.max(0, ...o.seans.map(x => x.dk)), kutu = (b, t) => el('div', {}, el('b', {textContent:b}), el('small', {textContent:t}));
  pencere(el('h2', {className:'b2 orta', textContent:kim === 'cift' ? adi() + ' ve ' + o.ad : o.ad}), el('p', {className:'orta sonuk', textContent:tarih(o.bas).toLocaleDateString('tr-TR', {day:'numeric', month:'long', year:'numeric'}) + ' gününden beri'}), el('div', {className:'anilar'}, kutu(g + '. gün', 'beraber'), kutu(O.yazSure(dk), 'toplam çalışma'), kutu(o.seans.length, 'ortak çiçek'), kutu(uzun ? O.yazSure(uzun) : '0 dakika', 'en uzun seans')), ayrac('Oda kodu: ' + o.kod), dugme('Kapat', kapat));
}

/* ---------- zaman ---------- */
setInterval(() => { const a = ok.aktif; if (!a || document.hidden) return; const t = Date.now(), k = (a.son - t) / 1000; if (k <= 0) return bitti(); if ((t / 5000 | 0) !== (a.gorulme / 5000 | 0)) { a.gorulme = t; kaydet(); } if ($('okSure')) { $('okSure').textContent = O.saat(k); $('okBar').style.width = (1 - k * 1000 / (a.son - a.bas)) * 100 + '%'; } }, 250);
const don = t => { const a = ok.aktif; if (!a) return; kim = a.kim; ekran = kim === 'cift' ? 'ikimiz' : 'sinif'; if ((Math.min(Date.now(), a.son) - t) / 1000 > KURAL.bekleme) birak(true); else if (Date.now() >= a.son) bitti(); else ciz(); };
document.addEventListener('visibilitychange', () => { if (!ok.aktif) return; if (document.hidden) { ayril = Date.now(); ok.aktif.gorulme = ayril; kaydet(); } else if (ayril) { const t = ayril; ayril = 0; don(t); } });
window.OKUL = { ac() { if (!ok.aktif && !bitis) { ekran = 'giris'; tepki = null; secili = null; } ciz(); } };
if (ok.aktif) { const t = ok.aktif.gorulme; O.git('okul'); don(t); }
}
