/* RB ARCADE – Das Inventar (Schmölli). Sperrstunde, Inventur, wo schläft er? Siehe ENTWICKLER.md */
(() => {
  const SPR = {
    fund: ['Da ist er. Wieso auch immer.', 'Da liegt er. Ganz friedlich.', 'Er war nie weg. Nur woanders.',
           'Gefunden. Schläft wie ein Murmeltier.', 'Wie ist er da reingekommen?', 'Er bleibt. Wie immer.',
           'Da. Seit drei Stunden, sagt der Wirt.'],
    falsch: ['Leer.', 'Nix.', 'Kalt.', 'Falsch geschaut.'],
    kay: ['Das ist Kay. Der zählt nicht.', 'Kay. Der arbeitet nur.', 'Kay bringt Bier. Weiter!', 'Kay ist wach. Falscher Mann.'],
    ende: ['Er lag die ganze Zeit hier.', 'Der Wirt sperrt zu. Mit ihm drin.', 'Schmölli 0. Er merkt es eh nicht.',
           'Er übernachtet halt da. Wie immer.'],
  };
  const INVENTUR = 'Vollständig. Er wird wieder mitgezählt.';
  const HEMD = '#2e7d32', SCHUH = SCHWARZ;
  const START = 30, STRAFE = 4;
  let Z;

  function scheibe(cx, cy, r, c){ for (let dy = -r; dy <= r; dy++){ const w = Math.round(Math.sqrt(r * r - dy * dy)); px(cx - w, cy + dy, w * 2 + 1, 1, c); } }
  /* Verstecke: Größe, Spruch bei Fehlgriff, Zeichnung (x, y = links oben) */
  const TYP = {
    tisch: { w: 40, h: 22, nein: 'Nur ein Tisch.', f(x, y, w, h){ px(x + 3, y + 10, 3, h - 10, '#5d4037'); px(x + w - 6, y + 10, 3, h - 10, '#5d4037'); px(x, y, w, 4, '#8d6e63'); px(x, y + 4, w, 7, '#eeeeee'); for (let i = 0; i < w; i += 8) px(x + i, y + 4, 4, 7, '#e57373'); px(x + 4, y + h - 1, w - 8, 1, 'rgba(0,0,0,.3)'); } },
    stuhl: { w: 18, h: 28, nein: 'Nur ein Stuhl.', f(x, y){ px(x + 2, y, 14, 12, '#8d6e63'); px(x + 5, y + 3, 2, 8, '#5d4037'); px(x + 11, y + 3, 2, 8, '#5d4037'); px(x, y + 12, 18, 4, '#a1887f'); px(x + 1, y + 16, 2, 12, '#5d4037'); px(x + 15, y + 16, 2, 12, '#5d4037'); } },
    schank: { w: 46, h: 32, nein: 'Nur die Schank.', f(x, y, w, h){ px(x, y + 8, w, h - 8, '#6d4c41'); px(x - 1, y + 6, w + 2, 3, '#a1887f'); px(x + 4, y + 13, 17, h - 17, '#5d4037'); px(x + 25, y + 13, 17, h - 17, '#5d4037'); px(x + 9, y - 3, 10, 2, '#9e9e9e'); px(x + 10, y - 1, 2, 7, '#bdbdbd'); px(x + 16, y - 1, 2, 7, '#bdbdbd'); px(x + 30, y + 1, 5, 5, '#ffd54f'); px(x + 30, y, 5, 1, WEISS); } },
    bank: { w: 42, h: 18, nein: 'Nur eine Bank.', f(x, y, w, h){ px(x, y, w, 3, '#8d6e63'); px(x + 4, y + 3, 2, 5, '#6d4c41'); px(x + w - 6, y + 3, 2, 5, '#6d4c41'); px(x, y + 8, w, 4, '#a1887f'); px(x, y + 12, w, 1, '#6d4c41'); px(x + 3, y + 12, 3, h - 12, '#5d4037'); px(x + w - 6, y + 12, 3, h - 12, '#5d4037'); } },
    kiste: { w: 30, h: 22, nein: 'Nur leere Flaschen.', f(x, y, w, h){ for (let i = 0; i < 4; i++){ px(x + 2 + i * 7, y, 4, 4, '#2e7d32'); px(x + 2 + i * 7, y, 4, 1, GELB); } px(x, y + 3, w, h - 3, '#c62828'); px(x + 11, y + 7, 8, 3, '#7f0000'); px(x, y + 3, w, 1, '#e57373'); } },
    fass: { w: 26, h: 30, nein: 'Nur ein Fass. Leer.', f(x, y, w, h){ px(x + 3, y, w - 6, h, '#8d5524'); px(x, y + 4, w, h - 8, '#8d5524'); px(x, y + 7, w, 2, '#555'); px(x, y + h - 9, w, 2, '#555'); px(x + 8, y + 2, 2, h - 4, '#a66a3a'); px(x + 11, y + 13, 4, 3, '#5d4037'); } },
    vorhang: { w: 30, h: 42, nein: 'Nur ein Vorhang.', f(x, y, w, h){ px(x - 2, y, w + 4, 2, '#555'); px(x, y + 2, w, h - 2, '#8e1b1b'); for (let i = 3; i < w; i += 7) px(x + i, y + 2, 2, h - 2, '#6d1414'); px(x, y + h - 2, w, 2, '#c9a227'); } },
    spind: { w: 22, h: 42, nein: 'Nur ein Spind. Riecht.', f(x, y, w, h){ px(x, y, w, h, '#78909c'); px(x + 1, y + 1, w - 2, h - 2, '#90a4ae'); for (let i = 0; i < 4; i++) px(x + 5, y + 4 + i * 3, w - 10, 1, '#455a64'); px(x + w - 5, y + 20, 2, 5, '#37474f'); px(x + 3, y + 30, 9, 6, WEISS); } },
    tasche: { w: 34, h: 16, nein: 'Nur Wegis Schuhe.', f(x, y, w, h){ px(x + 8, y, w - 16, 2, '#0d47a1'); px(x + 8, y, 2, 5, '#0d47a1'); px(x + w - 10, y, 2, 5, '#0d47a1'); px(x, y + 4, w, h - 4, '#1565c0'); px(x, y + 8, w, 1, GELB); px(x + 2, y + 5, 2, h - 6, '#0d47a1'); } },
    tonne: { w: 22, h: 30, nein: 'Nur Müll.', f(x, y, w, h){ px(x - 1, y, w + 2, 4, '#37474f'); px(x + 8, y - 2, 6, 2, '#37474f'); px(x + 1, y + 4, w - 2, h - 4, '#455a64'); for (let i = 4; i < w - 2; i += 5) px(x + i, y + 6, 1, h - 9, '#37474f'); } },
    tornetz: { w: 46, h: 30, nein: 'Nur das Tornetz.', f(x, y, w, h){ g.fillStyle = 'rgba(255,255,255,.55)'; for (let yy = y + 3; yy < y + h; yy += 3) for (let xx = x + 3; xx < x + w - 2; xx += 3) g.fillRect(xx, yy, 1, 1); px(x, y, w, 2, WEISS); px(x, y, 2, h, WEISS); px(x + w - 2, y, 2, h, WEISS); px(x + 4, y + h - 8, 6, 6, WEISS); px(x + 6, y + h - 6, 2, 2, SCHWARZ); } },
    rolle: { w: 26, h: 26, nein: 'Nur die Kabelrolle. Aha!', f(x, y){ scheibe(x + 13, y + 13, 12, '#3a3a3a'); scheibe(x + 13, y + 13, 10, '#111'); scheibe(x + 13, y + 13, 7, '#262626'); scheibe(x + 13, y + 13, 6, '#111'); scheibe(x + 13, y + 13, 3, '#9e9e9e'); px(x + 20, y + 22, 8, 1, '#111'); } },
    tuer: { w: 24, h: 42, nein: 'Zimmer 12. Falsche Tür.', f(x, y, w, h){ px(x - 2, y - 2, w + 4, h + 2, '#4e342e'); px(x, y, w, h, '#8d6e63'); px(x + 3, y + 3, w - 6, 14, '#795548'); px(x + 3, y + 21, w - 6, 17, '#795548'); px(x + w - 5, y + 20, 2, 2, GELB); px(x + 8, y + 6, 8, 5, GELB); text('12', x + 12, y + 5, 1, SCHWARZ, 'c'); } },
    wagen: { w: 36, h: 28, nein: 'Nur Zimmerservice.', f(x, y, w, h){ px(x + 12, y, 12, 6, '#e0e0e0'); px(x + 17, y - 2, 2, 2, '#bdbdbd'); px(x, y + 6, w, 3, '#bdbdbd'); px(x, y + 9, w, h - 13, WEISS); px(x, y + 9, w, 2, '#e0e0e0'); px(x + 2, y + h - 3, 4, 3, '#333'); px(x + w - 6, y + h - 3, 4, 3, '#333'); } },
    pflanze: { w: 22, h: 36, nein: 'Nur ein Gummibaum.', f(x, y, w, h){ px(x + 5, y + h - 10, w - 10, 10, '#a1572f'); px(x + 4, y + h - 11, w - 8, 2, '#8d4a2f'); px(x + 10, y + 8, 2, h - 18, '#33691e'); for (const [a, b] of [[2, 4], [12, 0], [0, 14], [13, 10], [4, 20], [12, 18]]) px(x + a, y + b, 8, 6, '#43a047'); } },
    koffer: { w: 28, h: 24, nein: 'Nur ein Koffer.', f(x, y, w, h){ px(x + 9, y, 10, 2, '#333'); px(x + 9, y, 2, 5, '#333'); px(x + 17, y, 2, 5, '#333'); px(x, y + 5, w, h - 5, '#6a1b9a'); px(x + 6, y + 5, 2, h - 5, '#4a148c'); px(x + w - 8, y + 5, 2, h - 5, '#4a148c'); } },
    sofa: { w: 46, h: 24, nein: 'Nur das WG-Sofa.', f(x, y, w, h){ px(x + 2, y, w - 4, 11, '#4e6b30'); px(x, y + 8, w, h - 11, '#5d7f3a'); px(x, y + 6, 6, h - 9, '#4e6b30'); px(x + w - 6, y + 6, 6, h - 9, '#4e6b30'); px(x + 22, y + 11, 1, 6, '#4e6b30'); px(x + 2, y + h - 3, 3, 3, '#333'); px(x + w - 5, y + h - 3, 3, 3, '#333'); } },
    kuehl: { w: 24, h: 42, nein: 'Nur Bier. Kalt.', f(x, y, w, h){ px(x, y, w, h, '#cfd8dc'); px(x + 1, y + 1, w - 2, h - 2, '#eceff1'); px(x, y + 14, w, 1, '#90a4ae'); px(x + w - 5, y + 4, 2, 7, '#90a4ae'); px(x + w - 5, y + 18, 2, 10, '#90a4ae'); px(x + 4, y + 20, 4, 4, '#e53935'); px(x + 9, y + 26, 4, 4, GELB); } },
    theke: { w: 46, h: 30, nein: 'Nur Kuchen.', f(x, y, w, h){ px(x, y, w, 11, '#b3e5fc'); px(x + 4, y + 5, 10, 6, '#795548'); px(x + 4, y + 4, 10, 1, WEISS); px(x + 18, y + 6, 10, 5, '#f8bbd0'); px(x + 32, y + 5, 10, 6, '#ffcc80'); px(x - 1, y + 11, w + 2, 3, '#5d4037'); px(x, y + 14, w, h - 14, '#8d6e63'); px(x + 3, y + 17, w - 6, 1, '#6d4c41'); } },
  };
  const wand = () => Math.round(H * .26);
  function boden(c1, c2, schritt){ const wy = wand(); for (let y = wy, i = 0; y < H; y += schritt, i++) px(0, y, W, schritt, i % 2 ? c1 : c2); }
  const ORTE = [
    { name: 'Wirtshaus', typen: ['tisch', 'stuhl', 'schank', 'bank', 'kiste', 'fass', 'vorhang'], bg(){ const wy = wand(); boden('#5d4037', '#553a30', 12); px(0, 0, W, wy, '#d7ccc8'); px(0, wy - 14, W, 14, '#6d4c41'); px(18, 36, 28, 20, '#c9a227'); px(20, 38, 24, 16, '#2e7d32'); px(20, 48, 24, 6, '#8ec9f0'); px(98, 38, 66, 11, '#3e2723'); text('Stammtisch', 131, 40, 1, GELB, 'c'); } },
    { name: 'Kabine', typen: ['spind', 'bank', 'tasche', 'tonne', 'vorhang', 'kiste'], bg(){ const wy = wand(); boden('#78909c', '#6f8591', 10); px(0, 0, W, wy, '#cfd8dc'); for (let y = 20; y < wy; y += 8) px(0, y, W, 1, '#b0bec5'); for (let x = 0; x < W; x += 8) px(x, 19, 1, wy - 19, '#b0bec5'); for (let i = 0; i < 4; i++){ px(18 + i * 44, 35, 2, 3, '#555'); px(13 + i * 44, 38, 12, 12, GELB); px(9 + i * 44, 38, 4, 5, GELB); px(25 + i * 44, 38, 4, 5, GELB); } } },
    { name: 'Tribüne', typen: ['bank', 'tornetz', 'tonne', 'rolle', 'kiste', 'tasche'], bg(){ const wy = wand(); boden('#bdbdbd', '#a8a8a8', 26); px(0, 0, W, wy, '#8ec9f0'); px(0, wy - 18, W, 18, '#9e9e9e'); for (let x = 4; x < W; x += 10) px(x, wy - 15, 6, 4, '#d32f2f'); px(40, 36, 100, 12, GELB); text('RB Erben', 90, 39, 1, SCHWARZ, 'c'); } },
    { name: 'Hotelgang', typen: ['tuer', 'wagen', 'pflanze', 'vorhang', 'koffer', 'sofa'], bg(){ const wy = wand(); px(0, wy, W, H - wy, '#8e1b1b'); for (let y = wy + 6; y < H; y += 24) px(0, y, W, 1, '#c9a227'); px(0, 0, W, wy, '#b39ddb'); for (let x = 0; x < W; x += 10) px(x, 19, 3, wy - 19, '#9575cd'); for (const x of [40, 140]){ px(x - 4, 38, 9, 6, GELB); px(x, 33, 1, 5, '#555'); } px(76, 36, 28, 20, '#c9a227'); px(78, 38, 24, 16, '#ffcc80'); px(84, 44, 12, 10, '#d84315'); } },
    { name: 'WG-Küche', typen: ['kuehl', 'tisch', 'stuhl', 'tonne', 'kiste', 'sofa'], bg(){ const wy = wand(); boden('#bcaaa4', '#a1887f', 14); px(0, 0, W, wy, WEISS); for (let y = 20; y < wy; y += 8) for (let x = (y / 8 & 1) * 8; x < W; x += 16) px(x, y, 8, 8, '#bbdefb'); px(128, 35, 38, 26, '#fffde7'); text('Putz', 147, 37, 1, SCHWARZ, 'c'); for (let i = 0; i < 3; i++) px(132, 47 + i * 4, 30, 1, '#d32f2f'); } },
    { name: 'Cafe', typen: ['theke', 'tisch', 'stuhl', 'pflanze', 'kiste', 'vorhang'], bg(){ const wy = wand(); px(0, wy, W, H - wy, '#eeeeee'); for (let y = wy; y < H; y += 10) for (let x = ((y - wy) / 10 & 1) * 10; x < W; x += 20) px(x, y, 10, 10, '#424242'); px(0, 0, W, wy, '#ffe0b2'); px(56, 36, 68, 13, '#6d4c41'); text('Cafe', 90, 39, 1, WEISS, 'c'); } },
  ];
  const reihe = k => Math.round(33 + (H - 63) * (k + 1) / 4);

  function schlaefer(x, y, sc = 1){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc); g.rotate(-Math.PI / 2);
    figur(0, 0, { blick: 'vorn', hemd: HEMD, aermel: HEMD, haar: '#8d5524' });
    px(-2, -22, 1, 1, HAUT); px(1, -22, 1, 1, HAUT); px(-3, -22, 2, 1, '#6d4c41'); px(1, -22, 2, 1, '#6d4c41');
    g.restore();
  }
  function zett(x, y, gross){ if (gross) text('z', x, y, 1, WEISS); else { px(x, y, 3, 1, WEISS); px(x + 1, y + 1, 1, 1, WEISS); px(x, y + 2, 3, 1, WEISS); } }
  function zzz(x, y, t, P, gross){
    const u = t % P;
    if (u > 1.4) return;
    for (let i = 0; i < 3; i++){ const v = u - i * .3; if (v > 0 && v < .9) zett(x + i * 4, y - v * 14 - i * 4, gross && i > 0); }
  }
  /* Attrappen: sehen aus wie ein Hinweis, sind aber keiner. f(o, links, t) zeichnet am Versteck o. */
  const ATTRAPPE = {
    schuh: { nein: 'Fremder Schuh. Nicht seiner.', f(o, L){ const x = L ? o.x - 3 : o.x + o.w - 1, y = o.y + o.h - 2; px(x, y, 4, 2, '#8d4a2f'); px(L ? x : x + 3, y - 1, 1, 1, '#8d4a2f'); } },
    mantel: { nein: 'Nur ein Mantel.', f(o, L){ const x = L ? o.x - 2 : o.x + o.w - 3, h = Math.min(14, o.h - 4); px(x, o.y + 2, 5, h, '#7d8a3a'); px(L ? x : x + 4, o.y + 2, 1, h, '#5f6b2a'); } },
    katze: { nein: 'Eine Katze. Miau.', f(o, L, t){ const x = L ? o.x - 3 : o.x + o.w, y = o.y + o.h - 9, w = Math.round(Math.sin(t * 3) * 1); px(x + w, y, 1, 6, '#ef8f2f'); px(x + w + (L ? -1 : 1), y - 1, 2, 1, '#ef8f2f'); } },
    besen: { nein: 'Nur ein Besen.', f(o, L){ const x = L ? o.x - 1 : o.x + o.w; px(x, o.y - 8, 1, o.h + 4, '#8d6e63'); px(x - 2, o.y + o.h - 5, 5, 5, '#d9b44a'); } },
    gast: { nein: 'Falscher Schläfer.', f(o, L, t){ const cx = o.x + (L ? 8 : o.w - 8), y = o.y - 5; px(cx - 3, y, 7, 5, HAUT); px(cx - 3, y - 1, 7, 2, '#c9a227'); px(cx - 2, y + 2, 2, 1, '#6d4c41'); px(cx + 1, y + 2, 2, 1, '#6d4c41'); zzz(cx + 4, y - 3, t, 2.6, false); } },
  };
  /* Der echte Hinweis: klein. Ab Runde 3 blitzt er nur kurz auf. */
  function hinweisDa(h, t){ return (t % h.P) < h.an; }
  function hinweis(o, h, t){
    if (h.art === 'wackel' || !hinweisDa(h, t)) return;
    const L = h.seite < 0;
    if (h.art === 'schuh'){ const x = L ? o.x - 2 : o.x + o.w - 1; px(x, o.y + o.h - 2, 3, 2, SCHUH); }
    else { const x = L ? o.x - 1 : o.x + o.w - 1, y = o.y + Math.round(o.h * .55); px(x, y, 2, h.gross ? 5 : 3, HEMD); }
  }
  function neueRunde(){
    const r = Z.punkte;
    let oi; do oi = Math.floor(Math.random() * ORTE.length); while (oi === Z.ort && ORTE.length > 1);
    Z.ort = oi;
    const ort = ORTE[oi], n = Math.min(12, 8 + Math.floor(r / 2));
    const slots = misch([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, n), typen = misch(ort.typen.slice());
    while (typen.length < n) typen.push(wahl(ort.typen));
    Z.objs = slots.map((sl, i) => {
      const t = TYP[typen[i]], k = Math.floor(sl / 3), cx = [30, 90, 150][sl % 3] + rnd(-9, 9);
      return { typ: typen[i], k, x: Math.round(clamp(cx - t.w / 2, 3, W - 3 - t.w)), y: reihe(k) - t.h + Math.round(rnd(-3, 3)), w: t.w, h: t.h, wack: 0, attr: null, aseite: 1 };
    }).sort((a, b) => a.y + a.h - b.y - b.h);
    Z.ziel = Z.objs[Math.floor(Math.random() * n)];
    const andere = misch(Z.objs.filter(o => o !== Z.ziel)), atypen = misch(Object.keys(ATTRAPPE));
    for (let i = 0; i < Math.min(5, 2 + Math.floor(r / 2)); i++){ andere[i].attr = atypen[i]; andere[i].aseite = Math.random() < .5 ? -1 : 1; }
    const art = r < 2 ? wahl(['schuh', 'hemd']) : wahl(['schuh', 'hemd', 'wackel']);
    Z.hint = { art, seite: Math.random() < .5 ? -1 : 1, gross: r < 2,
               P: art === 'wackel' ? (r < 5 ? 2.6 : 3.6) : r < 3 ? 1 : r < 6 ? 2.6 : 3.4,
               an: art === 'wackel' ? .3 : r < 3 ? 99 : r < 6 ? .7 : .35,
               hilfeAb: r < 3 ? 7 : 10 };
    Z.rt = 0; Z.ph = 'such'; Z.pt = 0; Z.kay = null;
    Z.kayNext = r >= 1 ? rnd(.8, 3) : 99; Z.flNext = r >= 2 ? rnd(1.5, 4) : 99; Z.fl = 0;
  }
  function kayHier(p){
    const k = Z.kay; if (!k) return false;
    return p.x > k.x - 16 && p.x < k.x + 38 && p.y > k.y - 56 && p.y < k.y + 18;
  }
  function schwebe(zeilen, x, y, farbe){ Z.schwebe.push({ zeilen, x: clamp(x, 40, W - 40), y: Math.max(36, y), t: 1.2, farbe }); }
  function fund(){
    Z.ph = 'fund'; Z.pt = 0; Z.punkte++; Z.kay = null;
    const bonus = Math.max(1, 3 - Z.punkte * .25);
    Z.zeit = Math.min(START, Z.zeit + bonus);
    schwebe(['+' + (Math.round(bonus * 2) / 2).toString().replace('.', ',') + ' Sek.'], W / 2, 40, GELB);
    S.msg = { kopf: 'Gefunden!', zeilen: umbruch(wahl(SPR.fund), 26).concat(umbruch(INVENTUR, 26)) };
    const o = Z.ziel; konfetti(o.x + o.w / 2, o.y, 24); snd.tor();
  }

  registriere({
    id: 'inventar', name: 'Das Inventar', titel: ['Das', 'Inventar'],
    hilfe: ['Sperrstunde. Wo liegt er?', 'Er trägt ein grünes Hemd.', 'Vorsicht vor Attrappen!', 'Falsch getippt: -4 Sek.'],
    figur: { blick: 'vorn', hemd: HEMD, aermel: HEMD, haar: '#8d5524', mund: 'froh' },
    deko: (x, y) => { zzz(x + 50, y + 24, S.t, 2, true); },
    info: { key: 'rbarcade-inventar-best', titel: 'Inventur',
      raenge: [[14, 'Inventurleiter', 'Du findest ihn schneller als er einschläft.'],
               [10, 'Stammgast', 'Du kennst alle seine Lieblingsplätze.'],
               [7, 'Bekannter', 'Ihr kennt euch. Vom Suchen.'],
               [4, 'Neuling', 'Er schläft. Du suchst noch.'],
               [1, 'Zufallsfund', 'Einmal gefunden. Er hat es nicht gemerkt.'],
               [0, 'Blindfisch', 'Schmölli 0. Er schläft noch irgendwo.']],
      wort: () => 'Mal gefunden',
      teil: n => `Das Inventar: Schmölli ${n} Mal gefunden, er schläft immer noch` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => {
      ORTE[0].bg();
      const a = TYP.tisch, b = TYP.fass, c = TYP.schank;
      c.f(20, reihe(1) - c.h, c.w, c.h); b.f(120, reihe(1) - b.h, b.w, b.h); a.f(70, reihe(2) - a.h, a.w, a.h);
      zzz(136, reihe(1) - b.h - 6, S.t, 2, true);
    },
    introDauer: 2.4,
    intro(u){
      ORTE[0].bg();
      const ty = Math.round(H * .64), t = TYP.tisch, st = TYP.stuhl;
      const doppelt = (x, y, f) => { g.save(); g.translate(x, y); g.scale(2, 2); f(); g.restore(); };
      doppelt(12, ty - 56, () => st.f(0, 0, st.w, st.h)); doppelt(132, ty - 56, () => st.f(0, 0, st.w, st.h));
      doppelt(50, ty - 44, () => t.f(0, 0, t.w, t.h));
      // Der Wirt zählt mit Klemmbrett
      const wx = 140, wy = H - 22;
      gross(wx, wy, { blick: 'vorn', hemd: WEISS, aermel: WEISS, haar: '#9e9e9e', mund: u > 1.2 && u < 1.75 ? 'traurig' : '' }, 2);
      px(wx - 10, wy - 20, 20, 12, '#1565c0'); px(wx - 26, wy - 36, 12, 16, '#c9a227'); px(wx - 24, wy - 34, 8, 12, WEISS);
      const zeile = u < .15 ? '' : u < .7 ? 'Stühle 40' : u < 1.2 ? 'Tische 12' : u < 1.75 ? 'Schmölli ...?' : '';
      if (zeile){ const w = tw(zeile) + 6, bx = W - 4 - w; px(bx, wy - 68, w, 11, WEISS); px(wx - 2, wy - 57, 3, 3, WEISS); text(zeile, bx + 3, wy - 66, 1, SCHWARZ); }
      if (u >= 1.75){
        px(0, 0, W, H, 'rgba(0,0,0,' + (.8 * Math.min(1, (u - 1.75) / .15)).toFixed(2) + ')');
        if (u >= 1.95) doppelt(50, ty - 44, () => { px(37, 18, 8, 4, '#5a5a5a'); px(38, 18, 6, 1, WEISS); px(44, 21, 1, 1, '#9e9e9e'); zzz(26, 14, u - 1.95, 1.3, true); });
      }
      if (introKreuzt(.15) || introKreuzt(.7)) pieps(660, 0, .05, .04);
      if (introKreuzt(1.2)) pieps(440, 0, .12, .04, 330);
      if (introKreuzt(1.75)) pieps(140, 0, .08, .06, 70);
      if (introKreuzt(2.0)) pieps(220, 0, .3, .03, 180, 'sine');
    },
    neu(){
      Z = { punkte: 0, zeit: START, ort: -1, objs: [], ziel: null, hint: null, rt: 0, ph: 'such', pt: 0, kay: null, kayNext: 99, fl: 0, flNext: 99, schwebe: [], fehl: 0, tick: 99 };
      neueRunde();
    },
    tipp(p){
      if (Z.ph === 'fund'){ if (Z.pt > .5) Z.pt = Z.pt < .7 ? .7 : 99; return; }
      if (Z.ph !== 'such' || !p) return;
      if (kayHier(p)){ schwebe(umbruch(wahl(SPR.kay), 16), p.x, p.y - 14, WEISS); pieps(440, 0, .06, .04); return; }
      const o = Z.objs.slice().reverse().find(q => p.x >= q.x - 4 && p.x < q.x + q.w + 4 && p.y >= q.y - 6 && p.y < q.y + q.h + 4);
      if (!o) return;
      if (o === Z.ziel){ fund(); return; }
      Z.zeit -= STRAFE; Z.fehl++; o.wack = .3; S.beben = .15; snd.fehler();
      const nein = o.attr ? ATTRAPPE[o.attr].nein : Math.random() < .8 ? TYP[o.typ].nein : wahl(SPR.falsch);
      schwebe([nein, '-' + STRAFE + ' Sek.'], o.x + o.w / 2, o.y - 12, WEISS);
    },
    update(dt){
      for (const s of Z.schwebe){ s.y -= 14 * dt; s.t -= dt; }
      Z.schwebe = Z.schwebe.filter(s => s.t > 0);
      for (const o of Z.objs) if (o.wack > 0) o.wack -= dt;
      Z.rt += dt;
      if (Z.ph === 'fund'){
        Z.pt += dt;
        if (Z.pt > 2.1){ S.msg = null; neueRunde(); }
        return;
      }
      if (Z.ph === 'ende'){
        Z.pt += dt;
        if (Z.pt > 2.4){ Z.ph = 'aus'; S.msg = null; ende(); }
        return;
      }
      if (Z.ph !== 'such') return;
      const k = Z.kay;
      if (k){ k.x += k.dir * 52 * dt; if (k.x < -40 || k.x > W + 20){ Z.kay = null; Z.kayNext = rnd(1.5, 4); } }
      else if ((Z.kayNext -= dt) <= 0){ const dir = Math.random() < .5 ? 1 : -1; Z.kay = { dir, x: dir > 0 ? -30 : W + 10, y: reihe(1 + Math.floor(Math.random() * 2)) + 6 }; }
      if (Z.fl > 0) Z.fl -= dt;
      else if ((Z.flNext -= dt) <= 0){ Z.fl = rnd(.35, .7); Z.flNext = rnd(2.5, 5); }
      Z.zeit -= dt;
      const sek = Math.ceil(Z.zeit);
      if (sek <= 5 && sek < Z.tick){ Z.tick = sek; pieps(990, 0, .05, .04); }
      if (sek > 5) Z.tick = 99;
      if (Z.zeit <= 0){
        Z.zeit = 0; Z.ph = 'ende'; Z.pt = 0; Z.kay = null; snd.fehler();
        S.msg = { kopf: 'Sperrstunde!', zeilen: umbruch(wahl(SPR.ende), 26) };
      }
    },
    zeichne(){
      const ort = ORTE[Math.max(0, Z.ort)];
      ort.bg();
      const offen = Z.ph === 'fund' || Z.ph === 'ende' || Z.ph === 'aus';
      for (const o of Z.objs){
        const h = Z.hint, hinweisWack = o === Z.ziel && !offen && h.art === 'wackel' && hinweisDa(h, Z.rt);
        const dx = o.wack > 0 ? Math.round(Math.sin(o.wack * 60) * 2) : hinweisWack ? Math.round(Math.sin(Z.rt * 50)) : 0;
        if (o === Z.ziel && offen){
          g.globalAlpha = .35; TYP[o.typ].f(o.x, o.y, o.w, o.h); g.globalAlpha = 1;
          const fx = clamp(o.x + o.w / 2 + 25, 54, W - 4), fy = o.y + o.h - 2;
          px(fx - 54, fy - 12, 8, 6, WEISS); schlaefer(fx, fy, 2); zzz(fx - 40, fy - 22, Z.rt, 1.6, true);
          continue;
        }
        TYP[o.typ].f(o.x + dx, o.y, o.w, o.h);
        if (o.attr) ATTRAPPE[o.attr].f(o, o.aseite < 0, Z.rt + o.x * .1);
        if (o === Z.ziel && Z.ph === 'such'){
          hinweis(o, Z.hint, Z.rt);
          if (Z.rt > Z.hint.hilfeAb) zzz(o.x + Math.round(o.w * .6), o.y - 4, Z.rt - Z.hint.hilfeAb, 3, false);
        }
      }
      const k = Z.kay;
      if (k){ g.save(); g.translate(Math.round(k.x), k.y); g.scale(2, 2); kellnerKay(0, 0); g.restore(); }
      if (Z.ph === 'such' && Z.fl > 0 && Math.floor(Z.fl * 14) % 2) px(0, 19, W, H, 'rgba(0,0,0,.88)');
      for (const s of Z.schwebe){
        const w = Math.max(...s.zeilen.map(l => tw(l))) + 6, h = s.zeilen.length * 9 + 3, sx = clamp(s.x, w / 2 + 1, W - w / 2 - 1);
        px(sx - w / 2, s.y - 2, w, h, 'rgba(0,0,0,.75)');
        s.zeilen.forEach((l, i) => text(l, sx, s.y + i * 9, 1, i === 1 && s.zeilen.length === 2 && l.startsWith('-') ? '#ff5252' : s.farbe, 'c'));
      }
      kopfzeile('Funde', pad3(Z.punkte), '0:' + String(Math.ceil(Z.zeit)).padStart(2, '0'));
      px(0, 19, W, 13, 'rgba(0,0,0,.6)');
      if (Z.punkte < 1 && Z.ph === 'such') text('Wo schläft er? Tippen!', W / 2, 22, 1, GELB, 'c');
      else { text(ort.name, 4, 22, 1, WEISS); text('Schmölli ' + (Z.ph === 'fund' ? '1' : Z.ph === 'ende' || Z.ph === 'aus' ? '0' : '?'), W - 4, 22, 1, Z.ph === 'fund' ? GELB : WEISS, 'r'); }
      if (S.msg && ((Z.ph === 'fund' && Z.pt >= .7) || (Z.ph === 'ende' && Z.pt >= .8))) kasten(S.msg.kopf, S.msg.zeilen, Z.ph === 'fund' ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
