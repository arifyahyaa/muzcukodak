{
/* =====================================================================
   1) KURALLAR: sayıları buradan değiştirebilirsin
   ===================================================================== */
const KURAL = {
  bekleme: 15,          // uygulamadan çıkınca kaç saniye beklesin
  cicekDk: 25,          // en az kaç dakikada çiçek kazanılır
  muzHer: 5,            // kaç dakikada 1 muz
  bonus: 3,             // her 25 dakikada ek muz
  uykuSn: 45,           // odada kaç saniye dokunulmazsa uyusun
  mola: dk => dk >= 100 ? 15 : dk >= 50 ? 10 : 5
};
const FIZIK = {
  yercekimi: 2600,      // büyütürsen daha hızlı sallanır
  surtunme: 1.1,        // büyütürsen daha çabuk durur
  hava: 1.5,            // hızlı çekince ne kadar geride kalsın
  sekme: .38            // yere düşünce ne kadar zıplasın
};
const ETIKET = [['ders','Ders'],['spor','Spor'],['kitap','Kitap'],['yemek','Yemek']];
const SURE = [[10,'10 dk'],[25,'25 dk'],[50,'50 dk'],[120,'2 saat']];
// ad, fiyat (0 = baştan açık), bahçedeki boyu
const CICEK = {
  lale:['Lale',0,1], papatya:['Papatya',0,1], gul:['Gül',0,1], lavanta:['Lavanta',0,1.05], aycicegi:['Ayçiçeği',0,1.25], sakayik:['Şakayık',0,1],
  menekse:['Menekşe',16,.72], nergis:['Nergis',16,.95], gelincik:['Gelincik',16,.95], karanfil:['Karanfil',24,.95], kardelen:['Kardelen',24,.8], sumbul:['Sümbül',24,.85], siklamen:['Siklamen',32,.8], ortanca:['Ortanca',40,.95], zambak:['Zambak',40,1.05]
};
// süsler: [ad, muz, boy]. Boy sahnenin yüzdesi, çit önündeki yerlere sığacak kadar
const SUS = { mantar:['Mantar',12,8.5], ruzgar:['Rüzgâr gülü',12,12], kushane:['Kuş evi',20,14], sepet:['Piknik sepeti',20,9], bank:['Bank',28,9.4], kovan:['Arı kovanı',28,10.5], araba:['El arabası',28,9.2], fener:['Taş fener',36,13], cesme:['Çeşme',60,14] };
const AKS = { papatyaT:['Papatya toka',10,'bas'], bant:['Kırmızı bant',10,'bas'], kurdele:['Fiyonk',15,'bas'], gozluk:['Gözlük',15,'goz'], bere:['Bere',20,'bas'], kulaklik:['Kulaklık',25,'bas'], cicekT:['Çiçek tacı',25,'bas'], sapka:['Aşçı şapkası',30,'bas'], kep:['Mezuniyet kepi',50,'bas'], kolye:['Rabia kolyesi',0,'boyun'], doktor:['Doktor kıyafeti',0,'kiyafet'] };
// Rabia'ya özel hediye: ayarlardaki koda bu yazılınca odaya hediye kutusu gelir
const OZEL = ['kolye','doktor']; // sadece hediyesini açanın marketinde görünür
const HEDIYE_KOD = 'rabia', HEDIYE_NOT = 'Güzel sevgilim Rabia’ya sevgimle,\nArif';
// Hediye açılınca karneye kendiliğinden giren sınavlar: İstanbul Medeniyet Üniversitesi Tıp, Dönem II, 2026-2027
const RABIA_SINAV = [
  ['1. kurul: Kardiyovasküler','2026-10-23'], ['2. kurul: Kan ve Solunum','2026-12-11'], ['3. kurul: Gastrointestinal','2027-01-22'],
  ['4. kurul: Sinir Sistemi','2027-04-02'], ['5. kurul: Endokrin ve Ürogenital','2027-05-07'], ['İyi Hekimlik kurulu','2027-05-12'], ['Bilimsellik kurulu','2027-05-12'],
  ['Final, 09.30','2027-05-26'], ['Final pratik, 13.30','2027-05-26']
];
// Kutlamalar: tarihleri 'AA-GG' olarak yaz (örnek: '03-21'). Boşken görünmez.
const OZEL_GUN = { dogum:['','İyi ki doğdun Rabia!'], yildonum:['','Yıl dönümümüz kutlu olsun!'] };
// Yataktaki ayıcık: dokununca kalp çıkar
const YER = { oda:['Ağaç ev',0], kutup:['Kütüphane',120] };
// oda eşyaları: [ad, muz, nereye]. Duvarda iki yer var, diğerlerinde bir
const ESYA = { keman:['Keman',30,'duvar'], tablo:['Rabia’nın tablosu',0,'duvar'], plak:['Rabia’nın plağı',0,'duvar'], palet:['Boya paleti',20,'duvar'], ay:['Ay posteri',15,'duvar'], muz:['Muz posteri',15,'duvar'], saat:['Duvar saati',20,'duvar'], ip:['Fotoğraf ipi',20,'duvar'], raf:['Çiçekli raf',25,'duvar'], perde:['Perde',25,'perde'], masaL:['Masa lambası',15,'dolap'], kalem:['Kalemlik',10,'dolap'], ayakli:['Ayaklı lamba',30,'yer'], puf:['Puf koltuk',30,'yer'], bitki:['Büyük bitki',20,'yer'] };
const HALI = { yesil:['Yeşil halı',0], pembe:['Pembe halı',15], sari:['Muzlu halı',20] };
// Maymun renkleri: kürk rengi (R,G,B). Kahverengi görsellerin kendi rengi.
const KURK = { kahve:['Kahverengi','#B0582B',null], acik:['Açık','#DDB07C',[222,178,126]], mor:['Mor','#8A6BB8',[138,108,186]], bordo:['Bordo','#84283A',[132,40,58]], yesil:['Koyu yeşil','#4F8068',[80,130,106]], gri:['Gri','#92949E',[148,150,160]] };
const GOZ = { kahve:['Kahverengi','#4A2313',null], ela:['Ela','#9A7434','#A87E38'], yesil:['Yeşil','#4A8A58','#4F9A60'], mavi:['Mavi','#4480B8','#4C8CC8'], gri:['Gri','#7C8896','#8794A2'] };
const SOZ = {
  ders:['Şşt, ders','Bak, burada yazıyorum','Molada seversin','Kalemim düşecek'],
  kus:['Küsüm sana','Hıh!','Önce çalış, sonra konuşuruz'],
  sev:['Mmm, çok güzel','Biraz daha','Orası çok iyi'],
  gidik:['Hihihi','Gıdıklanıyorum!'],
  dil:['Nanik!'],
  kiz:['Yeter ama!','Dürtme!'],
  tut:['Hoooop!','Başım döndü','Daha hızlı!']
};

/* =====================================================================
   2) KAYIT
   ===================================================================== */
const $ = id => document.getElementById(id);
const hepsi = (s, f) => document.querySelectorAll(s).forEach(f);
const ANAHTAR = 'maymun-v1';
const bos = {ad:'', muz:0, hedef:3, hedefGun:'', haftaHedef:15, etiket:'ders', sure:25, ozel:0, cicek:'lale', seanslar:[], kus:null, aktif:null,
  bahce:null, no:1, acik:[], aks:[], takili:[], yerler:['oda'], yer:'oda', sinavlar:[], sulanacak:null, kurk:'kahve', goz:'kahve', hali:'yesil', rabia:0, kirpik:false, okul:{aktif:null, sahip:[], dolap:[]}, odaAcik:[], esya:[], koy:{duvar:[], perde:null, dolap:null, yer:null}, bv:0, album:[], bahceAy:'', kes:[]};
let s = {...bos};
try { s = {...bos, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}')}; } catch (e) {}
delete s.deneme; // eski sürümün deneme modu
let dondu = false; // hesaptaki kayıt yerleştirilirken eski hâl üstüne yazılmasın
const kaydet = () => { if (dondu) return; try { localStorage.setItem(ANAHTAR, JSON.stringify(s)); } catch (e) {} if (window.BULUT) window.BULUT.degisti(); if (window.UYG) window.UYG.degisti(); };
const yerineKoy = v => { dondu = true; try { if (v) localStorage.setItem(ANAHTAR, JSON.stringify({...v, aktif:null, okul:{...bos.okul, ...s.okul, ...(v.okul || {sahip:[], dolap:[]}), aktif:null}})); else localStorage.removeItem(ANAHTAR); } catch (e) {} location.reload(); };
const gun = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const tarih = g => { const [y, a, b] = g.split('-').map(Number); return new Date(y, a - 1, b); };
const guzelGun = g => tarih(g).toLocaleDateString('tr-TR', {day:'numeric', month:'long'});
const yeniEsya = o => { const e = {id:s.no++, yer:null, gun:gun(), ...o}; s.bahce.push(e); return e; };
// her seansın benzersiz zamanı: iki telefonda aynı seans iki kez sayılmaz
{ const v = new Set(s.seanslar.map(x => x.t)); s.seanslar.forEach((x, i) => { if (x.t) return; let t = tarih(x.gun).getTime() + 432e5 + i * 1000; while (v.has(t)) t++; v.add(t); x.t = t; }); }
s.takili = s.takili.filter(k => AKS[k] && (!OZEL.includes(k) || s.rabia === 2));
// Rabia'nın tablosu ve plağı herkeste hazır asılı gelir, bir kereliğine
if (!s.asildi) { s.asildi = true; const d = s.koy.duvar.filter(k => k && k !== 'tablo' && k !== 'plak'); s.koy = {...s.koy, duvar:d.length > 1 ? d : d.length ? ['tablo', d[0]] : ['tablo', 'plak']}; }
function sinavYukle() { if (s.takvimEk) return; s.takvimEk = true; RABIA_SINAV.forEach(([ad, t]) => { if (!s.sinavlar.some(x => x.ad === ad)) s.sinavlar.push({id:s.no++, ad, tarih:t, puan:null}); }); }
if (s.rabia === 2) sinavYukle();
// Kalkan duvar ve halı renklerinin muzunu geri ver
s.odaAcik = s.odaAcik.filter(k => { if (/duvar$/.test(k)) { s.muz += 20; return false; } if (k === 'mavihali') { s.muz += 15; return false; } return true; }); delete s.duvar; if (!HALI[s.hali]) s.hali = 'yesil';
// Eski sürümün kayıtlarını yeni bahçeye taşı
if (!s.bahce) { s.bahce = []; s.seanslar.forEach(x => { if (x.cicek) yeniEsya({tur:x.cicek, gun:x.gun, dk:x.dk, etiket:x.etiket}); }); if (s.kus && !s.kus.id) s.kus.id = yeniEsya({tur:s.kus.cicek, bukuk:true}).id; }
/* Her ayın bir bahçesi var. Ay değişince fotoğrafı albüme girer, süsler elde kalır. */
const ayAdi = a => tarih(a + '-01').toLocaleDateString('tr-TR', {month:'long'});
const buAy = () => gun().slice(0, 7);
function ayBitir() {
  const dikili = s.bahce.filter(e => e.yer);
  if (dikili.some(e => CICEK[e.tur])) s.album.push({ay:s.bahceAy, esya:dikili.map(e => ({tur:e.tur, yer:e.yer, bukuk:e.bukuk}))});
  const kus = s.kus && s.kus.id; let n = 1;
  s.bahce = s.bahce.filter(e => !e.yer || SUS[e.tur] || e.id === kus); s.bahce.forEach(e => { if (e.yer) e.yer = e.id === kus ? n++ : null; });
  s.sulanacak = null; s.bahceAy = buAy(); kaydet();
}
function ayKontrol() { if (!s.bahceAy) s.bahceAy = buAy(); if (s.bahceAy < buAy()) { ayBitir(); return true; } return false; }
ayKontrol();
const bugunDk = (g = gun()) => s.seanslar.reduce((a, x) => a + (x.gun === g ? x.dk : 0), 0);
const yazSure = dk => { const h = Math.floor(dk / 60), m = dk % 60; return [h && h + ' saat', (m || !h) && m + ' dakika'].filter(Boolean).join(' '); };
const saat = sn => { sn = Math.max(0, Math.ceil(sn)); const h = Math.floor(sn / 3600), t = [Math.floor(sn % 3600 / 60), sn % 60].map(v => String(v).padStart(2, '0')).join(':'); return h ? h + ':' + t : t; };
const adi = () => s.ad || 'Maymun';
const kucuk = t => t.toLocaleLowerCase('tr');
const seciliDk = () => s.ozel || s.sure;
const DAKIKA = 60000;
const cicekAcik = k => !CICEK[k][1] || s.acik.includes(k);
const esyaAd = t => (CICEK[t] || SUS[t])[0];
const el = (ad, ozellik = {}, ...cocuk) => { const e = Object.assign(document.createElement(ad), ozellik); e.append(...cocuk.filter(c => c !== null && c !== undefined)); return e; };
const resimE = (ad, cls = '') => el('img', {src:'assets/' + ad + '.webp', alt:'', className:cls, draggable:false});
const muzIkon = () => { const x = el('span'); x.innerHTML = '<svg aria-hidden="true"><use href="#muzI"/></svg>'; return x.firstChild; };

/* =====================================================================
   3) SAHNE: ölçü birimi. Görseller 2300 birim genişliğinde bir sahneye göre yerleşir
   ===================================================================== */
const yerles = (e, x, y, w) => { e.style.left = x / 23 + '%'; e.style.top = y / 30.667 + '%'; e.style.width = w / 23 + '%'; };

/* Aksesuarlar: aks-*.webp görselleri başın üstüne aynı koordinatla konur, o yüzden her pozda yerine oturur */
const AKS_YER = {kolye:'x="808" y="1085" width="350" height="215"', doktor:'x="700" y="1100" width="420" height="350"'};
const AKSC = Object.fromEntries(Object.keys(AKS).map(k => [k, `<image href="assets/aks-${k}.webp" ${AKS_YER[k] || 'x="440" y="-140" width="1140" height="1300"'}/>`]));
const KOLYE_YOK = ['spor','kitap','yemek','keman','sula','kus'];
// Doktor kıyafeti: her pozun önlüklü çizimi <poz>-dr.webp, kürk maskesi <poz>-dr-m.webp
const giy = ad => s.takili.includes('doktor') ? ad + '-dr' : ad;
/* ---- Renk: kürk maskesi olan her görsel, seçilen renge tarayıcıda boyanır ---- */
const ACIK = [[822, 837, 68, 74], [1116, 852, 73, 77]];
const IRIS = {dur:ACIK, sevin:ACIK, sula:ACIK, spor:ACIK, kitap:ACIK, yemek:ACIK, toprak:[[822, 850, 64, 68], [1105, 865, 66, 70]], dil:[[822, 835, 66, 72]], sst:[ACIK[0]], 'calis-bak':[ACIK[0]], calis:[[820, 856, 60, 64], [1103, 871, 64, 66]], kus:[[814, 836, 50, 66], [1128, 848, 60, 72]], asili:[[848, 1350, 58, 66], [1081, 1350, 58, 66]]};
const POZLAR = ['dur','sevil','sevin','sst','uyku','calis','calis-bak','kus','nefes','spor','kitap','yemek','sula','asili','dil','gidik','toprak','keman'];
const yukle = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const boyali = new Map();
// ek: 'd' doktor önlüğü, 'k' kirpik. Renk verilmezse kendi maymunumuz demektir
const ekim = () => (s.takili.includes('doktor') ? 'd' : '') + (s.kirpik ? 'k' : '');
const KIRPIK_EK = ['dur-dr','calis-dr','calis-bak-dr'];
const katman = src => yukle(src).catch(() => null);
function poziAl(ad, k, g, ek = k ? '' : ekim()) {
  k = k || s.kurk; g = g || s.goz; if (ek.includes('d')) ad += '-dr'; const iris = IRIS[ad.replace('-dr', '')];
  const kat = (ek.includes('d') ? KIRPIK_EK.includes(ad) : ek.includes('k')) ? [ad + '-ki'] : []; // önlüklü çizimlerin çoğunda kirpik zaten var
  const anahtar = ad + k + g + ek, dosya = 'assets/' + ad + '.webp';
  if (!kat.length && !KURK[k][2] && (!GOZ[g][2] || !iris)) return Promise.resolve(dosya);
  if (!boyali.has(anahtar)) boyali.set(anahtar, (async () => {
    try {
      const [im, ms, ...kt] = await Promise.all([yukle(dosya), yukle('assets/' + ad + '-m.webp'), ...kat.map(n => katman('assets/' + n + '.webp'))]), w = im.width, h = im.height, c = el('canvas', {width:w, height:h}), x = c.getContext('2d', {willReadFrequently:true});
      x.drawImage(ms, 0, 0, w, h); const m = x.getImageData(0, 0, w, h).data; x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0);
      const r = KURK[k][2];
      if (r) { const d = x.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const o = m[i + 3] / 255; if (o < .02) continue; const l = .35 + .65 * (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 112; for (let q = 0; q < 3; q++) p[i + q] = p[i + q] * (1 - o) + Math.min(255, r[q] * l) * o; } x.putImageData(d, 0, 0); }
      if (GOZ[g][2]) (iris || []).forEach(([a, b, ra, rb]) => { const [ox, oy] = ad.startsWith('asili') ? [370, 300] : [230, 60], K = 1.06; x.save(); x.globalCompositeOperation = 'lighten'; x.translate((a * K - ox) / 2, (b * K - oy) / 2); x.scale(ra * K / 2, rb * K / 2); const f = x.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, '#000'); f.addColorStop(.46, '#000'); f.addColorStop(.62, GOZ[g][2]); f.addColorStop(.9, GOZ[g][2]); f.addColorStop(1, '#000'); x.fillStyle = f; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); });
      kt.forEach(i => { if (i) x.drawImage(i, 0, 0, w, h); });
      const b = await new Promise(ok => c.toBlob(ok, 'image/webp', .92)); return URL.createObjectURL(b);
    } catch (e) { boyali.delete(anahtar); return dosya; }
  })());
  return boyali.get(anahtar);
}
async function hazirla() { const kk = () => s.kurk + s.goz + ekim(), k = kk(); for (const p of POZLAR) { if (kk() !== k) return; const u = await poziAl(p); await yukle(u).catch(() => {}); } poziAl('asili').then(u => { $('aImg').src = u; }); }

const HIZALI = ['dur','sevil','kus','sevin','sst','sula','calis','calis-bak','kitap','nefes','spor','yemek','dil','gidik','keman'];
function aksesuar(ad) { const t = HIZALI.includes(ad) ? s.takili.filter(k => !(['spor','yemek'].includes(ad) && AKS[k][2] === 'bas') && !(k === 'kolye' && KOLYE_YOK.includes(ad)) && k !== 'doktor' && !(kutlama === 'dogum' && AKS[k][2] === 'bas' && k !== 'gozluk')) : []; t.sort((a, b) => (a === 'kolye') - (b === 'kolye')); $('aks').innerHTML = '<g transform="scale(1.06)">' + t.map(k => ad === 'dil' && k === 'kulaklik' ? AKSC[k].replace('kulaklik', 'kulaklikE') : AKSC[k]).join('') + (kutlama === 'dogum' && SAPKALI.includes(ad) ? '<image href="assets/g-sapka.webp" x="800" y="92" width="300" height="427"/>' : '') + '</g>'; $('aksTers').innerHTML = '<g transform="scale(1.06)">' + s.takili.filter(k => k !== 'doktor').map(k => AKSC[k]).join('') + '</g>'; }
const odaHal = () => ({hali:s.hali, ...s.koy});
function odaCiz() { const k = durum === 'nefes' || durum === 'nefeste' ? 'nefes' : s.yer, i = k + JSON.stringify(odaHal()); if ($('arka').dataset.i !== i) { $('arka').dataset.i = i; $('arka').innerHTML = ARKA[k](odaHal()); } }

/* Sınav kulesi: son 7 günde her gün bir kitap ve bir bardak daha eklenir */
const yakinSinav = () => s.sinavlar.map(x => [Math.round((tarih(x.tarih) - tarih(gun())) / 864e5), x.ad]).filter(q => q[0] >= 0 && q[0] <= 7).sort((a, b) => a[0] - b[0])[0];
const kGor = (ad, x, y, w, h, ters) => `<image href="assets/k-${ad}.webp" x="${ters ? -x - w : x}" y="${y}" width="${w}" height="${h}"${ters ? ' transform="scale(-1 1)"' : ''}/>`;
const kitapKule = (n, x, y, w) => Array.from({length:n}, (_, i) => kGor([3, 1, 2, 4, 0][i % 5], x - w / 2 + (i * 53 % 17 - 8) * w / 200, y - w * .705 - i * w * .212, w, w * .705, i % 5 === 4)).join('');
// 1. gün kupa, sonra kupa bardakların tepesine çıkar; 5. günden sonra yanında ikinci kule
function bardakKule(n, x, y, w) {
  const a = Math.min(n, 4) - 1, b = Math.max(0, n - 4), bh = w * 1.465, ust = w * 1.2, kule = (say, sx) => Array.from({length:say}, (_, i) => kGor('bardak', sx - w / 2 + (i % 2 ? 1 : -1) * w * .03, y - bh - i * bh * .9, w, bh)).join('');
  return kule(b, x + w * 1.08) + kule(a, x) + kGor('kupa', x - w * .5, y - a * bh * .9 - ust * 1.12, w * 1.05, w * 1.355);
}
function sinavEsya(masa) {
  const q = yakinSinav(), n = q ? 8 - q[0] : 0, oda = !!q && ['ev','molabitti'].includes(durum) && !s.kus;
  $('kule').innerHTML = masa && q ? `<g transform="scale(1.06)">${kitapKule(n, 540, 1405, 178)}${bardakKule(n, 1228, 1392, 80)}</g>` : '';
  $('esyalar').toggleAttribute('hidden', !oda); $('esyalar').innerHTML = oda ? kitapKule(n, 108, 456, 200) + bardakKule(n, 258, 454, 86) : '';
  $('sinavPul').hidden = !q || !['ev','molabitti','calis'].includes(durum); if (q) $('sinavPul').replaceChildren(el('img', {src:'assets/k-takvim.webp', alt:''}), q[1] + ': ' + (q[0] ? q[0] + ' gün kaldı' : 'bugün'));
}

/* Doğum günü ve yıl dönümü: süsler odaya o gün kendiliğinden gelir */
const SAPKALI = ['dur','sevil','kus','sevin','sst','sula','calis','calis-bak','kitap','dil','gidik','keman'];
let kutlama = '';
function kutla() {
  const bugun = gun().slice(5), yeni = (s.rabia === 2 && Object.keys(OZEL_GUN).find(k => OZEL_GUN[k][0] === bugun)) || '';
  if (yeni !== kutlama) { kutlama = yeni; poz = ''; }
  const k = $('kutla'); k.hidden = !kutlama || !['ev','molabitti','bitti'].includes(durum); if (k.hidden || k.dataset.k === kutlama) return; k.dataset.k = kutlama;
  const g = (ad, x, y, w, cls = '') => { const i = resimE('g-' + ad, cls); i.style.cssText = `left:${x}%;top:${y}%;width:${w}%`; return i; };
  k.replaceChildren(g('flama', 20, 16, 60), ...(kutlama === 'dogum' ? [g('balon', 11, 40, 21, 'suz'), g('pasta', 67, 75, 24)] : [g('buket', 69, 65, 21), ...[[14, 50, 9], [24, 42, 6], [76, 44, 8], [84, 54, 5], [12, 66, 6]].map(([x, y, w], i) => { const e = g('kalp', x, y, w, 'suz'); e.style.animationDelay = -i * .9 + 's'; return e; })]));
}

let nTur = 'nefes', kemanDur = null;
let durum = 'ev', sayfa = 'oda', poz = '', onYuz = 0, pozNo = 0;
// her pozun yere değdiği yükseklik: oturanlar havada kalmasın
const TABAN = {dur:1770, 'dur-dr':1806, sevil:1700, kus:1710, sst:1700, nefes:1712, uyku:1560, sevin:1800, spor:1700, calis:1800, 'calis-bak':1800, kitap:1810, yemek:1810, dil:1785, gidik:1700, keman:1770};
function pozla(ad, cls = '') {
  const ic = $('mayIc'); ic.className = 'kare ' + cls; ic.style.animation = ''; $('zz').hidden = ad !== 'uyku';
  if (poz === ad) return; poz = ad; const no = ++pozNo;
  poziAl(ad).then(async u => { await yukle(u).catch(() => {}); if (no !== pozNo) return; const a = $(onYuz ? 'm1' : 'm2'), b = $(onYuz ? 'm2' : 'm1'); onYuz ^= 1; a.src = u; a.classList.add('acik'); a.style.zIndex = 1; b.style.zIndex = 0; b.classList.remove('acik'); ic.style.top = (1770 - (TABAN[giy(ad)] ?? TABAN[ad])) / 19.2 + '%'; ic.style.height = '100%'; ic.style.bottom = 'auto'; aksesuar(ad); $('aks').style.zIndex = 2; $('golge').hidden = ['calis','calis-bak','kitap'].includes(ad); });
}
Object.keys(CICEK).concat('saksi2', 'saksi3', Object.keys(CICEK).map(k => 'o-' + k), 'ark-oda', 'ark-kutup', 'ark-bahce', 'ark-nefes', Object.keys(AKS).filter(k => k !== 'doktor').map(k => 'aks-' + k)).forEach(a => { new Image().src = 'assets/' + a + '.webp'; });

let balonT; const sira = {};
const soyle = tur => { const l = SOZ[tur]; sira[tur] = ((sira[tur] ?? -1) + 1) % l.length; return l[sira[tur]]; };
function balon(yazi, ms = 2200, x, y) {
  const b = $('balon'), r = $('odaSahne').getBoundingClientRect(), t = $('stage').getBoundingClientRect(); clearTimeout(balonT);
  b.textContent = yazi; b.hidden = false;
  b.style.left = '50%'; const g = b.offsetWidth / 2 + 10; b.style.left = Math.max(g, Math.min(r.width - g, x === undefined ? r.width / 2 : x - r.left)) + 'px';
  b.style.top = Math.max(118, y ?? t.top - r.top + t.height * .38) + 'px';
  if (ms) balonT = setTimeout(() => { b.hidden = true; }, ms);
}
const kalp = (x, y) => { const r = $('odaSahne').getBoundingClientRect(), k = el('div', {className:'kalp'}); k.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C3 14 2 9 4 6c2-3 6-3 8 1 2-4 6-4 8-1s1 8-8 15Z" fill="#F2A0AC"/></svg>'; k.style.left = x - r.left + 'px'; k.style.top = y - r.top + 'px'; $('odaSahne').append(k); setTimeout(() => k.remove(), 1100); };

/* Saksı: 0 tohum, 1 filiz, 2 tomurcuk, 3 açmış */
function saksi(asama, cicek) {
  const k = $('saksi'); k.hidden = asama === null; if (asama === null) return;
  yerles(k, 1800, 2700 - [276, 382, 581, 276][asama], 240);
  const src = 'assets/saksi' + (asama === 3 ? 1 : asama + 1) + '.webp'; if (!$('sKap').src.endsWith(src)) $('sKap').src = src;
  $('sCicek').hidden = asama !== 3; if (asama === 3) $('sCicek').src = 'assets/' + cicek + '.webp';
}
const calisPoz = () => { const e = s.aktif.etiket; pozla(e === 'ders' ? 'calis' : e, e === 'spor' ? 'spor' : ''); };
const rahat = () => { if (durum === 'nefes' || durum === 'nefeste') pozla(nTur === 'keman' ? 'keman' : 'nefes', nTur === 'keman' && durum === 'nefeste' ? 'calgi' : ''); else if (durum === 'bitti') pozla('sevin', 'mutlu'); else if (['calis','emin'].includes(durum)) calisPoz(); else if (s.kus || durum === 'uzak') pozla('kus'); else pozla('dur'); };

function goster(yeni) {
  durum = yeni; const seans = ['calis','emin','uzak'].includes(yeni), nef = yeni === 'nefes' || yeni === 'nefeste';
  hepsi('[data-p]', e => { e.hidden = e.dataset.p !== yeni; });
  $('app').classList.toggle('seansta', !['ev','molabitti'].includes(yeni)); $('ayarBtn').disabled = $('nefesBtn').disabled = !['ev','molabitti'].includes(yeni);
  $('halka').hidden = !nef || nTur !== 'nefes'; $('kemanS').hidden = !nef || nTur !== 'keman'; $('kemanS').classList.toggle('calar', yeni === 'nefeste'); $('halka').style.animationPlayState = yeni === 'nefeste' ? 'running' : 'paused'; $('inen').hidden = yeni !== 'bitti'; $('balon').hidden = true;
  $('hediyeK').hidden = s.rabia !== 1 || yeni !== 'ev';
  kutla(); $('ayi').hidden = $('ayiG').hidden = s.yer !== 'oda' || !['ev','hedef','molabitti','calis','emin','uzak','bitti'].includes(yeni); odaCiz(); sinavEsya(seans && s.aktif && s.aktif.etiket === 'ders' && yeni !== 'uzak');
  rahat();
  if (['ev','hedef'].includes(yeni) && s.kus) { const e = s.bahce.find(x => x.id === s.kus.id); saksi(3, e ? e.tur : 'lale'); } else if (!seans) saksi(null);
  if (yeni === 'bitti') { const v = s.bahce.find(q => q.id === sonCicek), bekler = !!v && !v.yer; $('ekBtn').hidden = $('inen').hidden = !bekler; $('molaBtn').classList.toggle('ikinci', bekler); }
  if (yeni === 'ev') ev();
  if (yeni === 'hedef') { $('hSaat').textContent = s.hedef + ' saat'; $('hBas').textContent = s.seanslar.length ? 'Bugün de bu kadar mı?' : 'Günlük hedefin ne olsun?'; }
  sayilar(); sonDokunma = Date.now();
}
const sayilar = () => { hepsi('.ad', e => { e.textContent = adi(); }); hepsi('.muz', e => { e.textContent = s.muz; }); };

/* =====================================================================
   4) BÖLÜMLER ARASI GEÇİŞ
   ===================================================================== */
function git(yeni) {
  sayfa = yeni; const oda = yeni === 'oda', bah = yeni === 'bahce';
  $('odaSahne').hidden = $('odaPanel').hidden = !oda; $('bahceSahne').hidden = $('bahcePanel').hidden = !bah;
  $('okulSahne').hidden = $('okulPanel').hidden = yeni !== 'okul'; $('market').hidden = yeni !== 'market'; $('karne').hidden = yeni !== 'karne';
  $('app').classList.toggle('genis', !oda && !bah && yeni !== 'okul'); $('app').classList.remove('seansta');
  hepsi('[data-git]', b => { b.dataset.git === yeni ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  if (oda) { if (durum === 'nefes' || durum === 'nefeste') { durum = 'ev'; kemanSus(); } goster(durum); } if (bah) bahceAc(); if (yeni === 'okul') window.OKUL.ac(); if (yeni === 'market') market(); if (yeni === 'karne') karne(); sayilar();
}
hepsi('[data-git]', b => { b.onclick = () => git(b.dataset.git); });

/* =====================================================================
   5) ODA: seçimler
   ===================================================================== */
const cipler = (kutu, liste, secili, sec) => $(kutu).replaceChildren(...liste.map(([v, ad]) => { const b = el('button', {type:'button', className:'cip', textContent:ad, onclick:() => { sec(v); kaydet(); ev(); }}); b.setAttribute('aria-pressed', v === secili); return b; }));
function ev() {
  cipler('etiketler', ETIKET, s.etiket, v => { s.etiket = v; });
  cipler('sureler', [...SURE, ['ozel','Diğer']], s.ozel ? 'ozel' : s.sure, v => { if (v === 'ozel') s.ozel = s.ozel || 40; else { s.sure = v; s.ozel = 0; } });
  $('ozel').hidden = !s.ozel; $('oDk').textContent = s.ozel + ' dk';
  const kisa = seciliDk() < KURAL.cicekDk; $('cicekGrup').hidden = kisa;
  $('cicekler').replaceChildren(...Object.keys(CICEK).filter(cicekAcik).map(k => { const b = el('button', {type:'button', className:'cip', onclick:() => { s.cicek = k; kaydet(); ev(); }}, resimE(k), CICEK[k][0]); b.setAttribute('aria-pressed', k === s.cicek); return b; }));
  $('cImg').src = 'assets/' + s.cicek + '.webp'; $('cImg').style.opacity = kisa ? .25 : 1;
  $('secUst').textContent = ETIKET.find(e => e[0] === s.etiket)[1] + ', ' + yazSure(seciliDk()); $('secAlt').textContent = kisa ? 'Kısa seans, sadece muz' : CICEK[s.cicek][0] + ' büyüyecek';
  $('bugun').textContent = s.kus ? adi() + ' küstü, 25 dakikada barışırsınız.' : 'Bugün ' + yazSure(bugunDk()) + ' / ' + s.hedef + ' saat';
  $('basla').textContent = s.kus ? 'Barışalım' : 'Başla';
}
$('secBtn').onclick = () => $('secD').showModal(); $('secTamam').onclick = () => $('secD').close();
$('secD').addEventListener('click', e => { if (e.target === $('secD')) $('secD').close(); });
$('oAz').onclick = () => { s.ozel = Math.max(5, s.ozel - 5); kaydet(); ev(); };
$('oCok').onclick = () => { s.ozel = Math.min(240, s.ozel + 5); kaydet(); ev(); };
$('hAz').onclick = () => { s.hedef = Math.max(1, s.hedef - 1); goster('hedef'); };
$('hCok').onclick = () => { s.hedef = Math.min(12, s.hedef + 1); goster('hedef'); };
$('hTamam').onclick = () => { s.hedefGun = gun(); kaydet(); goster('ev'); if (!s.ad) ayarAc(); };
/* =====================================================================
   6) SEANS
   ===================================================================== */
let ses, kilit, molaDk = 0, molaSon = 0, molaBas = 0;
const sesAc = () => { try { ses = ses || new (window.AudioContext || window.webkitAudioContext)(); ses.resume(); } catch (e) {} };
const zil = n => { if (!ses) return; n.forEach((f, i) => { const o = ses.createOscillator(), g = ses.createGain(), t = ses.currentTime + i * .2; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.28, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.connect(g).connect(ses.destination); o.start(t); o.stop(t + .6); }); };
const titre = d => { try { navigator.vibrate(d); } catch (e) {} };
const ekranAcik = async () => { if (window.UYG) window.UYG.ekran(true); try { kilit = await navigator.wakeLock.request('screen'); } catch (e) {} };
const ekranBirak = () => { if (window.UYG) window.UYG.ekran(false); try { kilit && kilit.release(); } catch (e) {} kilit = null; };

$('basla').onclick = () => {
  sesAc(); ucusBitir(); const dk = seciliDk(), t = Date.now();
  s.aktif = {bas:t, son:t + dk * DAKIKA, dk, etiket:s.etiket, cicek:dk >= KURAL.cicekDk ? s.cicek : null, hak:1, gorulme:t};
  kaydet(); ekranAcik(); goster('calis'); tik();
};
let asama = -1;
function tik() {
  const a = s.aktif, t = Date.now();
  if (a && (durum === 'calis' || durum === 'emin') && !document.hidden) {
    a.gorulme = t; if (t % 5000 < 260) kaydet();
    const kalan = (a.son - t) / 1000, oran = Math.max(0, Math.min(1, 1 - (a.son - t) / (a.dk * DAKIKA)));
    $('sure').textContent = saat(kalan); document.title = saat(kalan) + ' ' + adi(); $('cBar').style.width = oran * 100 + '%';
    $('neYapiyor').textContent = a.cicek ? CICEK[a.cicek][0] + ' büyüyor' : ETIKET.find(e => e[0] === a.etiket)[1];
    saksi(a.cicek ? Math.min(2, Math.floor(oran * 3)) : null);
    if (kalan <= 0) bitti();
  }
  if (durum === 'mola') {
    const k = (molaSon - t) / 1000; $('molaSure').textContent = saat(k); document.title = 'Mola ' + saat(k);
    if (k <= 0) molaBitti();
  }
  if (durum === 'nefeste') { const yazi = (t - nBas) % 10000 < 4000 ? 'Nefes al' : 'Yavaşça ver', k = (nSon - t) / 1000; if (nTur === 'nefes' && $('nYazi').textContent !== yazi) $('nYazi').textContent = yazi; $('nKalan').textContent = saat(k); if (k <= 0) nefesBitti(); }
}
setInterval(tik, 250);

let sonCicek = null;
function bitti() {
  ayKontrol();
  const a = s.aktif; s.aktif = null; ekranBirak(); document.title = 'Bitti, ' + adi();
  const muz = Math.floor(a.dk / KURAL.muzHer) + KURAL.bonus * Math.floor(a.dk / 25);
  s.muz += muz; s.seanslar.push({t:a.bas, gun:gun(), dk:a.dk, etiket:a.etiket, cicek:a.cicek});
  sonCicek = a.cicek ? yeniEsya({tur:a.cicek, dk:a.dk, etiket:a.etiket}).id : null;
  let ek = '';
  if (s.kus && a.dk >= KURAL.cicekDk) { const e = s.bahce.find(x => x.id === s.kus.id); if (e) { e.bukuk = false; s.sulanacak = e.yer ? e.id : null; } s.kus = null; ek = ' Barıştınız, küsen çiçek de düzeldi.'; }
  molaDk = KURAL.mola(a.dk); kaydet(); goster('bitti');
  $('odul').textContent = muz + ' muz' + (a.cicek ? ' ve bir ' + kucuk(CICEK[a.cicek][0]) : '') + ' kazandın.' + ek;
  $('molaBtn').textContent = molaDk + ' dakika mola'; $('ekBtn').hidden = !a.cicek; $('molaBtn').classList.toggle('ikinci', !!a.cicek);
  $('inen').hidden = !a.cicek; if (a.cicek) { $('inen').src = 'assets/' + a.cicek + '.webp'; $('inen').classList.remove('in'); void $('inen').offsetWidth; $('inen').classList.add('in'); }
  zil([523, 659, 784, 1047]); titre([120, 80, 120]);
}
function yarida() {
  const a = s.aktif; s.aktif = null; ekranBirak(); document.title = 'Maymunlu odak sayacı';
  if (!s.kus) { const e = yeniEsya({tur:a.cicek || s.cicek, dk:a.dk, etiket:a.etiket, bukuk:true}); e.yer = bosYer(); s.kus = {id:e.id}; }
  kaydet(); goster('ev'); balon(soyle('kus'), 2600);
}
$('birak').onclick = () => { $('eminYazi').textContent = adi() + ' küser' + (s.aktif.cicek ? ', çiçeğin de boynunu büker.' : '.'); goster('emin'); };
$('devam').onclick = () => goster('calis');
$('evetBirak').onclick = yarida;
$('ekBtn').onclick = () => { elde = sonCicek; git('bahce'); };

/* Uygulamadan çıkma: bekleme süresinden uzunsa maymun fark eder */
let ayrilma = 0;
function donus(ayrildi) {
  const a = s.aktif; if (!a) return;
  const sn = (Math.min(Date.now(), a.son) - ayrildi) / 1000;
  if (sn <= KURAL.bekleme || (window.UYG && window.UYG.korudu(a))) { goster('calis'); if (a.son > Date.now()) ekranAcik(); tik(); return; }
  if (!a.hak) return yarida();
  a.ayrildi = ayrildi; kaydet(); goster('uzak');
  $('uzakYazi').textContent = (sn < 60 ? Math.round(sn) + ' saniye' : Math.round(sn / 60) + ' dakika') + ' yoktun. Telefon geldiyse sorun değil, seansta bir hakkın var.';
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && durum === 'nefeste' && nTur === 'keman') $('nBitir').click();
  if (document.hidden) { birakti(); if (durum === 'calis' || durum === 'emin') { ayrilma = Date.now(); if (s.aktif) { s.aktif.gorulme = ayrilma; kaydet(); } } }
  else if (ayrilma) { const t = ayrilma; ayrilma = 0; donus(t); }
});
$('telefon').onclick = () => { const a = s.aktif; a.hak = 0; a.son += Date.now() - a.ayrildi; kaydet(); ekranAcik(); goster('calis'); tik(); };
$('dagildim').onclick = yarida;

/* Mola */
const molayaCik = () => { sesAc(); molaBas = Date.now(); molaSon = molaBas + molaDk * DAKIKA; molaDk = 0; durum = 'mola'; git('oda'); tik(); };
const evDon = () => { ucusBitir(); molaDk = 0; document.title = 'Maymunlu odak sayacı'; goster('ev'); };
$('molaBtn').onclick = $('bMola').onclick = molayaCik;
$('atla').onclick = $('molaBit').onclick = $('yeni').onclick = evDon;
function molaBitti() { durum = 'molabitti'; if (sayfa === 'oda') { ucusBitir(); goster('molabitti'); balon('Hadi!', 0); } document.title = 'Mola bitti'; zil([784, 784, 1047, 784, 784, 1047]); titre([200, 100, 200, 100, 200]); }

/* Nefes: moladan ayrı, istediğin zaman */
let nDk = 3, nBas = 0, nSon = 0;
const nCiz = () => {
  $('nSure').replaceChildren(...[1, 3, 5].map(d => { const b = el('button', {type:'button', className:'cip', textContent:d + ' dakika', onclick:() => { nDk = d; nCiz(); }}); b.setAttribute('aria-pressed', d === nDk); return b; }));
  $('nTur').replaceChildren(...[['nefes', 'Nefes'], ['keman', 'Keman dinle']].map(([k, ad]) => { const b = el('button', {type:'button', className:'cip', textContent:ad, onclick:() => { nTur = k; nCiz(); goster('nefes'); }}); b.setAttribute('aria-pressed', k === nTur); return b; }));
  $('nBaslik').textContent = nTur === 'keman' ? adi() + ' sana keman çalsın' : 'Biraz nefes alalım';
};
$('nefesBtn').onclick = () => { ucusBitir(); nCiz(); goster('nefes'); };
$('nBasla').onclick = () => { sesAc(); ekranAcik(); nBas = Date.now(); nSon = nBas + nDk * DAKIKA; goster('nefeste'); if (nTur === 'keman') kemanDur = kemanCal(ses, ad => { $('nYazi').textContent = ad; }); const h = $('halka'); h.style.animation = 'none'; void h.offsetWidth; h.style.animation = ''; h.style.animationPlayState = 'running'; tik(); };
const kemanSus = () => { if (kemanDur) kemanDur(); kemanDur = null; };
const nefesBitti = () => { ekranBirak(); if (nTur === 'nefes') zil([523, 659]); kemanSus(); goster('ev'); balon('İyi geldi', 2600); };
$('nKapat').onclick = $('nBitir').onclick = () => { ekranBirak(); kemanSus(); goster('ev'); };

/* =====================================================================
   7) MAYMUNA DOKUNMA VE FİZİK
   Kuyruk parmağın olduğu noktaya asılır (sarkaç). Parmak hızlanınca gövde
   ters yöne savrulur, bırakınca o hızla fırlar, yere düşer ve seker.
   ===================================================================== */
$('ayi').onclick = () => { const q = $('ayi').getBoundingClientRect(); kalp(q.left + q.width / 2, q.top + q.height * .3); titre(12); };
const dk = $('dokun'), asiliE = $('asili'), may = $('may');
let tut = null, sarkac = null, ucus = null, sonKare = 0, sonDokunma = Date.now();
const birim = () => $('stage').getBoundingClientRect().width / 2300;
const serbest = () => ['ev','mola','molabitti','bitti'].includes(durum) && !s.kus && !may.hidden;

let durtme = [], pozT;
const birazdan = (ms, f) => { clearTimeout(pozT); pozT = setTimeout(() => { if (!sarkac && !ucus) (f || rahat)(); }, ms); };
// dokunulan yer: burun, göbek ya da kafa (görsel koordinatı)
function neresi(x, y) { const r = $('mayIc').getBoundingClientRect(), fx = 230 + (x - r.left) / r.width * 1600, fy = 60 + (y - r.top) / r.height * 1920; if (Math.hypot(fx - 1012, fy - 985) < 105) return 'burun'; if (fy > 1190 && Math.abs(fx - 1010) < 230) return 'gobek'; return 'kafa'; }
function dokunus(x, y) {
  const t = sonDokunma = Date.now();
  if (durum === 'calis') { balon(soyle('ders'), 1900); if (s.aktif.etiket === 'ders') { pozla('calis-bak'); birazdan(1900); } return; }
  if (s.kus && durum === 'ev') { const c = $('mayIc').classList; c.remove('salla'); void $('mayIc').offsetWidth; c.add('salla'); balon(soyle('kus')); return; }
  if (poz === 'uyku') { pozla('dur', 'hop'); return; }
  if (!serbest() || poz === 'kus') return;
  durtme = durtme.filter(q => t - q < 4500); durtme.push(t);
  if (durtme.length > 6) { durtme = []; pozla('kus', 'salla'); balon(soyle('kiz'), 2400); birazdan(2600); return; }
  const yer = neresi(x, y);
  if (yer === 'burun') { pozla('dil'); balon(soyle('dil'), 1500); birazdan(1700); }
  else if (yer === 'gobek') { pozla('gidik', 'gidik'); balon(soyle('gidik'), 1300); birazdan(1300); }
  else { kalp(x, y); sevil(1200); }
}
function sevil(ms) { pozla('sevil'); birazdan(ms); }

function tutuldu(x, y) {
  ucusBitir(); clearTimeout(pozT); poziAl('asili').then(u => { $('aImg').src = u; });
  sarkac = {x, y, px:x, py:y, vx:0, vy:0, ax:0, ay:0, aci:.12, hiz:0, esneme:0, esnHiz:0};
  may.style.visibility = 'hidden'; $('golge').style.opacity = .07; $('zz').hidden = true; asiliE.hidden = false; asiliE.style.width = 1300 * birim() + 'px'; balon(soyle('tut'), 1500, x, 150); titre(15); baslat();
}
function birakti() {
  tut = null; if (!sarkac) return;
  const p = sarkac, u = birim(), L = 950 * u; sarkac = null; asiliE.hidden = true; may.style.visibility = '';
  // sarkaçtaki gövdenin hızı serbest düşüşe aktarılır
  ucus = {x:p.x + L * Math.sin(p.aci), y:p.y + L * Math.cos(p.aci), vx:p.vx + L * p.hiz * Math.cos(p.aci), vy:p.vy - L * p.hiz * Math.sin(p.aci), don:Math.PI - p.aci, donHiz:-p.hiz, ezik:0, sek:0};
  const sinir = 2600; ucus.vx = Math.max(-sinir, Math.min(sinir, ucus.vx)); ucus.vy = Math.max(-sinir, Math.min(sinir, ucus.vy));
  ucus.hedef = ucus.donHiz + ucus.vx / 900 >= 0 ? Math.PI * 2 : 0; pozla('sevin'); $('mayIc').style.animation = 'none'; baslat();
}
function ucusBitir() { ucus = null; may.style.transform = ''; may.style.visibility = ''; $('mayIc').style.animation = ''; $('golge').style.opacity = ''; $('golge').style.transform = ''; if (sarkac) { sarkac = null; asiliE.hidden = true; } }
let doner = 0; const baslat = () => { if (!doner) { sonKare = performance.now(); doner = requestAnimationFrame(kare); } };
function kare(t) {
  doner = 0; const gecen = Math.min(.05, (t - sonKare) / 1000); sonKare = t; const adim = 4, d = gecen / adim, r = $('odaSahne').getBoundingClientRect(), u = birim();
  if (sarkac && d > 0) {
    const p = sarkac, L = 950 * u;
    // parmağın hızı ve ivmesi (yumuşatılmış)
    const vx = (p.px - p.x) / gecen, vy = (p.py - p.y) / gecen, k = .45, evx = p.vx + (vx - p.vx) * k, evy = p.vy + (vy - p.vy) * k;
    p.ax = (evx - p.vx) / gecen; p.ay = (evy - p.vy) / gecen; p.vx = evx; p.vy = evy; p.x = p.px; p.y = p.py;
    const ax = Math.max(-26000, Math.min(26000, p.ax)), ay = Math.max(-16000, Math.min(16000, p.ay));
    for (let i = 0; i < adim; i++) {
      const iv = -((FIZIK.yercekimi - ay) * Math.sin(p.aci) + ax * Math.cos(p.aci) + FIZIK.hava * p.vx * Math.cos(p.aci) - FIZIK.hava * p.vy * Math.sin(p.aci)) / L - FIZIK.surtunme * p.hiz;
      p.hiz = Math.max(-16, Math.min(16, p.hiz + iv * d)); p.aci += p.hiz * d;
      p.esnHiz += (-ay * .00009 * 60 + L * p.hiz * p.hiz * .0006 - p.esneme * 190 - p.esnHiz * 13) * d; p.esneme += p.esnHiz * d;
    }
    const es = Math.max(-.12, Math.min(.2, p.esneme)), w = 1300 * u, h = 1600 * u;
    asiliE.style.transform = `translate(${p.x - r.left - .5615 * w}px,${p.y - r.top - .031 * h}px) rotate(${-p.aci}rad) scale(${1 - es * .4},${1 + es})`;
  }
  if (ucus) {
    const f = ucus, st = $('stage').getBoundingClientRect(), mx = st.left + 1150 * u, my = st.top + 1987 * u, yer = my, sol = Math.max(r.left, st.left) + 430 * u, sag = Math.min(r.right, st.right) - 430 * u;
    if (!f.yuru) {
      for (let i = 0; i < adim; i++) {
        f.vy += FIZIK.yercekimi * 1.15 * d; f.x += f.vx * d; f.y += f.vy * d;
        f.donHiz += ((f.hedef - f.don) * 70 - f.donHiz * 11) * d; f.don += f.donHiz * d;
        if (f.x < sol) { f.x = sol; f.vx = Math.abs(f.vx) * .6; titre(10); } if (f.x > sag) { f.x = sag; f.vx = -Math.abs(f.vx) * .6; titre(10); }
        if (f.y > yer && f.vy > 0) { f.y = yer; f.ezik = Math.min(.24, f.vy / 7000); if (f.vy > 260 && f.sek < 5) { f.vy *= -FIZIK.sekme; f.sek++; f.vx *= .6; titre(12); } else { f.vy = 0; f.vx = 0; f.yuru = {t:0, x:f.x, n:Math.max(1, Math.round(Math.abs(f.x - mx) / 90))}; pozla(durum === 'bitti' ? 'sevin' : 'dur'); } }
      }
    } else { const y = f.yuru, sure = .28 * y.n; y.t += gecen; const o = Math.min(1, y.t / sure); f.x = y.x + (mx - y.x) * o; f.y = yer - Math.abs(Math.sin(o * Math.PI * y.n)) * 34; f.don += (Math.round(f.don / (2 * Math.PI)) * 2 * Math.PI - f.don) * .3; if (o >= 1) { ucusBitir(); rahat(); return; } }
    f.ezik *= Math.exp(-gecen * 9); const sx = 1 + f.ezik, sy = 1 - f.ezik;
    may.style.transform = `translate(${f.x - mx}px,${f.y - my + f.ezik * 600 * u}px) rotate(${f.don}rad) scale(${sx},${sy})`;
    const yuk = Math.max(0, Math.min(1, (yer - f.y) / (900 * u))); $('golge').style.transform = `translateX(${f.x - mx}px) scale(${1 - yuk * .5})`; $('golge').style.opacity = .18 - yuk * .12;
  }
  if (sarkac || ucus) doner = requestAnimationFrame(kare);
}
dk.addEventListener('pointerdown', e => {
  if (e.button) return; try { dk.setPointerCapture(e.pointerId); } catch (x) {}
  tut = {id:e.pointerId, x:e.clientX, y:e.clientY, son:0, t:Date.now()}; sonDokunma = Date.now();
  const r = may.getBoundingClientRect(), fx = 230 + (e.clientX - r.left) / r.width * 1600, fy = 60 + (e.clientY - r.top) / r.height * 1920;
  if (serbest() && !ucus && poz !== 'uyku' && fx > 1370 && fy > 1130 && fy < 1640) tutuldu(e.clientX, e.clientY);
});
dk.addEventListener('pointermove', e => {
  if (!tut || e.pointerId !== tut.id) return; sonDokunma = Date.now();
  if (sarkac) { sarkac.px = e.clientX; sarkac.py = e.clientY; return; }
  if (!serbest()) return; const dx = e.clientX - tut.x, dy = e.clientY - tut.y;
  if (dy < -38 && Math.abs(dy) > Math.abs(dx) * 1.2) { tut.sevdi = true; tutuldu(e.clientX, e.clientY); return; }
  if (!ucus && Math.abs(dx) > 16 && Date.now() - tut.son > 230) { tut.son = Date.now(); if (!tut.sevdi && neresi(e.clientX, e.clientY) !== 'gobek') balon(soyle('sev'), 1500); tut.sevdi = true; tut.x = e.clientX; tut.y = e.clientY; if (neresi(e.clientX, e.clientY) === 'gobek') { pozla('gidik', 'gidik'); if (!tut.gidik) { tut.gidik = true; balon(soyle('gidik'), 1500); } birazdan(700); } else { kalp(e.clientX, e.clientY); sevil(1100); } }
});
const kalkti = e => { if (!tut || e.pointerId !== tut.id) return; const t = tut; if (sarkac) { birakti(); return; } tut = null; if (e.type === 'pointerup' && !t.sevdi) dokunus(e.clientX, e.clientY); };
dk.addEventListener('pointerup', kalkti); dk.addEventListener('pointercancel', kalkti);
dk.addEventListener('click', e => { if (e.detail === 0) { const r = dk.getBoundingClientRect(); dokunus(r.left + r.width / 2, r.top + r.height / 2); } });

/* Kendi kendine: zıplar, kafasını eğer, uzun süre dokunulmazsa uyur */
setInterval(() => {
  if (sayfa !== 'oda' || durum !== 'ev' || s.kus || sarkac || ucus || tut || document.hidden) return;
  if (Date.now() - sonDokunma > KURAL.uykuSn * 1000) { if (poz !== 'uyku') pozla('uyku'); }
  else if (poz === 'dur') pozla('dur', Math.random() < .5 ? 'hop' : 'egil');
}, 11000);
$('mayIc').addEventListener('animationend', () => { if (poz === 'dur' && durum === 'ev') $('mayIc').className = 'kare'; });

/* =====================================================================
   8) BAHÇE
   ===================================================================== */
// Önce 14 çiçek yeri (üç sıra), sonra çit önünde 4 süs yeri: x%, y%, boy, tür
const YERLER = [];
[[77.5, .8, [16, 33, 50, 67, 84]], [88, .88, [24.5, 41.5, 58.5, 75.5]], [98.6, .96, [16, 33, 50, 67, 84]]].forEach(([y, b, xs]) => xs.forEach(x => YERLER.push([x, y, b, 'cicek'])));
[14.5, 50.5, 67.5, 84.5].forEach(x => YERLER.push([x, 67.5, .8, 'sus']));
const N = YERLER.length, tur = t => CICEK[t] ? 'cicek' : 'sus', boyu = (t, b) => CICEK[t] ? 13 * b : SUS[t][2], bGorsel = t => resimE(CICEK[t] ? 'o-' + t : t);
let bNo = 0, elde = null, secili = null, ekiyor = false, bBalonT;
const bosYer = (t = 'lale') => { const dolu = new Set(s.bahce.map(e => e.yer).filter(Boolean)); for (let i = 1; ; i++) if (YERLER[(i - 1) % N][3] === tur(t) && !dolu.has(i)) return i; };
// Eski bahçe düzeninden yeni yerlere taşı
if (s.bv < 2) { const tasi = l => { const n = {cicek:0, sus:0}, y = {cicek:[], sus:[]}; YERLER.forEach((q, i) => y[q[3]].push(i + 1)); l.filter(e => e.yer).sort((a, b) => a.yer - b.yer).forEach(e => { const t = tur(e.tur), i = n[t]++, u = y[t].length; e.yer = Math.floor(i / u) * N + y[t][i % u]; }); }; tasi(s.bahce); s.album.forEach(a => tasi(a.esya)); s.bv = 2; }
const eldeTur = () => (s.bahce.find(q => q.id === elde) || {}).tur;
const sayfaSay = () => Math.max(1, Math.ceil(Math.max(0, ...s.bahce.map(e => e.yer || 0)) / N), elde ? Math.ceil(bosYer(eldeTur()) / N) : 1);
const eldekiler = () => s.bahce.filter(e => !e.yer);
function bahceAc() { ayKontrol(); secili = null; const e = eldekiler(); if (!e.some(x => x.id === elde)) elde = e.length ? e[0].id : null; if (elde) bNo = Math.floor((bosYer(eldeTur()) - 1) / N); if (s.sulanacak) { const x = s.bahce.find(q => q.id === s.sulanacak); if (x && x.yer) bNo = Math.floor((x.yer - 1) / N); } bahce(); if (s.sulanacak) sula(); }
function bahce(yeniId, gizliId) {
  const say = sayfaSay(); bNo = Math.min(bNo, say - 1); const kutu = $('yerler'), e = eldekiler();
  kutu.replaceChildren(...YERLER.map(([x, y, b, t], i) => {
    const no = bNo * N + i + 1, v = s.bahce.find(q => q.yer === no); if (!v && (!elde || tur(eldeTur()) !== t)) return ''; if ((!v && ekiyor) || (v && v.id === gizliId)) return '';
    const boy = v ? boyu(v.tur, b) : 6 * b, bt = el('button', {type:'button', className:'yer'}); Object.assign(bt.style, {left:x + '%', top:y + '%', height:boy + '%', width:(v ? 14 : 10) * b + '%', zIndex:Math.round(y)}); bt.style.setProperty('--d', -(i * 1.3 % 4) + 's');
    if (v) { bt.append(bGorsel(v.tur)); bt.setAttribute('aria-label', esyaAd(v.tur)); if (CICEK[v.tur]) bt.classList.add('canli'); if (v.bukuk) bt.classList.add('bukuk'); if (v.id === yeniId) bt.classList.add('yeni'); if (v.id === secili) bt.classList.add('secili'); bt.onclick = () => bilgi(v, x, y - boy); }
    else { bt.classList.add('bos'); bt.style.zIndex = 200; bt.setAttribute('aria-label', 'Buraya ek'); bt.onclick = () => ek(no, x, y, b); }
    return bt;
  }).filter(Boolean));
  const grup = {}; e.forEach(q => { (grup[q.tur] = grup[q.tur] || []).push(q); });
  $('tepsi').hidden = !e.length; $('tepsi').replaceChildren(...Object.entries(grup).map(([t, l]) => { const on = l.some(q => q.id === elde), b = el('button', {type:'button', className:'cip res', onclick:() => { elde = l[0].id; secili = null; bahce(); }}, resimE(t)); if (l.length > 1) b.append(el('b', {textContent:l.length})); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', esyaAd(t)); return b; }));
  const v = s.bahce.find(q => q.id === elde), dolu = s.bahce.filter(q => q.yer && CICEK[q.tur]).length;
  $('bYazi').textContent = ekiyor ? ' ' : v ? esyaAd(v.tur) + ' için bir yer seç.' : secili ? '' : dolu ? 'Bu ay ' + dolu + ' çiçek diktin.' : '25 dakika çalış, ilk çiçeğini kazan.'; $('bYazi').hidden = !$('bYazi').textContent;
  $('tasi').hidden = !secili; $('bMola').hidden = !(durum === 'bitti' && molaDk); $('bMola').textContent = molaDk + ' dakika mola'; $('bMola').classList.toggle('ikinci', !!elde);
  $('bSayfa').hidden = say < 2; $('bNo').textContent = 'Bahçe ' + (bNo + 1); $('bOnce').disabled = !bNo; $('bSonra').disabled = bNo >= say - 1;
  $('bBas').textContent = ayAdi(s.bahceAy) + ' bahçesi'; if (!ekiyor) bMaymun(s.kus ? 'kus' : 'dur', 32.5, 68, .24);
}
// maymunu bahçede bir noktaya koy: (ox, oy) görselde hangi noktanın oraya geleceği
function bMaymun(ad, x, y, w, ox = 1035, oy = 1860, ters = false) { const m = $('bMay'); poziAl(ad).then(u => { m.src = u; }); m.style.width = w * 100 + '%'; m.style.transform = ters ? 'scaleX(-1)' : ''; m.style.left = x - (ters ? 1830 - ox : ox - 230) / 1600 * w * 100 + '%'; m.style.top = y - (oy - 60) / 1920 * w * 1.2 * .75 * 100 + '%'; m.style.zIndex = Math.round(y); }
function bSoyle(t, x, y, ms = 2600) { const b = $('bBalon'), r = $('bahceSahne').getBoundingClientRect(), q = $('bStage').getBoundingClientRect(); b.textContent = t; b.hidden = false; b.style.left = '50%'; const g = b.offsetWidth / 2 + 10; b.style.left = Math.max(g, Math.min(r.width - g, q.left - r.left + q.width * x / 100)) + 'px'; b.style.top = Math.max(116, q.top - r.top + q.height * y / 100) + 'px'; clearTimeout(bBalonT); bBalonT = setTimeout(() => { b.hidden = true; }, ms); }
// maymun sular, seçtiğin çiçek onun önünde büyür
const sulat = (x, y, b) => bMaymun('sula', x + (x > 55 ? -3 : 3), y + .3, .46 * b, 514, 1690, x > 55);
function ek(no, x, y, b) {
  if (ekiyor) return; const v = s.bahce.find(q => q.id === elde); if (!v) return; v.yer = no; ekiyor = true; const kalan = eldekiler(); elde = (kalan.find(q => q.tur === v.tur) || kalan[0] || {}).id || null; kaydet(); sesAc();
  const son = () => { ekiyor = false; bahce(); zil([659, 880]); };
  if (!CICEK[v.tur]) { bahce(v.id); setTimeout(son, 700); return; }
  bahce(null, v.id); bMaymun('toprak', x, y + .6, .46 * b, 742, 1738, x > 55);
  setTimeout(() => { bahce(v.id); sulat(x, y, b); }, 1500); setTimeout(son, 3900);
}
function sula() {
  const v = s.bahce.find(q => q.id === s.sulanacak); s.sulanacak = null; kaydet(); if (!v || !v.yer) return; const [x, y, b] = YERLER[(v.yer - 1) % N]; ekiyor = true; v.bukuk = true; bahce(); sulat(x, y, b);
  setTimeout(() => { v.bukuk = false; ekiyor = false; kaydet(); bahce(); zil([659, 784, 1047]); bSoyle('Barıştık', x, y - 17 * b); }, 2400);
}
function bilgi(v, x, y) { if (ekiyor) return; if (elde) { elde = null; } secili = v.id; bahce(); bSoyle(v.bukuk ? 'Küstü. 25 dakika çalışırsan düzelir.' : CICEK[v.tur] ? esyaAd(v.tur) + ', ' + guzelGun(v.gun) + (v.dk ? ', ' + yazSure(v.dk) + ' ' + kucuk((ETIKET.find(q => q[0] === v.etiket) || ['', ''])[1]) : '') : esyaAd(v.tur), x, y, 3600); }
$('tasi').onclick = () => { const v = s.bahce.find(q => q.id === secili); if (v) { v.yer = null; elde = v.id; } secili = null; kaydet(); bahce(); };
/* Albüm */
function foto(esya, sayfa) {
  const st = el('div', {className:'fStage'}); st.innerHTML = ARKA.bahce();
  esya.forEach(e => { const i = e.yer - 1; if (Math.floor(i / N) !== sayfa) return; const [x, y, b] = YERLER[i % N], d = el('div', {className:'yer' + (e.bukuk ? ' bukuk' : '')}, bGorsel(e.tur)); Object.assign(d.style, {left:x + '%', top:y + '%', height:boyu(e.tur, b) + '%', width:14 * b + '%', zIndex:Math.round(y)}); st.append(d); });
  return el('div', {className:'foto'}, st);
}
function albumCiz() {
  const kart = (ay, esya, alt) => { const say = Math.max(1, Math.ceil(Math.max(0, ...esya.map(e => e.yer)) / N)), n = esya.filter(e => CICEK[e.tur]).length; return el('figure', {}, ...Array.from({length:say}, (_, i) => foto(esya, i)), el('figcaption', {}, el('b', {textContent:ayAdi(ay) + ' ' + ay.slice(0, 4)}), el('small', {textContent:n + ' çiçek' + (alt || '')}))); };
  $('fotolar').replaceChildren(kart(s.bahceAy, s.bahce.filter(e => e.yer), ', devam ediyor'), ...[...s.album].reverse().map(a => kart(a.ay, a.esya)));
}
$('albumBtn').onclick = () => { albumCiz(); $('albumD').showModal(); $('albumD').scrollTop = 0; }; $('albumKapat').onclick = () => $('albumD').close();
$('bOnce').onclick = () => { bNo--; bahce(); }; $('bSonra').onclick = () => { bNo++; bahce(); };

/* =====================================================================
   9) MARKET
   ===================================================================== */
function urun(ad, fiyat, gorsel, durumu, tikla) {
  const b = el('button', {type:'button', className:'al', onclick:tikla});
  if (durumu) { b.textContent = durumu[0]; b.classList.add(durumu[1]); if (durumu[2]) b.disabled = true; } else { b.append(muzIkon(), String(fiyat)); b.disabled = s.muz < fiyat; b.setAttribute('aria-label', ad + ', ' + fiyat + ' muz'); }
  return el('div', {className:'urun'}, gorsel, el('b', {textContent:ad}), b);
}
const gor = (c, cls = '') => el('div', {className:'gor ' + cls}, c);
const ode = f => { if (s.muz < f) return false; s.muz -= f; sesAc(); zil([880, 1175]); return true; };
function market() {
  $('rCicek').replaceChildren(...Object.entries(CICEK).filter(([, v]) => v[1]).map(([k, v]) => urun(v[0], v[1], gor(resimE(k)), s.acik.includes(k) ? ['Açıldı', 'var', 1] : null, () => { if (ode(v[1])) { s.acik.push(k); s.cicek = k; kaydet(); market(); } })));
  $('rSus').replaceChildren(...Object.entries(SUS).map(([k, v]) => urun(v[0], v[1], gor(resimE(k)), null, () => { if (ode(v[1])) { elde = yeniEsya({tur:k}).id; kaydet(); git('bahce'); } })));
  $('rAks').replaceChildren(...Object.entries(AKS).filter(([k]) => !OZEL.includes(k) || s.rabia === 2).map(([k, v]) => { const t = el('div'); t.innerHTML = `<svg viewBox="420 -90 1230 1310" aria-hidden="true"><image class="${k === 'doktor' ? 'dr' : 'dm'}" href="assets/${k === 'doktor' ? 'dur-dr' : 'dur'}.webp" x="230" y="60" width="1600" height="1920"/><g transform="scale(1.06)">${k === 'doktor' ? '' : AKSC[k]}</g></svg>`; const sahip = !v[1] || s.aks.includes(k), tak = s.takili.includes(k);
    return urun(v[0], v[1], gor(t.firstChild), sahip ? [tak ? 'Çıkar' : 'Tak', tak ? 'acik' : 'var'] : null, () => { if (!sahip) { if (!ode(v[1])) return; s.aks.push(k); } if (tak) s.takili = s.takili.filter(q => q !== k); else s.takili = [...s.takili.filter(q => AKS[q][2] !== v[2]), k]; poz = ''; kaydet(); market(); }); }));
  poziAl('dur').then(u => hepsi('#rAks .dm', i => i.setAttribute('href', u))); poziAl('dur', s.kurk, s.goz, 'd' + (s.kirpik ? 'k' : '')).then(u => hepsi('#rAks .dr', i => i.setAttribute('href', u)));
  const nerde = (k, v) => v[2] === 'duvar' ? s.koy.duvar.includes(k) : s.koy[v[2]] === k;
  const koyKaldir = (k, v) => { const d = s.koy; if (v[2] !== 'duvar') { d[v[2]] = d[v[2]] === k ? null : k; return; } const i = d.duvar.indexOf(k); if (i >= 0) d.duvar[i] = null; else if (!d.duvar[0]) d.duvar[0] = k; else if (!d.duvar[1]) d.duvar[1] = k; else d.duvar = [d.duvar[1], k]; };
  $('rOda').replaceChildren(...Object.entries(ESYA).map(([k, v]) => { const sahip = !v[1] || s.esya.includes(k), on = nerde(k, v); return urun(v[0], v[1], gor(resimE('e-' + k)), sahip ? [on ? 'Kaldır' : 'Odaya koy', on ? 'acik' : 'var'] : null, () => { if (!sahip) { if (!ode(v[1])) return; s.esya.push(k); } koyKaldir(k, v); kaydet(); market(); }); }),
    ...Object.entries(HALI).map(([k, v]) => { const sahip = !v[1] || s.odaAcik.includes(k + 'hali'), on = s.hali === k; return urun(v[0], v[1], gor(resimE('h-' + k)), sahip ? [on ? 'Seçili' : 'Seç', on ? 'acik' : 'var', on] : null, () => { if (!sahip) { if (!ode(v[1])) return; s.odaAcik.push(k + 'hali'); } s.hali = k; kaydet(); market(); }); }));
  $('rYer').replaceChildren(...Object.entries(YER).map(([k, v]) => { const sahip = s.yerler.includes(k), on = s.yer === k; return urun(v[0], v[1], gor(resimE('ark-' + k, 'yerF')), sahip ? [on ? 'Buradasın' : 'Buraya geç', on ? 'acik' : 'var', on] : null, () => { if (!sahip) { if (!ode(v[1])) return; s.yerler.push(k); } s.yer = k; kaydet(); market(); }); }));
  sayilar();
}

/* =====================================================================
   10) KARNE
   ===================================================================== */
let ay = 0;
const haftaBas = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
const harf = o => o >= 1 ? 'AA' : o >= .85 ? 'BA' : o >= .7 ? 'BB' : o >= .55 ? 'CB' : o >= .4 ? 'CC' : o >= .25 ? 'DC' : 'DD';
function karne() {
  const hb = gun(haftaBas()), hafta = s.seanslar.filter(x => x.gun >= hb), top = hafta.reduce((a, x) => a + x.dk, 0), o = top / (s.haftaHedef * 60);
  $('kNot').textContent = top ? harf(o) : '?'; $('kHafta').textContent = 'Bu hafta ' + yazSure(top); $('kHedef').textContent = 'hedef ' + s.haftaHedef + ' saat'; $('kBar').style.width = Math.min(100, o * 100) + '%';
  const gt = {}; hafta.forEach(x => { gt[x.gun] = (gt[x.gun] || 0) + x.dk; }); const eniyi = Object.entries(gt).sort((a, b) => b[1] - a[1])[0];
  $('kYorum').textContent = !top ? 'Bu hafta henüz ders yok. ' + adi() + ' seni masada bekliyor.' : o >= 1 ? 'Haftalık hedefini geçtin, ' + adi() + ' seninle gurur duyuyor.' : tarih(eniyi[0]).toLocaleDateString('tr-TR', {weekday:'long'}) + ' günü efsaneydin: ' + yazSure(eniyi[1]) + '.';
  const b = new Date(); b.setDate(1); b.setMonth(b.getMonth() + ay); const y = b.getFullYear(), m = b.getMonth(), son = new Date(y, m + 1, 0).getDate();
  $('ayAd').textContent = b.toLocaleDateString('tr-TR', {month:'long', year:'numeric'}); { const u = s.sinavlar.reduce((a, x) => x.tarih > a ? x.tarih : a, ''), t = new Date(); $('aSonra').disabled = ay >= Math.max(3, u ? (+u.slice(0, 4) - t.getFullYear()) * 12 + +u.slice(5, 7) - 1 - t.getMonth() : 0); }
  const h = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(t => el('span', {textContent:t})); for (let i = (b.getDay() + 6) % 7; i--;) h.push(el('span'));
  for (let i = 1; i <= son; i++) { const g = gun(new Date(y, m, i)), dk = bugunDk(g), sn = s.sinavlar.filter(x => x.tarih === g).map(x => x.ad).join(', '), e = el('div', {}, String(i)); if (dk) { e.append(el('small', {textContent:dk < 60 ? dk + ' dk' : (Math.round(dk / 6) / 10).toLocaleString('tr-TR') + ' sa'})); e.className = dk >= s.hedef * 60 ? 'g3' : dk >= s.hedef * 30 ? 'g2' : 'g1'; } if (g > gun()) e.classList.add('ileri'); if (g === gun()) e.classList.add('bug'); if (sn) { e.classList.add('sin'); e.title = sn; } h.push(e); }
  $('takvim').replaceChildren(...h);
  let seri = 0; const d = new Date(); if (!bugunDk()) d.setDate(d.getDate() - 1); while (bugunDk(gun(d))) { seri++; d.setDate(d.getDate() - 1); }
  $('kSeri').textContent = seri > 1 ? seri + ' gündür üst üste çalışıyorsun.' : 'Koyu yeşil günlerde günlük hedefini tutturdun.';
  const on = gun(b).slice(0, 7), t = ETIKET.map(([k, ad]) => [ad, s.seanslar.filter(x => x.gun.startsWith(on) && x.etiket === k).reduce((a, x) => a + x.dk, 0)]), mx = Math.max(1, ...t.map(x => x[1]));
  $('dagilim').replaceChildren(...t.map(([ad, dk]) => { const i = el('i'); i.style.width = dk / mx * 100 + '%'; return el('div', {className:'dag'}, el('b', {textContent:ad}), el('div', {className:'cubuk'}, i), el('span', {textContent:yazSure(dk)})); }));
  const gc = x => x.tarih < gun(), sl = [...s.sinavlar].sort((a, b) => gc(a) - gc(b) || (a.tarih < b.tarih ? -1 : 1)); // önce yaklaşanlar, geçenler altta
  $('sinavlar').replaceChildren(...(sl.length ? sl.map(x => { const k = Math.round((tarih(x.tarih) - tarih(gun())) / 864e5), c = el('div', {className:'kart'}, el('div', {}, el('b', {textContent:x.ad}), el('p', {textContent:guzelGun(x.tarih) + (k > 0 ? ', ' + k + ' gün kaldı' : k === 0 ? ', bugün' : '')}))), sag = el('div', {className:'iki'});
    if (k <= 0) { const n = el('input', {type:'number', min:0, max:100, placeholder:'Notun', value:x.puan ?? '', id:'puan-' + x.id}); n.setAttribute('aria-label', x.ad + ' notu'); n.onchange = () => { x.puan = n.value === '' ? null : Math.max(0, Math.min(100, +n.value)); kaydet(); }; sag.append(n); }
    sag.append(el('button', {type:'button', className:'sade', textContent:'Sil', onclick:() => { s.sinavlar = s.sinavlar.filter(q => q !== x); kaydet(); karne(); }})); c.append(sag); return c; }) : [el('p', {textContent:'Sınav eklersen, son 7 gün masada kitaplar ve kahveler birikir.'})]));
}
$('kAz').onclick = () => { s.haftaHedef = Math.max(1, s.haftaHedef - 1); kaydet(); karne(); }; $('kCok').onclick = () => { s.haftaHedef = Math.min(80, s.haftaHedef + 1); kaydet(); karne(); };
$('aOnce').onclick = () => { ay--; karne(); }; $('aSonra').onclick = () => { ay++; karne(); };
$('sForm').onsubmit = e => { e.preventDefault(); const ad = $('sAd').value.trim(); if (!ad || !$('sTarih').value) return; s.sinavlar.push({id:s.no++, ad, tarih:$('sTarih').value, puan:null}); e.target.reset(); kaydet(); karne(); };

/* =====================================================================
   11) AYARLAR VE AÇILIŞ
   ===================================================================== */
const onizle = () => poziAl('dur').then(u => { $('onizle').src = u; });
function renkler() {
  [['kurkler', KURK, 'kurk'], ['gozler', GOZ, 'goz']].forEach(([kutu, l, alan]) => $(kutu).replaceChildren(...Object.entries(l).map(([k, v]) => { const b = el('button', {type:'button', title:v[0], onclick:() => { s[alan] = k; kaydet(); renkler(); onizle(); poz = ''; rahat(); hazirla(); }}); b.style.background = v[1]; b.setAttribute('aria-label', v[0]); b.setAttribute('aria-pressed', s[alan] === k); return b; })));
  $('gHedef').textContent = s.hedef + ' saat';
}
function ayarAc() { $('adGir').value = s.ad; $('kirpik').checked = s.kirpik; renkler(); onizle(); $('ayarD').showModal(); $('ayarD').scrollTop = 0; }
$('gAz').onclick = () => { s.hedef = Math.max(1, s.hedef - 1); renkler(); }; $('gCok').onclick = () => { s.hedef = Math.min(12, s.hedef + 1); renkler(); };
$('ayarBtn').onclick = ayarAc;
$('kirpik').onchange = e => { s.kirpik = e.target.checked; kaydet(); onizle(); poz = ''; rahat(); hazirla(); };
$('ayarD').addEventListener('close', () => { s.ad = $('adGir').value.trim(); const kodY = $('kodGir').value; $('kodGir').value = ''; if (kodY) setTimeout(() => kodBak(kodY), 50); kaydet(); sayilar(); if (durum === 'ev') ev(); });

$('bArka').innerHTML = ARKA.bahce();
kaydet();
$('sinavPul').onclick = () => git('karne');
const kodBak = v => { if (v.trim().toLocaleLowerCase('tr').replace(/ı/g, 'i') !== HEDIYE_KOD || s.rabia) return; s.rabia = 1; s.takili = s.takili.filter(k => !OZEL.includes(k)); kaydet(); if (durum === 'ev') goster('ev'); balon('Sana bir hediye geldi!', 3000); };
$('hediyeK').onclick = () => { $('hNot').textContent = HEDIYE_NOT; $('hediyeD').className = ''; $('hediyeD').showModal(); sesAc(); setTimeout(() => { $('hediyeD').className = 'acik'; zil([523, 659, 784, 1047, 1319]); }, 900); };
$('hTak').onclick = () => $('hediyeD').close();
$('hediyeD').addEventListener('close', () => { s.rabia = 2; s.kirpik = true; OZEL.forEach(k => { if (!s.takili.includes(k)) s.takili.push(k); }); sinavYukle(); kaydet(); hazirla(); goster('ev'); poz = ''; pozla('sevin', 'mutlu'); birazdan(2600); });
if (/^#rabia$/i.test(location.hash)) { if (!s.rabia) { s.rabia = 1; kaydet(); } history.replaceState(null, '', location.pathname); }
window.OYUN = {s, $, el, hepsi, KURAL, CICEK, KURK, SURE, ETIKET, YERLER, N, kaydet, gun, tarih, guzelGun, ayAdi, buAy, yazSure, saat, kucuk, adi, poziAl, ekim, yerineKoy, musait:() => ['ev','hedef'].includes(durum) && !s.aktif && !s.okul.aktif && !(window.OKUL && window.OKUL.acikMi()) && !document.querySelector('dialog[open]'), katman, yukle, DAKIKA, resimE, bGorsel, boyu, yeniEsya, git, zil, sesAc, titre, ekranAcik, ekranBirak, ode, sayilar, cicekAcik, ev};
if (window.UYG) window.UYG.kur();
if (s.aktif) { durum = 'calis'; git('oda'); donus(s.aktif.gorulme); } else { durum = s.hedefGun === gun() ? 'ev' : 'hedef'; git('oda'); }
hazirla();
}
