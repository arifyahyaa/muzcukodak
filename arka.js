/* Arka planlar. Görseller assets/ark-*.webp, odadaki eşyaların yerleri aşağıda. */
const arkaGor = ad => `<img class="zemin" src="assets/ark-${ad}.webp" alt="" draggable="false">`;
// yüzde olarak: [orta x, üst y ya da taban y, en, boy]
const ODA_YER = {
  perde:[50, 23.5, 47, 35], hali:[50, 77.5, 76, 18],
  yer:{ayakli:[16, 84, 15, 31], puf:[17, 86, 23, 16], bitki:[15, 85, 20, 23]}, dolap:{masaL:[14, 53, 12, 11.5], kalem:[13.5, 53, 9, 8]}
};
// Duvardaki eşyalar halatla sarkar: [x, y, en, boy] ve iki halatın bağlandığı noktalar (1728x2304 ölçüsünde, sol duvara göre)
const ASILI = {
  tablo:[[161, 690, 330, 267], [[222, 704], [430, 704]]], plak:[[168, 678, 316, 317], [[262, 706], [390, 706]]], ay:[[198, 650, 274, 380], [[258, 722], [413, 722]]],
  muz:[[198, 645, 274, 380], [[258, 722], [413, 722]]], saat:[[165, 650, 345, 370], [[250, 760], [421, 760]]],
  keman:[[172, 655, 330, 385], [[272, 832], [421, 745]]], palet:[[175, 690, 320, 330], [[248, 790], [425, 790]]],
  raf:[[165, 745, 340, 300], [[202, 905], [468, 905]]], ip:[[202, 852, 266, 116], [[209, 866], [461, 866]]]
};
// taraf 0: ağaç dalına dolanır, taraf 1: kirişteki çiviye asılır
const asiliGor = (k, taraf) => {
  const [[x, y, w, h], u] = ASILI[k], [dx, dy] = taraf ? [1082, 45] : [0, 0], ux = taraf ? 1417 : 326, uy = taraf ? 534 : 446;
  const yol = u.map(([a, b]) => `M${ux} ${uy}L${a + dx} ${b + dy}`); if (!taraf) yol.push('M326 446C302 420 296 372 312 346C322 334 338 340 338 356C338 392 334 420 326 446');
  const ip = yol.map(d => `<path d="${d}" stroke="#5F3418" stroke-width="12"/>`).join('') + yol.map(d => `<path d="${d}" stroke="#D6AC74" stroke-width="7"/><path d="${d}" stroke="#A87A45" stroke-width="7" stroke-dasharray="2.500 8" stroke-linecap="butt"/>`).join('');
  const dugum = taraf ? `<circle cx="${ux}" cy="${uy - 2}" r="13" fill="#8C8580" stroke="#4A2C18" stroke-width="5"/><circle cx="${ux - 4}" cy="${uy - 6}" r="3.500" fill="#D8D2CC"/>` : `<rect x="${ux - 13}" y="${uy - 13}" width="26" height="22" rx="8" fill="#D6AC74" stroke="#5F3418" stroke-width="5"/><path d="M${ux - 10} ${uy - 2}h20" stroke="#A87A45" stroke-width="3"/>`;
  return `<svg class="esya ipler" viewBox="0 0 1728 2304" preserveAspectRatio="none" aria-hidden="true">${ip}${dugum}</svg>` + esyaGor('e-' + k, [(x + dx + w / 2) / 17.28, (y + dy) / 23.04, w / 17.28, h / 23.04], false, 'orta');
};
const esyaGor = (src, [x, y, w, h], taban, cls = '') => `<img class="esya ${cls}" src="assets/${src}.webp" alt="" draggable="false" style="left:${x - w / 2}%;width:${w}%;height:${h}%;top:${taban ? y - h : y}%">`;
const ARKA = {
  // o: {hali, duvar:[sol, sag], perde, yer, dolap}
  oda: o => arkaGor('oda')
    + (o.perde ? esyaGor('e-perde', ODA_YER.perde, false, 'ger') : '')
    + (o.duvar[0] ? asiliGor(o.duvar[0], 0) : '') + (o.duvar[1] ? asiliGor(o.duvar[1], 1) : '')
    + (o.dolap ? esyaGor('e-' + o.dolap, ODA_YER.dolap[o.dolap], true) : '') + (o.yer ? esyaGor('e-' + o.yer, ODA_YER.yer[o.yer], true) : '')
    + esyaGor('h-' + o.hali, ODA_YER.hali, false, 'ger'),
  kutup: o => arkaGor('kutup') + esyaGor('h-' + o.hali, ODA_YER.hali, false, 'ger'),
  nefes: () => arkaGor('nefes'),
  bahce: () => arkaGor('bahce')
};
