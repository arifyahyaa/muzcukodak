/* HABER: bildirimler. iPhone ve iPad'de yalnızca ana ekrana eklenen uygulamada çalışır, Apple'ın kuralı böyle. */
{
const {s, $, el} = window.OYUN, B = () => window.BULUT, uyg = !!(window.UYG && window.UYG.var), android = /Android/.test(navigator.userAgent);
const elma = !uyg && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
const ekranda = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const olur = !uyg && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && (!elma || ekranda), sitede = () => B() && B().acik;
let acik = null, mesgul = false, not = '';
const bayt = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - t.length % 4) % 4)), c => c.charCodeAt(0));
const abone = async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.pushManager.getSubscription(); };
async function kaydol(a) { const kod = await B().rpc('bildirim_ac', {p_adres:a.endpoint, p_bitis:!android}); await (await caches.open('muzcuk')).put('kod', new Response(kod)); acik = true; }

async function ac() {
  if (mesgul) return; mesgul = true; not = '';
  try {
    const izin = await Notification.requestPermission(); // dokunuşun hemen ardından istenmeli
    if (izin !== 'granted') { not = izin === 'denied' ? 'İzin kapalı. ' + (elma ? 'Ayarlar’da Bildirimler’e gir, bu uygulamayı bulup izin ver.' : 'Tarayıcının site ayarlarından bildirime izin ver.') : ''; return; }
    not = 'Açılıyor'; ciz(); await navigator.serviceWorker.register('sw.js'); const r = await navigator.serviceWorker.ready, k = bayt(await B().rpc('bildirim_anahtari', {}));
    let a = await r.pushManager.getSubscription(); if (!a) a = await r.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:k});
    await kaydol(a); await B().rpc('bildirim_dene', {}); not = 'Birazdan deneme bildirimi gelecek.'; ciz(); izle(a.endpoint, Date.now());
  } catch (e) { console.warn('haber', e); not = e && e.code === 'PGRST202' ? 'Veritabanının 4. adımı eksik.' : 'Şu an açılamadı, tekrar dene.'; }
  finally { mesgul = false; ciz(); }
}
// Gönderim ulaşmadıysa söyle, sessizce beklemesin
async function izle(a, t0) { if (Date.now() - t0 > 40000) { not = 'Deneme henüz gitmedi. Gelmezse kapatıp yeniden aç.'; return ciz(); } await new Promise(k => setTimeout(k, 5000)); let r = null; try { r = await B().rpc('bildirim_sonuc', {p_adres:a}); } catch (e) {} if (r === null) return izle(a, t0); not = r >= 200 && r < 300 ? 'Deneme bildirimi gönderildi.' : 'Gönderilemedi, kod ' + r + '.'; ciz(); }
async function kapat() { if (mesgul) return; mesgul = true; try { const a = await abone(); if (a) { await B().rpc('bildirim_kapat', {p_adres:a.endpoint}); await a.unsubscribe(); } acik = false; not = ''; } catch (e) { not = 'Şu an kapatılamadı.'; } finally { mesgul = false; ciz(); } }

function ciz() {
  const k = $('haber'); k.hidden = !sitede() || !(uyg || olur || elma); if (k.hidden) return;
  const kur = (alt, dugme, ...x) => k.replaceChildren(...[el('div', {className:'iki'}, el('div', {}, el('b', {textContent:'Bildirimler'}), el('p', {className:'minik solda', textContent:alt})), dugme), not ? el('p', {className:'minik solda', role:'status', textContent:not}) : null, ...x].filter(Boolean)), cip = (t, f) => el('button', {type:'button', className:'cip dar', textContent:t, onclick:f});
  if (uyg) return kur('Seans bitince haber gelir. Biri seni beklerken de gelsin istersen tarayıcıda aç.', cip('Tarayıcıda aç', () => window.UYG.tarayici(location.origin + location.pathname)));
  if (!olur) return kur('Seans bitince ve biri seni beklerken haber gelir', cip('Aç', () => { not = ''; kur('Önce ana ekrana eklemen gerekiyor', null, el('ol', {className:'adimL'}, ...['Safari’de Paylaş düğmesine dokun.', 'Ana Ekrana Ekle’ye, sonra Ekle’ye dokun.', 'Ana ekrandaki maymunu aç, Google ile giriş yap.', 'Orada bu bölüme gelip Aç’a dokun.'].map(t => el('li', {textContent:t})))); }));
  if (!B().kisi()) return kur('Önce Google ile giriş yap', null);
  kur(acik ? (android ? 'Biri seni beklerken haber gelir' : 'Seans bitince ve biri seni beklerken haber gelir') : 'Kapalı', acik ? cip('Kapat', kapat) : cip('Aç', ac));
}
window.HABER = {ciz, async baglandi() { if (olur) try { const a = await abone(); acik = !!a && Notification.permission === 'granted'; if (acik) await kaydol(a); } catch (e) { console.warn('haber', e); } ciz(); }, async cikis() { if (olur) try { const a = await abone(); if (a) { await B().rpc('bildirim_kapat', {p_adres:a.endpoint}); await a.unsubscribe(); } acik = false; } catch (e) {} }};
ciz();
}
