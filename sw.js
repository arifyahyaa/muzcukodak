/* Arka plandaki parça: yalnızca bildirim için. Bildirim boş gelir, yazısı cihaza özel kodla sorulur (supabase/4-bildirim.sql).
   Dosya saklamaz, sayfaların yüklenmesine karışmaz. */
const ADRES = 'https://ymecrdyujwozjelkclbs.supabase.co', ANAHTAR = 'sb_publishable_C-v2zmxI9ZbF7VeWRkB5ew_eK6CRtRX';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
async function haber() {
  let m = null;
  try {
    const k = await (await caches.open('muzcuk')).match('kod'), c = new AbortController(); setTimeout(() => c.abort(), 6000);
    if (k) { const r = await fetch(ADRES + '/rest/v1/rpc/bildirim_al', {method:'POST', cache:'no-store', signal:c.signal, headers:{apikey:ANAHTAR, 'content-type':'application/json'}, body:JSON.stringify({p_kod:await k.text()})}); if (r.ok) m = await r.json(); }
  } catch (e) {}
  // iPhone ve iPad her gelen haberde bir şey gösterilmesini şart koşar
  await self.registration.showNotification(m ? m.baslik : 'Muzcuk Odak', {body:m ? m.yazi : 'Yeni bir haberin var.', icon:'assets/ikon-180.png', badge:'assets/ikon-180.png', tag:m ? m.tur : 'haber', renotify:true});
}
self.addEventListener('push', e => e.waitUntil(haber()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(l => { const c = l.find(x => new URL(x.url).pathname.startsWith(new URL(self.registration.scope).pathname) && !x.url.includes('bekle.html')); return c ? c.focus() : self.clients.openWindow(self.registration.scope); }));
});
