/* OKUL: ikimiz ve grup. Odalar, davetler, notlar ve süreler Supabase'ten gelir (supabase/2-odalar.sql).
   Süren seansın sayacı bu telefonda işler: internet gitse de seans bozulmaz, bağlanınca sonucu gönderilir. */
{
const O = window.OYUN, {s, $, el, KURAL, CICEK, KURK, kaydet, gun, tarih, adi} = O, ok = s.okul;
delete ok.cift; delete ok.grup; if (ok.aktif && !ok.aktif.ortak) ok.aktif = null; ok.bekleyen = ok.bekleyen || [];
const SUSLER = { not:['Not kâğıdı',0,21], kalp:['Kalpli not',0,20], foto:['Fotoğraf',0,20], yildiz:['Yıldız',5,14], muz:['Muz',5,14], futbol:['Futbol posteri',10,20], muzik:['Müzik posteri',10,20], ayna:['Ayna',10,17], saksi:['Minik saksı',10,12] };
const TEPKI = [
  ['c-tokat', (v, y) => v ? `${y} sana tokat attı!` : `Sen ona tokat attın!`],
  ['c-sandalye', (v, y) => v ? `${y} sandalyeni çekti!` : `${nin(y)} sandalyesini çektin!`],
  ['c-trip', (v, y) => v ? `${y} sana trip atıyor.` : `Ona trip atıyorsun.`]
];
let ekran = 'giris', kim = 'cift', dolapKim = 'cift', secili = null, bAy = 0, tepki = null, bitis = null, dkSec = 25, ayril = 0;
/* ---------- sunucu ---------- */
const D = {cift:null, grup:null}; // {oda, uye, ortak, gecmis, parca}
let durum = 'yok', eminAcik = false, sonraki = 0, davetler = [], alt = '';
const B = () => window.BULUT, benId = () => B() && B().kisi(), veri = () => D[kim], digerleri = d => d.uye.filter(u => u.id !== benId()), es = () => digerleri(D.cift)[0];
const HATA = {kod_yok:'Bu kodla oda bulunamadı', oda_dolu:'Bu oda dolu', oda_siniri:'Zaten bir odan var', yalniz:'Önce onun da odaya girmesi lazım', suruyor:'O hâlâ çalışıyor, bitince yine başlarsınız', bitmek_uzere:'Seans bitmek üzere, sonrakine katıl', giris_yok:'Önce giriş yapman lazım'};
const hataYaz = e => { const m = String(e && e.message || e), k = Object.keys(HATA).find(q => m.includes(q)); balon(k ? HATA[k] : e && ['PGRST202','PGRST205'].includes(e.code) ? 'Veritabanının 2. adımı eksik' : 'Şu an bağlanamadı, tekrar dene', 3200); };
const dene = async f => { try { return await f(); } catch (e) { console.warn('okul', e); hataYaz(e); return null; } };
const ms = t => Date.parse(t);
async function odalariAl() {
  const l = await B().tablo(q => q.from('oda').select('id,tur,ad,kod,bas').order('bas'));
  ['cift','grup'].forEach(k => { const q = l.find(x => x.tur === k); D[k] = q ? {uye:[], gecmis:[], parca:[], ortak:null, ...(D[k] && D[k].oda.id === q.id ? D[k] : {}), oda:q} : null; });
  await Promise.all(['cift','grup'].filter(k => D[k]).map(k => tazele(k, true))); durum = 'hazir';
}
const izi = d => JSON.stringify([d.oda, d.uye, d.parca, d.gecmis.length, d.ortak && [d.ortak.id, d.ortak.bas, d.ortak.kisiler.map(k => [k.id, k.durum, k.once > 45])]]);
async function tazele(k, hepsi) {
  const d = D[k]; if (!d) return; const once = izi(d), t0 = Date.now(), q = await B().rpc('oda_durum', {p_oda:d.oda.id, p_gun:gun()}); if (D[k] !== d) return;
  d.oda = q.oda; d.uye = q.uye || []; const eski = d.ortak; d.ortak = q.ortak; if (d.ortak) d.ortak.fark = (t0 + Date.now()) / 2 - ms(d.ortak.simdi);
  if (hepsi || (eski && (!d.ortak || d.ortak.id !== eski.id || JSON.stringify(eski.kisiler.map(x => x.durum)) !== JSON.stringify(d.ortak.kisiler.map(x => x.durum))))) d.gecmis = await B().sayfali('oda_gecmis', {p_oda:d.oda.id});
  if (hepsi || ekran === 'dolap') { const p = await B().tablo(z => z.from('parca').select('id,sahip,kim,tur,x,y,yazi,foto,gun').eq('oda', d.oda.id).order('olus')); if (!surukle) d.parca = p; }
  ortakIsle(k); if (once !== izi(d) && k === kim && gorunur() && !eminAcik && !surukle && ekran !== 'giris') ciz();
}
const surer = o => o && o.bas && ms(o.son) + o.fark > Date.now(), bekler = o => o && !o.bas;
function ortakIsle(k) {
  const o = D[k].ortak; if (!o) return; const ben = o.kisiler.find(x => x.id === benId()), baska = o.kisiler.filter(x => x.id !== benId());
  if (!ok.aktif && !s.aktif && !bitis && ben && ben.durum === 'calisiyor' && surer(o) && ok.kapali !== o.id && ms(o.son) + o.fark - Date.now() > 5000) {
    const son = ms(o.son) + o.fark; kim = k; ekran = k === 'cift' ? 'ikimiz' : 'sinif'; tepki = null; ok.aktif = {kim:k, ortak:o.id, dk:ben.dk || o.dk, bas:son - (ben.dk || o.dk) * O.DAKIKA, son, gorulme:Date.now(), cicek:CICEK[o.cicek] ? o.cicek : 'lale', tek:false}; O.ekranAcik(); O.titre([40, 60, 40]); kaydet(); ciz(); return;
  }
  const a = ok.aktif; if (!a || a.ortak !== o.id) return;
  a.yalniz = !baska.some(x => x.durum !== 'birakti');
  if (k === 'cift' && !a.tek && a.yalniz && baska.length) { a.tek = true; tepki = [TEPKI[baska[0].tepki] || TEPKI[2], false]; O.titre([80, 60, 80]); kaydet(); if (!eminAcik) ciz(); setTimeout(() => { if (tepki && ok.aktif) { tepki = null; if (!eminAcik) ciz(); } }, 5000); }
}
// Bırakma ve bitirme: internet yoksa sıraya girer
let yolda = false;
async function gonder(f, a) { if (f) { ok.bekleyen.push([f, a]); kaydet(); } if (yolda || !benId()) return; yolda = true; try { while (ok.bekleyen.length) { const [g, b] = ok.bekleyen[0]; try { await B().rpc(g, b); } catch (e) { if (!e.code) break; } ok.bekleyen.shift(); kaydet(); } } finally { yolda = false; } sonraki = 0; }
const gorunur = () => !document.hidden && $('okStage').getClientRects().length > 0;
async function yokla() {
  if (document.hidden || !benId() || Date.now() < sonraki) return; sonraki = Date.now() + 60000;
  try {
    if (ok.bekleyen.length) await gonder();
    if (ok.aktif) { if (!D[ok.aktif.kim]) await odalariAl(); else await tazele(ok.aktif.kim); }
    else if (gorunur()) { if (durum !== 'hazir' || !D[kim]) { const b = durum; await odalariAl(); if ((b !== 'hazir' || D[kim]) && !document.activeElement.matches('#okulPanel input')) ciz(); } else await tazele(kim); }
    if (!ok.aktif && !s.aktif) { davetler = await B().rpc('davetlerim', {}); davetGor(); }
    sonraki = Date.now() + (ok.aktif ? 7000 : !gorunur() ? 20000 : veri() && bekler(veri().ortak) ? 2500 : 5000);
  } catch (e) { console.warn('okul', e); if (gorunur() && durum === 'yok') { durum = 'hata'; ciz(); } sonraki = Date.now() + 12000; }
}
function davetGor() { const d = davetler[0], b = $('davet'); b.hidden = !d || !!ok.aktif || !!s.aktif || (gorunur() && kim === d.tur && ekran !== 'giris'); if (!d) return; b.textContent = d.ad + (d.tur === 'cift' ? ' seni bekliyor, ' : ' grupta başladı, ') + d.dk + ' dk'; b.onclick = () => { b.hidden = true; O.git('okul'); kim = d.tur; ekran = d.tur === 'cift' ? 'ikimiz' : 'sinif'; tepki = null; bitis = null; sonraki = 0; ciz(); yokla(); }; }
const oda = () => { const d = veri(); return {...d.oda, seans:d.gecmis}; }, ayrac = t => el('p', {className:'minik', textContent:t});
const dugme = (yazi, f, cls = 'ana') => el('button', {type:'button', className:cls, textContent:yazi, onclick:f});
const panel = (...c) => $('okulPanel').replaceChildren(el('div', {}, ...c.filter(Boolean)));
const sahne = (ark, ...c) => $('okStage').replaceChildren(el('img', {className:'zemin', src:'assets/' + ark + '.webp', alt:'', draggable:false}), ...c.filter(Boolean));
const yer = (e, l, t, w) => { e.style.left = l + '%'; e.style.top = t + '%'; if (w) e.style.width = w + '%'; return e; };
let balonT; const balon = (t, ms = 2400) => { const b = $('okBalon'); b.textContent = t; b.hidden = false; b.style.left = '50%'; b.style.top = '40%'; clearTimeout(balonT); balonT = setTimeout(() => { b.hidden = true; }, ms); };

/* İki maymunlu görsel: solda a rengi, sağda b rengi. kişi {kurk, ek} ya da null = kendi maymunum */
const onbellek = new Map();
function ciftBoya(ad, a, b) {
  const ek = [a, b].map(v => v ? v.ek || '' : O.ekim()); [a, b] = [a, b].map(v => v ? KURK[v.kurk] ? v.kurk : 'kahve' : s.kurk);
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
const pozu = (ad, u) => u && u.id !== benId() ? O.poziAl(ad, KURK[u.kurk] ? u.kurk : 'kahve', u.goz === undefined ? 'kahve' : u.goz, u.ek || '') : O.poziAl(ad);
const ciftGor = (ad, a, b, cls = '') => { const i = el('img', {alt:''}), d = yer(el('div', {className:'cift ' + cls}, i), 7, 45, 86); ciftBoya(ad, a, b).then(u => { i.src = u; }); return d; };
const tekGor = (ad, k, x, y, w, cls = '') => { const i = el('img', {alt:''}), d = el('div', {className:'tek ' + cls}, i); pozu(ad, k).then(u => { i.src = u; }); return yer(d, x - w / 2, y - w * .9, w); };
const isim = (t, x, y, alt) => yer(el('span', {className:'isim'}, t, alt ? el('small', {textContent:alt}) : ''), x, y);

/* ---------- ekranlar ---------- */
function ciz() {
  eminAcik = false; if (ekran !== 'giris' && (!benId() || durum !== 'hazir') && !ok.aktif && !bitis && !tepki) { if (ekran !== 'ikimiz' && ekran !== 'sinif') ekran = 'giris'; }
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
  panel(el('h2', {className:'orta b1', textContent:'Kiminle çalışalım?'}), el('div', {className:'sira'}, dugme('İkimiz', git('cift', 'ikimiz'), 'ana ikinci'), dugme('Grubum', git('grup', 'sinif'), 'ana ikinci')), ok.davetKod ? el('div', {className:'liste'}, el('p', {className:'orta', textContent:'Bir odaya davet edildin.'}), dugme('Davet edildiğim odaya gir', () => kodlaGir(ok.davetKod))) : null);
  [...$('okulPanel').querySelectorAll('.sira .ana')].forEach(b => { b.style.flex = 1; });
}

/* Oda kurma: oda bir kez kurulur, silinmez */
async function kodlaGir(v) {
  if (!benId()) { ekran = 'ikimiz'; return ciz(); }
  const q = await dene(() => B().rpc('oda_gir', {p_kod:v.trim().toUpperCase()})); if (!q) { delete ok.davetKod; kaydet(); return; }
  delete ok.davetKod; kaydet(); kim = q.tur; ekran = kim === 'cift' ? 'ikimiz' : 'sinif'; await dene(odalariAl); ciz();
}
function kurma(cift) {
  const ark = [tekGor('dur', null, 50, 92, 58, 'nefes')]; sahne(cift ? 'ark-ikimiz' : 'ark-sinif', ...ark);
  if (!B() || !B().acik) return panel(el('p', {className:'orta', textContent:'Beraber çalışma, uygulamanın kendi sitesinde açılır.'}));
  if (!benId()) return panel(el('h2', {className:'orta b2', textContent:'Önce giriş yapalım'}), el('p', {className:'orta sonuk', textContent:'Aynı odada buluşmak için ikinizin de Google ile giriş yapması lazım.'}), dugme('Google ile giriş yap', () => B().gir()));
  if (durum === 'hata') return panel(el('p', {className:'orta', textContent:'Şu an bağlanamadı.'}), dugme('Tekrar dene', () => { durum = 'yok'; sonraki = 0; ciz(); yokla(); }));
  if (durum !== 'hazir') return panel(el('p', {className:'orta sonuk', textContent:'Oda açılıyor'}));
  const ad = el('input', {type:'text', maxLength:16, placeholder:'Grubun adı', autocomplete:'off'}), k = el('input', {type:'text', maxLength:8, placeholder:'Sana gelen kod', autocomplete:'off', autocapitalize:'characters', value:ok.davetKod || ''}); ad.setAttribute('aria-label', ad.placeholder); k.setAttribute('aria-label', k.placeholder);
  const kur = dugme('Oda kur', async () => { kur.disabled = true; const q = await dene(() => B().rpc('oda_kur', {p_tur:cift ? 'cift' : 'grup', p_ad:cift ? 'İkimiz' : ad.value.trim() || 'Bizim sınıf'})); if (q) await dene(odalariAl); kur.disabled = false; if (q) ciz(); });
  panel(el('h2', {className:'orta b2', textContent:cift ? 'İkinizin odası' : 'Grubun odası'}), cift ? null : ad, kur, ayrac('Biriniz kursun, diğeri gelen kodla girsin.'), el('div', {className:'kodG'}, k, dugme('Gir', () => k.value.trim() ? kodlaGir(k.value) : k.focus(), 'ana ikinci')));
}
const link = () => location.origin + location.pathname + '#oda=' + veri().oda.kod;
const kodKutu = () => el('div', {className:'kodK'}, el('small', {textContent:'Oda kodu'}), el('b', {textContent:veri().oda.kod}));
const paylas = async () => { const yazi = `Muzcuk Odak’ta odama gel. Kodumuz ${veri().oda.kod}`; if (window.UYG && window.UYG.paylas(yazi + '\n' + link())) return; try { if (navigator.share) await navigator.share({text:yazi, url:link()}); else { await navigator.clipboard.writeText(yazi + '\n' + link()); balon('Kopyalandı'); } } catch (e) { if (e.name !== 'AbortError') balon('Kodu elle gönderebilirsin'); } };

const sureler = () => { const d = el('div', {className:'sira'}); d.append(...O.SURE.filter(q => q[0] >= 25).map(([v, ad]) => { const b = dugme(ad, () => { dkSec = v; ciz(); }, 'cip'); b.setAttribute('aria-pressed', v === dkSec); return b; })); return d; };
const sayac = () => [el('p', {className:'sure', id:'okSure', textContent:O.saat((ok.aktif.son - Date.now()) / 1000)}), (() => { const c = el('div', {className:'cubuk'}, el('i', {id:'okBar'})); return c; })()];
async function basla() {
  O.sesAc(); tepki = null; const d = veri(), b = $('okulPanel').querySelector('.ana'); if (b) b.disabled = true;
  const q = await dene(() => B().rpc('ortak_basla', {p_oda:d.oda.id, p_dk:dkSec, p_cicek:s.cicek, p_gun:gun()})); if (b) b.disabled = false; if (!q) { sonraki = 0; return; }
  q.fark = Date.now() - ms(q.simdi); d.ortak = q; ortakIsle(kim); sonraki = Date.now() + 1500; if (!ok.aktif) ciz();
}
function emin() { eminAcik = true; panel(el('h2', {className:'orta b1', textContent:'Bırakıyor musun?'}), el('p', {className:'orta sonuk', textContent:kim === 'cift' ? es().ad + ' bunu yanına bırakmaz.' : 'Grup sensiz devam eder.'}), dugme('Devam et', ciz), dugme('Bırak', birak, 'sade')); }
function birak() {
  const a = ok.aktif; if (!a) return; const n = Math.random() * 3 | 0; eminAcik = false; kim = a.kim; ekran = kim === 'cift' ? 'ikimiz' : 'sinif';
  if (kim === 'cift' && !a.tek) { tepki = [TEPKI[n], true]; O.titre([80, 60, 80]); }
  ok.kapali = a.ortak; ok.aktif = null; O.ekranBirak(); kaydet(); gonder('ortak_birak', {p_id:a.ortak, p_tepki:n}); ciz();
}
function bitti() {
  const a = ok.aktif; eminAcik = false; ok.kapali = a.ortak; ok.aktif = null; O.ekranBirak(); if (a.kim === 'grup') a.tek = !!a.yalniz; const muz = Math.floor(a.dk / KURAL.muzHer) + KURAL.bonus * Math.floor(a.dk / 25); s.muz += muz; s.seanslar.push({t:a.bas, gun:gun(), dk:a.dk, etiket:'ders', cicek:a.cicek}); kim = a.kim;
  if (a.tek) O.yeniEsya({tur:a.cicek, dk:a.dk, etiket:'ders'}); gonder('ortak_bitir', {p_id:a.ortak}); bitis = {muz, cicek:a.cicek, tek:a.tek}; tepki = null; ekran = kim === 'cift' ? 'ikimiz' : 'sinif'; kaydet(); O.sayilar(); O.zil([523, 659, 784, 1047]); ciz();
}
const bittiPanel = () => { const b = bitis, c = O.kucuk(CICEK[b.cicek][0]); return [el('h1', {className:'orta b1', textContent:b.tek ? 'Sen bitirdin!' : 'Başardınız!'}), el('p', {className:'orta sonuk', textContent:b.tek ? `${b.muz} muz kazandın. ${CICEK[b.cicek][0]} bu sefer kendi bahçene geldi.` : `${b.muz} muz ve ortak bahçenize bir ${c}.`}), dugme(b.tek ? 'Tamam' : 'Bahçemize bak', () => { bitis = null; if (!b.tek) { bAy = 0; ekran = 'bahce'; } ciz(); }), b.tek ? null : dugme('Odaya dön', () => { bitis = null; ciz(); }, 'sade')]; };

function ikimiz() {
  $('okBas').textContent = 'İkimiz'; const d = D.cift, c = d && es() || {ad:'Maymun', kurk:'kahve'};
  if (!d && !ok.aktif && !bitis) return kurma(true);
  const ben = null, ad = [isim(c.ad, 27, 93.5), isim(adi(), 73, 93.5)];
  if (tepki) { const [t, v] = tepki; sahne('ark-ikimiz', ciftGor(t[0], v ? c : ben, v ? ben : c, 'salla'), isim(v ? c.ad : adi(), 27, 93.5), isim(v ? adi() : c.ad, 73, 93.5)); panel(el('h2', {className:'orta b1', textContent:t[1](v, c.ad)}), el('p', {className:'orta sonuk', textContent:v ? 'Çift çiçeği gelmedi. Beraber bir seans barıştırır.' : c.ad + ' bıraktı, sen devam ediyorsun.'}), dugme(v ? 'Tamam' : 'Devam et', () => { tepki = null; ciz(); })); return; }
  if (bitis) { sahne('ark-ikimiz', ciftGor(bitis.tek ? 'c-trip' : 'c-saril', c, ben, bitis.tek ? '' : 'mutlu'), ...ad); panel(...bittiPanel()); return; }
  const o = d && d.ortak, onun = o && o.kisiler.find(k => k.id === c.id);
  if (ok.aktif) { const a = ok.aktif, uzak = !a.tek && onun && onun.once > 45; sahne('ark-ikimiz', ...(a.tek ? [tekGor('uyku', c, 24, 92, 46), tekGor('calis', ben, 66, 92, 62)] : [ciftGor('c-calis', c, ben, 'nefes')]), ...ad); panel(...sayac(), el('p', {className:'orta sonuk', textContent:a.tek ? 'Tek başına devam ediyorsun' : uzak ? c.ad + ' şu an görünmüyor, sen devam et' : CICEK[a.cicek][0] + ' ikiniz için büyüyor'}), dugme('Bırak', emin, 'sade')); return; }
  if (!es()) { sahne('ark-ikimiz', tekGor('dur', ben, 71, 92, 56, 'nefes'), isim(adi(), 73, 93.5)); panel(el('h2', {className:'orta b2', textContent:'Odanız hazır'}), kodKutu(), dugme('Kodu gönder', paylas), ayrac('O da giriş yapıp bu kodu yazınca burada belirecek.')); return; }
  const calisir = c.calisiyor || (surer(o) && onun && onun.durum === 'calisiyor');
  sahne('ark-ikimiz', tekGor(calisir ? 'calis' : 'dur', c, 29, 92, 56, 'nefes'), tekGor('dur', ben, 71, 92, 56, 'nefes'), ...ad);
  const alt = menu(['Notlar', () => { dolapKim = 'cift'; ekran = 'dolap'; ciz(); }]);
  if (bekler(o)) { const cc = CICEK[o.cicek] ? CICEK[o.cicek][0] : 'Lale', benim = o.kuran === benId(); return panel(el('h2', {className:'orta b2', textContent:benim ? c.ad + ' bekleniyor' : c.ad + ' seni bekliyor'}), el('p', {className:'orta sonuk', textContent:`${O.yazSure(o.dk)}, ${cc} büyüyecek.` + (benim ? ' O da katılınca sayaç ikinizde birden başlar.' : '')}), benim ? dugme('Vazgeç', async () => { await dene(() => B().rpc('ortak_vazgec', {p_id:o.id})); d.ortak = null; ciz(); }, 'ana ikinci') : dugme('Katıl', basla), alt); }
  panel(calisir ? el('p', {className:'orta', textContent:c.ad + ' şu an çalışıyor'}) : sureler(), surer(o) ? ayrac('Bitince beraber yeni seans başlatabilirsiniz.') : dugme('Beraber çalış', basla), alt);
}
const menu = ilk => el('div', {className:'sira'}, dugme(ilk[0], ilk[1], 'cip'), dugme('Bahçe', () => { bAy = 0; ekran = 'bahce'; ciz(); }, 'cip'), dugme('Anılar', anilar, 'cip'), dugme('Süreler', ozetAc, 'cip'));

const SIRA = [[50,97],[27,67],[50,67],[73,67],[21,82],[41,82],[60,82],[80,82],[24,97],[76,97]];
function sinif() {
  const d = D.grup; $('okBas').textContent = d ? d.oda.ad : 'Grubum';
  if (!d && !ok.aktif && !bitis) return kurma(false);
  const o = d && d.ortak, su = surer(o), icinde = id => su && o.kisiler.some(k => k.id === id && k.durum === 'calisiyor'), bugun = s.seanslar.reduce((t, x) => t + (x.gun === gun() ? x.dk : 0), 0);
  const hep = [{id:benId(), ad:adi(), dk:bugun, c:!!ok.aktif, ben:true, kus:d && (d.uye.find(u => u.id === benId()) || {}).kus}, ...(d ? digerleri(d).map(u => ({...u, c:u.calisiyor || icinde(u.id)})) : [])], top = hep.reduce((t, u) => t + u.dk, 0);
  const kisi = (u, i) => { const cok = hep.length > 6, [x, y] = (cok ? SIRA : [[50, 95], [23, 74], [77, 74], [50, 66], [18, 95], [82, 95]])[i], w = cok ? 19 : y > 80 ? 30 : 25, im = el('img', {alt:''}), b = el('button', {type:'button', className:'sira3', onclick:() => { if (ok.aktif) return; dolapKim = u.id; ekran = 'dolap'; ciz(); }}, im); b.setAttribute('aria-label', nin(u.ad) + ' dolabı'); yer(b, x, y, w); b.style.zIndex = Math.round(y); pozu(bitis && u.ben ? 'sevin' : u.c ? 'calis' : u.kus ? 'kus' : u.ben ? 'dur' : 'uyku', u).then(q => { im.src = q; }); return [b, isim(u.ad, x, y - 3.4, kisaSure(u.dk))]; };
  sahne('ark-sinif', el('div', {className:'tahta'}, el('b', {textContent:d ? d.oda.ad : 'Grubum'}), el('span', {textContent:'Bugün ' + O.yazSure(top)})), ...hep.slice(0, 10).flatMap(kisi));
  if (bitis) return panel(...bittiPanel());
  if (ok.aktif) return panel(...sayac(), el('p', {className:'orta sonuk', textContent:CICEK[ok.aktif.cicek][0] + ' grup bahçesi için büyüyor'}), dugme('Bırak', emin, 'sade'));
  const alt = menu(['Dolaplar', () => { dolapKim = benId(); ekran = 'dolap'; ciz(); }]);
  if (hep.length === 1) return panel(kodKutu(), dugme('Kodu gönder', paylas), ayrac('Arkadaşların bu kodla girince sınıfta belirecek.'), alt);
  if (su) { const kl = Math.floor((ms(o.son) + o.fark - Date.now()) / 60000), kim2 = hep.filter(u => icinde(u.id)).map(u => u.ad).join(', '); if (kim2) return panel(el('h2', {className:'orta b2', textContent:'Şu an çalışıyorlar'}), el('p', {className:'orta sonuk', textContent:`${kim2}. ${kl} dakika kaldı.`}), kl >= 5 ? dugme('Katıl', basla) : null, alt); }
  panel(sureler(), dugme('Beraber başla', basla), alt);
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
let surukle = false;
const dolapL = () => veri().parca.filter(p => dolapKim === 'cift' ? !p.sahip : p.sahip === dolapKim), kimAd = id => id === benId() ? adi() : (veri().uye.find(u => u.id === id) || {ad:'Biri'}).ad, aci = id => parseInt(id.slice(0, 4), 16) % 13 - 6;
function dolap() {
  const l = dolapL(), bana = dolapKim === benId(), benim = bana || dolapKim === 'cift'; $('okBas').textContent = dolapKim === 'cift' ? 'İkimizin dolabı' : bana ? 'Dolabım' : nin(kimAd(dolapKim)) + ' dolabı';
  const parca = e => {
    const b = el('button', {type:'button', className:'sus s-' + e.tur + (secili === e.id ? ' sec' : '')}, el('img', {src:'assets/d-' + e.tur + '.webp', alt:SUSLER[e.tur][0], draggable:false})); yer(b, e.x, e.y, SUSLER[e.tur][2]); b.style.setProperty('--r', aci(e.id) + 'deg');
    if (e.yazi) b.append(yaziGor(e.yazi, e.tur)); if (e.foto) b.append(el('img', {className:'fo', src:e.foto, alt:'Fotoğraf'}));
    let t = null; const oynar = benim || e.kim === benId();
    b.onpointerdown = q => { t = {x:q.clientX, y:q.clientY, ex:e.x, ey:e.y, git:false}; try { b.setPointerCapture(q.pointerId); } catch (h) {} };
    b.onpointermove = q => { if (!t || !oynar) return; const r = $('okStage').getBoundingClientRect(), dx = q.clientX - t.x, dy = q.clientY - t.y; if (Math.hypot(dx, dy) > 6) t.git = surukle = true; if (t.git) { e.x = Math.max(38, Math.min(80, t.ex + dx / r.width * 100)); e.y = Math.max(22, Math.min(71, t.ey + dy / r.height * 100)); yer(b, e.x, e.y); } };
    b.onpointerup = () => { if (!t) return; const g = t.git; t = null; surukle = false; if (g) dene(() => B().tablo(z => z.from('parca').update({x:e.x, y:e.y}).eq('id', e.id))); else { secili = secili === e.id ? null : e.id; ciz(); } };
    return b;
  };
  sahne('ark-dolap', ...l.map(parca));
  const kisiler = dolapKim === 'cift' ? null : el('div', {className:'sira'}, ...[benId(), ...digerleri(veri()).map(u => u.id)].map(k => { const b = dugme(k === benId() ? 'Benim' : kimAd(k), () => { dolapKim = k; secili = null; ciz(); }, 'cip'); b.setAttribute('aria-pressed', k === dolapKim); return b; }));
  const e = l.find(q => q.id === secili);
  if (e) return panel(e.yazi ? el('p', {className:'orta b2', textContent:e.yazi}) : el('p', {className:'orta b2', textContent:SUSLER[e.tur][0]}), e.kim ? ayrac(kimAd(e.kim) + ' bıraktı' + (e.gun ? ', ' + O.guzelGun(e.gun) : '')) : null, benim || e.kim === benId() ? dugme('Çıkar', async () => { const v = veri(); v.parca = v.parca.filter(q => q.id !== e.id); secili = null; ciz(); await dene(() => B().tablo(z => z.from('parca').delete().eq('id', e.id))); }, 'ana ikinci') : null, dugme('Kapat', () => { secili = null; ciz(); }, 'sade'));
  const koy = async (tur, ek = {}) => { const aday = Array.from({length:24}, () => [44 + Math.random() * 30, tur === 'saksi' ? 70 : 25 + Math.random() * 38]), uzak = p => Math.min(99, ...l.map(q => Math.hypot(q.x - p[0], (q.y - p[1]) * 1.33))), [x, y] = aday.sort((a, b) => uzak(b) - uzak(a))[0]; const v = veri(), q = await dene(() => B().tablo(z => z.from('parca').insert({oda:v.oda.id, sahip:dolapKim === 'cift' ? null : dolapKim, tur, x, y, gun:gun(), ...ek}).select('id,sahip,kim,tur,x,y,yazi,foto,gun').single())); if (q) { v.parca.push(q); ciz(); } return !!q; };
  const tepsi = el('div', {className:'sira'}, ...Object.entries(SUSLER).filter(([k]) => benim || k === 'not' || k === 'kalp').map(([k, v]) => { const var_ = !v[1] || ok.sahip.includes(k), b = el('button', {type:'button', className:'cip res', onclick:() => { if (k === 'not' || k === 'kalp') return notYaz(k, koy); if (k === 'foto') return fotoSec(koy); if (!var_) { if (!O.ode(v[1])) return balon('Bunun için ' + v[1] + ' muz gerekiyor'); ok.sahip.push(k); kaydet(); O.sayilar(); } koy(k); }}, el('img', {src:'assets/d-' + k + '.webp', alt:''})); b.style.flex = '0 0 64px'; if (!var_) b.append(el('b', {textContent:v[1]})); b.setAttribute('aria-label', v[0] + (var_ ? '' : ', ' + v[1] + ' muz')); return b; }));
  panel(kisiler, tepsi, ayrac(dolapKim === 'cift' ? 'Buradaki notları sadece ikiniz görürsünüz.' : benim ? 'Sürükleyip yerleştir. Notları bütün grup görür.' : kimAd(dolapKim) + ' için not bırakabilirsin. Bütün grup görür.'));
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
let ozetRows = [];
const ozetVeri = () => veri().uye.map(u => { const g = {}; if (u.id === benId()) s.seanslar.forEach(x => { g[x.gun] = (g[x.gun] || 0) + x.dk; }); else ozetRows.forEach(x => { if (x.kisi === u.id) g[x.gun] = (g[x.gun] || 0) + +x.dk; }); return {...u, ad:u.id === benId() ? adi() : u.ad, ben:u.id === benId(), gunler:g}; });
async function ozetAc() { ozetSec = 'hafta'; ozetKim = null; const q = await dene(() => B().sayfali('oda_ozet', {p_oda:veri().oda.id})); if (!q) return; ozetRows = q; ozet(); }
const ARALIK = [['bugun','Bugün'],['hafta','Bu hafta'],['ay','Bu ay'],['hep','Toplam']];
let ozetSec = 'hafta', ozetKim = null;
const haftaninGunleri = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return Array.from({length:7}, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return gun(x); }); };
const topla = (g, sec) => { const b = gun(), ilk = sec === 'bugun' ? b : sec === 'hafta' ? haftaninGunleri()[0] : sec === 'ay' ? b.slice(0, 8) + '01' : ''; return Object.entries(g).reduce((t, [k, v]) => t + (k >= ilk && k <= b ? v : 0), 0); };
const kisaSure = d => { const h = d / 60 | 0; return [h && h + ' sa', (d % 60 || !h) && d % 60 + ' dk'].filter(Boolean).join(' '); };
const yuz = u => { const i = el('img', {alt:''}); pozu('dur', u).then(q => { i.src = q; }); return el('span', {className:'yuz'}, el('span', {}, i)); };
function ozet() {
  const grup = kim === 'grup', l = ozetVeri().map(u => ({...u, dk:topla(u.gunler, ozetSec)})), top = l.reduce((t, u) => t + u.dk, 0), mx = Math.max(1, ...l.map(u => u.dk));
  if (grup) l.sort((a, b) => b.dk - a.dk);
  const sec = el('div', {className:'sira'}, ...ARALIK.map(([k, ad]) => { const b = dugme(ad, () => { ozetSec = k; ozet(); }, 'cip'); b.setAttribute('aria-pressed', k === ozetSec); return b; }));
  const satir = (u, i) => {
    const acik = ozetKim === u.id, cb = el('i'), f = yuz(u); cb.style.width = u.dk / mx * 100 + '%';
    if (grup && !i && u.dk) { const t = el('span', {className:'tac'}); t.innerHTML = '<svg viewBox="0 0 60 44" role="img" aria-label="Birinci"><use href="#muzI" width="26" height="24" transform="translate(1 12) rotate(-8 13 12)"/><use href="#muzI" width="26" height="24" transform="translate(59 12) scale(-1 1) rotate(-8 13 12)"/><use href="#muzI" width="30" height="28" transform="translate(16 -2) rotate(38 15 14)"/><rect x="8" y="30" width="44" height="11" rx="5.500" fill="#FFCE4F" stroke="#43190A" stroke-width="2.600"/><circle cx="30" cy="35.500" r="2.800" fill="#E45B74"/></svg>'; f.append(t); }
    const b = el('button', {type:'button', className:'ozS', onclick:() => { ozetKim = acik ? null : u.id; ozet(); }}, f, el('span', {className:'ozO'}, el('b', {textContent:u.ad}), grup ? el('div', {className:'cubuk'}, cb) : ''), el('span', {className:'ozD', textContent:kisaSure(u.dk)})); b.setAttribute('aria-expanded', acik); return b;
  };
  const gunler = u => { const hg = haftaninGunleri(), en = Math.max(60, ...hg.map(g => u.gunler[g] || 0)); return el('div', {className:'ozG'}, el('p', {className:'orta', textContent:nin(u.ad) + ' bu haftası'}), el('div', {className:'ozGc'}, ...hg.map((g, i) => { const dk = u.gunler[g] || 0, c = el('i'); c.style.height = dk / en * 64 + 'px'; return el('div', {className:g === gun() ? 'bug' : ''}, el('small', {textContent:g > gun() ? '' : dk ? (dk / 60 | 0) + ':' + String(dk % 60).padStart(2, '0') : '-'}), c, el('span', {textContent:['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i]})); }))); };
  const sonuc = {bugun:'Bugün', hafta:'Bu hafta', ay:'Bu ay', hep:'Şimdiye kadar'}[ozetSec] + ' beraber', secili = l.find(u => u.id === ozetKim);
  const toplam = el('div', {className:'ozT'}, el('span', {textContent:sonuc}), el('b', {textContent:O.yazSure(top)}));
  const govde = grup ? l.flatMap((u, i) => u === secili ? [satir(u, i), gunler(u)] : [satir(u, i)]) : [toplam, el('div', {className:'ozI'}, ...l.map(satir)), secili ? gunler(secili) : null];
  const icerik = [el('h2', {className:'b2 orta', textContent:'Kim ne kadar çalıştı?'}), sec, ...govde, grup ? toplam : null, ayrac('Tek başına çalıştığınız süreler de sayılır.'), dugme('Kapat', kapat)];
  if ($('okulD').open) $('okulDI').replaceChildren(...icerik.filter(Boolean)); else pencere(...icerik);
}
function anilar() {
  const o = oda(), dk = o.seans.reduce((t, x) => t + x.dk, 0), g = Math.round((tarih(gun()) - tarih(o.bas)) / 864e5) + 1, uzun = Math.max(0, ...o.seans.map(x => x.dk)), kutu = (b, t) => el('div', {}, el('b', {textContent:b}), el('small', {textContent:t}));
  pencere(el('h2', {className:'b2 orta', textContent:kim === 'cift' ? adi() + (es() ? ' ve ' + es().ad : '') : o.ad}), el('p', {className:'orta sonuk', textContent:tarih(o.bas).toLocaleDateString('tr-TR', {day:'numeric', month:'long', year:'numeric'}) + ' gününden beri'}), el('div', {className:'anilar'}, kutu(g + '. gün', 'beraber'), kutu(O.yazSure(dk), 'toplam çalışma'), kutu(o.seans.length, 'ortak çiçek'), kutu(uzun ? O.yazSure(uzun) : '0 dakika', 'en uzun seans')), kim === 'grup' || !es() ? kodKutu() : null, kim === 'grup' ? dugme('Kodu gönder', paylas, 'ana ikinci') : null, dugme('Kapat', kapat), kim === 'grup' ? dugme('Gruptan ayrıl', () => { $('okulDI').replaceChildren(el('h2', {className:'b2 orta', textContent:'Gruptan ayrılıyor musun?'}), el('p', {className:'orta sonuk', textContent:'Dolabın silinir. Kodla tekrar girebilirsin.'}), dugme('Vazgeç', kapat), dugme('Ayrıl', async () => { kapat(); const r = await dene(() => B().rpc('gruptan_ayril', {p_oda:o.id}).then(() => 1)); if (r) { await dene(odalariAl); ekran = 'sinif'; ciz(); } }, 'ana ikinci')); }, 'sade') : null);
}

/* ---------- zaman ---------- */
setInterval(() => { const a = ok.aktif; if (!a || document.hidden) return; const t = Date.now(), k = (a.son - t) / 1000; if (k <= 0) return bitti(); if ((t / 5000 | 0) !== (a.gorulme / 5000 | 0)) { a.gorulme = t; kaydet(); } if ($('okSure')) { $('okSure').textContent = O.saat(k); $('okBar').style.width = (1 - k * 1000 / (a.son - a.bas)) * 100 + '%'; } }, 250);
const don = t => { const a = ok.aktif; if (!a) return; kim = a.kim; ekran = kim === 'cift' ? 'ikimiz' : 'sinif'; if ((Math.min(Date.now(), a.son) - t) / 1000 > KURAL.bekleme && !(window.UYG && window.UYG.korudu(a))) birak(); else if (Date.now() >= a.son) bitti(); else ciz(); };
document.addEventListener('visibilitychange', () => { if (!ok.aktif) return; if (document.hidden) { ayril = Date.now(); ok.aktif.gorulme = ayril; kaydet(); } else if (ayril) { const t = ayril; ayril = 0; don(t); } });
setInterval(yokla, 1000); addEventListener('online', () => { sonraki = 0; }); document.addEventListener('visibilitychange', () => { if (!document.hidden) sonraki = 0; });
{ const h = location.hash.match(/^#oda=([a-z0-9]{8})$/i); if (h) { ok.davetKod = h[1].toUpperCase(); kaydet(); history.replaceState(null, '', location.pathname); setTimeout(() => { if (!s.aktif && !ok.aktif) O.git('okul'); }, 0); } }
window.OKUL = { ac() { if (!ok.aktif && !bitis) { ekran = 'giris'; tepki = null; secili = null; } sonraki = 0; ciz(); }, baglandi() { sonraki = 0; if (gorunur()) ciz(); yokla(); }, acikMi:gorunur };
if (ok.aktif) { const t = ok.aktif.gorulme; O.git('okul'); don(t); }
}
