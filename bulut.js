/* BULUT: Google ile giriş ve kayıtların telefonlar arasında ortak olması.
   Buradaki anahtar herkese açık türdendir. Veriyi veritabanındaki koruma kuralları korur (supabase/1-kurulum.sql). */
{
const ADRES = 'https://ymecrdyujwozjelkclbs.supabase.co', ANAHTAR = 'sb_publishable_C-v2zmxI9ZbF7VeWRkB5ew_eK6CRtRX', META = 'maymun-bulut';
const O = window.OYUN, {s, $, el} = O;
let sb = null, kisi = null, mesgul = false, tekrar = false, saat = null, durum = '';
const oku = () => { try { return JSON.parse(localStorage.getItem(META) || '{}'); } catch (e) { return {}; } };
const yaz = m => { try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {} };

/* ---- karşılaştırma ve birleştirme ---- */
const duz = v => Array.isArray(v) ? '[' + v.map(duz).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + duz(v[k])).join() + '}' : JSON.stringify(v ?? null);
const ayni = (a, b) => duz(a) === duz(b);
// süren seans ve hayali oda bu telefonda kalır, gerisi hesaba gider
const temiz = () => { const {aktif, okul, ...v} = JSON.parse(JSON.stringify(s)); return {...v, okul:{sahip:okul.sahip, dolap:okul.dolap}}; };
const isim = x => x && typeof x === 'object' ? x.t ? 't' + x.t : x.id !== undefined ? 'i' + x.id : duz(x) : duz(x);
function listeBir(t, y, u) { // taban, yerel, uzak
  const T = new Map(t.map(x => [isim(x), x])), Y = new Map(y.map(x => [isim(x), x])), c = [];
  u.forEach(x => { const k = isim(x); if (!T.has(k)) c.push(x); else if (Y.has(k)) c.push(ayni(Y.get(k), T.get(k)) ? x : Y.get(k)); });
  const U = new Set(u.map(isim)); y.forEach(x => { const k = isim(x); if (!U.has(k) && !T.has(k)) c.push(x); }); return c;
}
function birlestir(t, y, u) {
  t = JSON.parse(JSON.stringify(t || {})); y = JSON.parse(JSON.stringify(y)); u = JSON.parse(JSON.stringify(u));
  // iki telefonda aynı numarayı almış yeni eşyalara yeni numara
  let no = Math.max(y.no || 1, u.no || 1);
  ['bahce','sinavlar'].forEach(a => { const T = new Set((t[a] || []).map(x => x.id)), U = new Map((u[a] || []).map(x => [x.id, x])); (y[a] || []).forEach(x => { if (T.has(x.id) || !U.has(x.id) || ayni(U.get(x.id), x)) return; const yeni = no++; if (a === 'bahce') { if (y.kus && y.kus.id === x.id) y.kus.id = yeni; if (y.sulanacak === x.id) y.sulanacak = yeni; } x.id = yeni; }); });
  const c = {};
  new Set([...Object.keys(u), ...Object.keys(y)]).forEach(k => {
    const a = t[k], b = y[k], d = u[k];
    if (b === undefined || ayni(b, a)) c[k] = d === undefined && a === undefined ? b : d; else if (d === undefined || ayni(d, a)) c[k] = b;
    else if (k === 'muz') c[k] = Math.max(0, d + b - (a || 0)); else if (k === 'rabia') c[k] = Math.max(b, d);
    else if (Array.isArray(b) && Array.isArray(d)) c[k] = k === 'takili' ? b : listeBir(a || [], b, d); else c[k] = b;
    if (c[k] === undefined) delete c[k];
  });
  c.no = no; const dolu = new Set(); (c.bahce || []).forEach(x => { if (!x.yer) return; if (dolu.has(x.yer)) x.yer = null; else dolu.add(x.yer); });
  if (c.kus && c.bahce && !c.bahce.some(x => x.id === c.kus.id)) c.kus = null;
  return c;
}

/* ---- eşitleme ---- */
const goster = t => { durum = t; const e = $('hesapD'); if (e) e.textContent = t; };
const sonra = ms => { clearTimeout(saat); saat = setTimeout(esitle, ms); };
function soru(baslik, yazi, secenek) {
  return new Promise(ok => { const d = $('hesapS'); $('hesapSI').replaceChildren(el('h2', {className:'b2 orta', textContent:baslik}), el('p', {className:'orta sonuk', textContent:yazi}), ...secenek.map(([k, ad], i) => el('button', {type:'button', className:'ana' + (i ? ' ikinci' : ''), textContent:ad, onclick:() => { d.close(); ok(k); }}))); d.oncancel = e => e.preventDefault(); if ($('ayarD').open) $('ayarD').close(); d.showModal(); });
}
const ozet = v => `${O.yazSure((v.seanslar || []).reduce((t, x) => t + x.dk, 0))} çalışma, ${v.muz || 0} muz`;
async function ilkGiris(satir) { // bu telefonda bu hesap ilk kez açılıyor. false: sayfa yenileniyor
  const m = oku(), baskasinin = !!m.kisi, dolu = !baskasinin && (s.seanslar.length || s.muz || s.bahce.length || s.rabia), y = temiz();
  if (satir) {
    const yeni = {kisi, guncel:satir.guncel, taban:satir.veri};
    if (dolu && !ayni(y, satir.veri) && await soru('Hangi kayıtla devam edelim?', `Hesabında: ${ozet(satir.veri)}. Bu telefonda: ${ozet(y)}. Seçmediğin silinir.`, [['hesap','Hesabımdaki'], ['telefon','Bu telefondaki']]) === 'telefon') { yaz(yeni); return true; }
    yaz(yeni); O.yerineKoy(satir.veri); return false;
  }
  if (baskasinin || (dolu && await soru('Kayıtların hesabına eklensin mi?', `Bu telefonda ${ozet(y)} var.`, [['ekle','Evet, ekle'], ['sifir','Sıfırdan başla']]) === 'sifir')) { yaz({kisi, guncel:null}); O.yerineKoy({}); return false; }
  yaz({kisi, guncel:null}); return true;
}
const hataysa = r => { if (r.error) throw r.error; return r.data; };
async function gonderYan() { // çalışma süreleri ve görünen maymun
  const m = oku(), yeni = s.seanslar.filter(x => x.t && x.t > (m.seansT || 0) - 7 * 864e5).map(x => ({kisi, bas:new Date(x.t).toISOString(), gun:x.gun, dk:Math.max(1, Math.min(300, Math.round(x.dk))), etiket:String(x.etiket || 'ders').slice(0, 12)})), son = Math.max(0, ...s.seanslar.map(x => x.t || 0));
  if (yeni.length && (son > (m.seansT || 0) || m.seansN !== s.seanslar.length)) { for (let i = 0; i < yeni.length; i += 400) hataysa(await sb.from('seans').upsert(yeni.slice(i, i + 400), {onConflict:'kisi,bas', ignoreDuplicates:true})); yaz({...oku(), seansT:son, seansN:s.seanslar.length}); }
  const p = {id:kisi, ad:(s.ad || 'Maymun').slice(0, 14), kurk:s.kurk, goz:s.goz, ek:O.ekim()}; if (!ayni(p, oku().profil)) { hataysa(await sb.from('profil').upsert({...p, guncel:new Date().toISOString()})); yaz({...oku(), profil:p}); }
}
async function esitle() {
  if (!sb || !kisi) return; if (mesgul) { tekrar = true; return; } mesgul = true; clearTimeout(saat);
  try {
    for (let n = 0; n < 4; n++) {
      const satir = hataysa(await sb.from('kayit').select('veri,guncel').eq('id', kisi).maybeSingle());
      if (oku().kisi !== kisi && !await ilkGiris(satir)) return;
      const m = oku(), y = temiz();
      if (!satir) { const r = await sb.from('kayit').insert({id:kisi, veri:y}).select('guncel').single(); if (r.error && r.error.code === '23505') continue; yaz({...m, guncel:hataysa(r).guncel, taban:y}); break; }
      if (satir.guncel !== m.guncel) { // başka telefonda değişmiş
        const c = birlestir(m.taban, y, satir.veri);
        if (!ayni(c, y)) { if (!O.musait()) { goster('Mola verince eşitlenecek'); sonra(30000); return; } yaz({...m, guncel:satir.guncel, taban:satir.veri}); O.yerineKoy(c); return; }
        m.guncel = satir.guncel; m.taban = satir.veri; yaz(m);
      }
      if (ayni(y, m.taban)) break;
      const r = hataysa(await sb.from('kayit').update({veri:y, guncel:new Date().toISOString()}).eq('id', kisi).eq('guncel', m.guncel).select('guncel'));
      if (r.length) { yaz({...m, guncel:r[0].guncel, taban:y}); break; }
    }
    await gonderYan(); goster('Kayıtların hesabında güvende');
  } catch (e) { console.warn('bulut', e); goster('Şu an bağlanamadı, tekrar denenecek'); sonra(60000); }
  finally { mesgul = false; if (tekrar) { tekrar = false; sonra(500); } }
}
// okul bölümü sunucuya bunlarla ulaşır
const rpc = async (f, a) => hataysa(await sb.rpc(f, a));
const sayfali = async (f, a) => { let l = []; for (let i = 0; i < 20; i++) { const q = hataysa(await sb.rpc(f, a).range(i * 1000, i * 1000 + 999)); l = l.concat(q); if (q.length < 1000) break; } return l; };
let canliSon = null; // şu an çalışıyor mu: odadakiler maymununu masada görür
function canli() { const a = s.aktif || s.okul.aktif, son = a ? a.son : 0; if (!kisi || son === canliSon) return; canliSon = son; (son ? sb.from('canli').upsert({kisi, son:new Date(son).toISOString()}) : sb.from('canli').delete().eq('kisi', kisi)).then(r => { if (r.error) canliSon = null; }); }
// Kurulum denemesi: iki dakikalığına seans sürüyormuş gibi görünür. Gerçek seans varsa dokunmaz.
async function dene(ac) { if (s.aktif || s.okul.aktif) return true; if (!ac) { canliSon = -1; canli(); return true; } canliSon = -1; const r = await sb.from('canli').upsert({kisi, son:new Date(Date.now() + 120000).toISOString()}); return !r.error; }
const ACIK = /\.github\.io$|^localhost$/.test(location.hostname);
async function gir() { s.ad = $('adGir').value.trim() || s.ad; O.kaydet(); if (!sb) return false; const uyg = window.UYG && window.UYG.var, r = await sb.auth.signInWithOAuth({provider:'google', options:{redirectTo:location.origin + location.pathname, skipBrowserRedirect:!!uyg}}); if (r.error) return false; if (uyg) { window.UYG.tarayici(r.data.url); setTimeout(() => { const b = $('girisB'); if (b) b.disabled = false; }, 2000); } else try { localStorage.setItem('muzcuk-giris', Date.now()); } catch (e) {} return true; }
// Google, uygulamanın içinde girişe izin vermiyor: giriş tarayıcıda yapılır, kod uygulamaya döner. Kod tek kullanımlıktır, yalnızca girişi başlatan uygulamada işe yarar.
function uygulamayaDon() {
  if ((window.UYG && window.UYG.var) || !/Android/.test(navigator.userAgent)) return false; let t = 0; try { t = +localStorage.getItem('muzcuk-giris') || 0; localStorage.removeItem('muzcuk-giris'); } catch (e) {}
  const k = new URLSearchParams(location.search).get('code'); if (!k || Date.now() - t < 15 * 60000) return false; history.replaceState(null, '', location.pathname); const u = 'muzcuk://giris?code=' + encodeURIComponent(k), d = $('hesapS');
  $('hesapSI').replaceChildren(el('h2', {className:'b2 orta', textContent:'Giriş tamam'}), el('p', {className:'orta sonuk', textContent:'Şimdi uygulamaya dönelim.'}), el('a', {className:'ana', href:u, textContent:'Uygulamaya dön'}), el('button', {type:'button', className:'sade', textContent:'Tarayıcıda kal', onclick:() => d.close()})); d.showModal(); setTimeout(() => { location.href = u; }, 700); return true;
}
window.BULUT = {degisti:() => { if (kisi && oku().kisi === kisi) sonra(4000); canli(); }, birlestir, esitle, kisi:() => kisi, rpc, sayfali, tablo:async f => hataysa(await f(sb)), gir, acik:ACIK, dene, adres:ADRES, anahtar:ANAHTAR};

/* ---- giriş ---- */
function ciz(eposta) {
  const k = $('hesap'); k.hidden = false;
  if (!eposta) { k.replaceChildren(el('button', {type:'button', className:'ana ikinci', id:'girisB', textContent:'Google ile giriş yap', onclick:async () => { $('girisB').disabled = true; if (!await gir()) { $('girisB').disabled = false; $('girisB').textContent = 'Giriş açılamadı, tekrar dene'; } }}), el('p', {className:'minik', textContent:'Giriş yaparsan kayıtların telefonun değişse de kalır.'})); return; }
  k.replaceChildren(el('div', {className:'iki'}, el('b', {textContent:eposta, className:'eposta'}), el('button', {type:'button', className:'sade', textContent:'Çıkış yap', onclick:cikis})), el('p', {className:'minik', id:'hesapD', textContent:durum || 'Eşitleniyor'}));
}
async function cikis() {
  await esitle(); const bekleyen = oku().kisi !== kisi || !ayni(temiz(), oku().taban);
  if (await soru('Çıkış yapılsın mı?', bekleyen ? 'Son değişiklikler hesabına gönderilemedi. Çıkarsan kaybolur.' : 'Kayıtların hesabında kalır, bu telefondan silinir. Tekrar girince geri gelir.', [['kal','Vazgeç'], ['cik','Çıkış yap']]) !== 'cik') return;
  await window.HABER.cikis(); kisi = null; clearTimeout(saat); await sb.auth.signOut({scope:'local'}).catch(() => {}); localStorage.removeItem(META); O.yerineKoy(null);
}
async function ac() {
  if (!ACIK) return; if (uygulamayaDon()) return;
  await new Promise((ok, no) => { const e = el('script', {src:'supabase.js', onload:ok, onerror:no}); document.head.append(e); });
  sb = window.supabase.createClient(ADRES, ANAHTAR, {auth:{flowType:'pkce', detectSessionInUrl:true, persistSession:true, autoRefreshToken:true}});
  const {data} = await sb.auth.getSession(); const u = data.session && data.session.user;
  if (location.search.includes('code=') || location.search.includes('error=')) history.replaceState(null, '', location.pathname);
  if (u) { kisi = u.id; ciz(u.email || 'Hesabım'); canli(); window.OKUL.baglandi(); window.HABER.baglandi(); esitle(); }
  else { const r = await fetch(ADRES + '/auth/v1/settings', {headers:{apikey:ANAHTAR}}).then(q => q.json()).catch(() => null); if (r && r.external && r.external.google) ciz(null); }
  document.addEventListener('visibilitychange', () => { if (kisi) document.hidden ? (oku().kisi === kisi && !ayni(temiz(), oku().taban) && esitle()) : esitle(); }); addEventListener('online', () => esitle());
}
ac().catch(e => console.warn('bulut', e));
}
