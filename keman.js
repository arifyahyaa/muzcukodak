/* Keman sesi tarayıcıda üretilir, dosya gerekmez. Parçaların ikisi de eski ve telifsiz.
   Nota: [dizide kaçıncı ses, kaç vuruş]. 1-7 orta oktav, 8 ve üstü ince, 0 ve altı kalın, null es */
const PARCALAR = [
  {ad:'Brahms, Ninni', vurus:.78, notalar:[[3,.5],[3,.5],[5,1.5],[3,.5],[3,1],[5,2],[3,.5],[5,.5],[8,1],[7,1.5],[6,.5],[6,1],[5,1],[2,.5],[3,.5],[4,1],[2,1],[2,.5],[3,.5],[4,2],[2,.5],[4,.5],[7,.5],[6,.5],[5,1],[7,1],[8,2],
    [1,.5],[1,.5],[8,2],[6,.5],[4,.5],[5,2],[3,.5],[1,.5],[4,1],[5,1],[6,1],[5,2],[1,.5],[1,.5],[8,2],[6,.5],[4,.5],[5,2],[3,.5],[1,.5],[4,1],[3,1],[2,1],[1,3],[null,2]]},
  {ad:'Beethoven, Neşeye Övgü', vurus:.66, notalar:[[3,1],[3,1],[4,1],[5,1],[5,1],[4,1],[3,1],[2,1],[1,1],[1,1],[2,1],[3,1],[3,1.5],[2,.5],[2,2],[3,1],[3,1],[4,1],[5,1],[5,1],[4,1],[3,1],[2,1],[1,1],[1,1],[2,1],[3,1],[2,1.5],[1,.5],[1,2],
    [2,1],[2,1],[3,1],[1,1],[2,1],[3,.5],[4,.5],[3,1],[1,1],[2,1],[3,.5],[4,.5],[3,1],[2,1],[1,1],[2,1],[-2,2],[3,1],[3,1],[4,1],[5,1],[5,1],[4,1],[3,1],[2,1],[1,1],[1,1],[2,1],[3,1],[2,1.5],[1,.5],[1,3],[null,2]]}
];
function kemanSesi(ctx, cikis, f, t, sure) { // tek nota
  const zarf = ctx.createGain(), suz = ctx.createBiquadFilter(), govde = ctx.createBiquadFilter(), titre = ctx.createOscillator(), derin = ctx.createGain(), son = t + sure;
  suz.type = 'lowpass'; suz.frequency.setValueAtTime(1500, t); suz.frequency.linearRampToValueAtTime(2600, t + .18); suz.Q.value = .6; govde.type = 'peaking'; govde.frequency.value = 520; govde.gain.value = 5; govde.Q.value = 1;
  zarf.gain.setValueAtTime(0, t); zarf.gain.linearRampToValueAtTime(.8, t + .1); zarf.gain.linearRampToValueAtTime(1, t + Math.max(.14, sure * .5)); zarf.gain.setValueAtTime(1, Math.max(t + .15, son - .06)); zarf.gain.linearRampToValueAtTime(0, son + .14);
  titre.frequency.value = 5.4; derin.gain.setValueAtTime(0, t); derin.gain.linearRampToValueAtTime(f * .006, t + Math.min(.45, sure * .7)); titre.connect(derin);
  [[1, 'sawtooth', .5], [1.0025, 'sawtooth', .3], [1, 'triangle', .5]].forEach(([k, tip, ses]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tip; o.frequency.value = f * k; derin.connect(o.frequency); g.gain.value = ses; o.connect(g).connect(suz); o.start(t); o.stop(son + .2); });
  titre.start(t); titre.stop(son + .2); suz.connect(govde).connect(zarf).connect(cikis);
}
// Gerçek kayıtlar: sırayla çalar, bitince başa döner. Yeni kayıt eklemek için dosyayı assets klasörüne koy ve adını listeye yaz. Liste boşsa yukarıdaki parçalar çalar.
const KAYITLAR = ['assets/rabia-1.mp3', 'assets/rabia-2.mp3', 'assets/rabia-3.mp3', 'assets/rabia-4.mp3'], KAYIT_AD = 'Rabia çalıyor';
let kayitSira = 0; // her açılışta kaldığı parçadan sonrakiyle başlar
function kayitCal(adYaz) {
  const a = new Audio(); let ara, bitti = false, hata = 0;
  const cal = () => { if (bitti) return; a.src = KAYITLAR[kayitSira++ % KAYITLAR.length]; a.play().catch(() => {}); };
  a.onended = () => { hata = 0; ara = setTimeout(cal, 1200); };
  a.onerror = () => { if (!bitti && ++hata < KAYITLAR.length) cal(); };
  adYaz(KAYIT_AD); cal();
  return () => { bitti = true; clearTimeout(ara); let n = 10; const z = setInterval(() => { a.volume = Math.max(0, --n / 10); if (n <= 0) { clearInterval(z); a.pause(); a.removeAttribute('src'); } }, 80); };
}
function kemanCal(ctx, adYaz) {
  if (KAYITLAR.length) return kayitCal(adYaz);
  if (!ctx) return () => {};
  const ana = ctx.createGain(), kuru = ctx.createGain(), oda = ctx.createConvolver(), islak = ctx.createGain(), n = ctx.sampleRate * 2.2 | 0, y = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let k = 0; k < 2; k++) { const d = y.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  oda.buffer = y; ana.gain.value = .17; kuru.gain.value = .8; islak.gain.value = .22; kuru.connect(ana); oda.connect(islak).connect(ana); ana.connect(ctx.destination);
  const giris = ctx.createGain(); giris.connect(kuru); giris.connect(oda);
  const DIZI = [0, 2, 4, 5, 7, 9, 11], hz = d => { const i = d - 1, o = Math.floor(i / 7); return 293.66 * Math.pow(2, o + DIZI[i - o * 7] / 12); };
  let p = 0, zaman, bitti = false;
  const parca = t0 => { if (bitti) return; const q = PARCALAR[p++ % PARCALAR.length]; adYaz(q.ad); let t = t0; q.notalar.forEach(([d, v]) => { const s = v * q.vurus; if (d !== null) kemanSesi(ctx, giris, hz(d), t, s); t += s; }); zaman = setTimeout(() => parca(t), Math.max(0, (t - ctx.currentTime - .3) * 1000)); };
  parca(ctx.currentTime + .25);
  return () => { bitti = true; clearTimeout(zaman); const t = ctx.currentTime; ana.gain.setValueAtTime(ana.gain.value, t); ana.gain.linearRampToValueAtTime(0, t + .9); setTimeout(() => ana.disconnect(), 1200); };
}
