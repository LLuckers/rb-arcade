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
  const START = 40, STRAFE = 3;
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
  const reihe = k => Math.round(33 + (H - 63) * (k + 1) / 3);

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
  function hinweis(o, h, t){
    const s = h.s, L = h.seite < 0, unten = o.y + o.h;
    if (h.art === 'schuh'){
      const w = Math.max(3, Math.round(7 * s)), hh = Math.max(2, Math.round(3 * s)), x = L ? o.x - w + 2 : o.x + o.w - 2;
      px(x, unten - hh, w, hh, SCHUH); if (s >= .75) px(x + 1, unten - hh, w - 2, 1, WEISS);
    } else if (h.art === 'hand'){
      const w = Math.max(2, Math.round(5 * s)), hh = Math.max(2, Math.round(3 * s)), y = Math.round(o.y + o.h * .45), x = L ? o.x - w + 1 : o.x + o.w - 1;
      px(x, y, w, hh, HAUT); if (s >= .75) px(L ? x - 1 : x + w, y + 1, 1, 1, HAUT);
    } else if (h.art === 'hemd'){
      const w = Math.max(2, Math.round(4 * s)), hh = Math.max(3, Math.round(9 * s)), y = Math.round(o.y + o.h * .5), x = L ? o.x - w + 1 : o.x + o.w - 1;
      px(x, y, w, hh, HEMD); if (s >= .75) px(x, y + 2, w, 1, '#1b5e20');
    }
    zzz(o.x + Math.round(o.w * .6), o.y - 6, t, h.P, s >= 1);
  }
  function neueRunde(){
    const r = Z.punkte;
    let oi; do oi = Math.floor(Math.random() * ORTE.length); while (oi === Z.ort && ORTE.length > 1);
    Z.ort = oi;
    const ort = ORTE[oi], n = Math.min(7, 3 + Math.floor(r / 2));
    const slots = misch([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n), typen = misch(ort.typen.slice());
    while (typen.length < n) typen.push(wahl(ort.typen));
    Z.objs = slots.map((sl, i) => {
      const t = TYP[typen[i]], k = Math.floor(sl / 3), cx = [32, 90, 148][sl % 3] + rnd(-5, 5);
      return { typ: typen[i], k, x: Math.round(clamp(cx - t.w / 2, 4, W - 4 - t.w)), y: reihe(k) - t.h, w: t.w, h: t.h, wack: 0 };
    }).sort((a, b) => a.k - b.k);
    Z.ziel = Z.objs[Math.floor(Math.random() * n)];
    const p = Math.min(1, r / 10), nurZzz = r >= 3 && Math.random() < .25;
    Z.hint = { art: nurZzz ? 'zzz' : wahl(['schuh', 'hand', 'hemd']), s: r < 3 ? 1 : r < 6 ? .75 : .5,
               P: nurZzz ? lerp(2.2, 3.4, p) : lerp(2, 6, p), seite: Math.random() < .5 ? -1 : 1 };
    Z.rt = 0; Z.ph = 'such'; Z.pt = 0;
    Z.kay = r >= 2 && Math.random() < .4 ? { dir: Math.random() < .5 ? 1 : -1, warte: rnd(.4, 2.2), x: 0 } : null;
    if (Z.kay) Z.kay.x = Z.kay.dir > 0 ? -30 : W + 10;
  }
  function kayHier(p){
    const k = Z.kay; if (!k || k.warte > 0) return false;
    const ky = reihe(1) + 8;
    return p.x > k.x - 16 && p.x < k.x + 38 && p.y > ky - 56 && p.y < ky + 18;
  }
  function schwebe(zeilen, x, y, farbe){ Z.schwebe.push({ zeilen, x: clamp(x, 40, W - 40), y: Math.max(36, y), t: 1.2, farbe }); }
  function fund(){
    Z.ph = 'fund'; Z.pt = 0; Z.punkte++; Z.kay = null;
    const bonus = Math.max(.5, 2.5 - Z.punkte * .2);
    Z.zeit = Math.min(START, Z.zeit + bonus);
    schwebe(['+' + (Math.round(bonus * 2) / 2).toString().replace('.', ',') + ' Sek.'], W / 2, 40, GELB);
    S.msg = { kopf: 'Gefunden!', zeilen: umbruch(wahl(SPR.fund), 26).concat(umbruch(INVENTUR, 26)) };
    const o = Z.ziel; konfetti(o.x + o.w / 2, o.y, 24); snd.tor();
  }

  registriere({
    id: 'inventar', name: 'Das Inventar', titel: ['Das', 'Inventar'],
    hilfe: ['Sperrstunde. Inventur:', '"Stühle 40, Tische 12,', 'Schmölli ..." Wo liegt er?', 'Tipp aufs Versteck!'],
    figur: { blick: 'vorn', hemd: HEMD, aermel: HEMD, haar: '#8d5524', mund: 'froh' },
    deko: (x, y) => { zzz(x + 50, y + 24, S.t, 2, true); },
    info: { key: 'rbarcade-inventar-best', titel: 'Inventur',
      raenge: [[16, 'Inventurleiter', 'Du findest ihn schneller als er einschläft.'],
               [11, 'Stammgast', 'Du kennst alle seine Lieblingsplätze.'],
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
      Z = { punkte: 0, zeit: START, ort: -1, objs: [], ziel: null, hint: null, rt: 0, ph: 'such', pt: 0, kay: null, schwebe: [], fehl: 0, tick: 99 };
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
      schwebe([Math.random() < .8 ? TYP[o.typ].nein : wahl(SPR.falsch), '-' + STRAFE + ' Sek.'], o.x + o.w / 2, o.y - 12, WEISS);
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
      if (k){ if (k.warte > 0) k.warte -= dt; else { k.x += k.dir * 58 * dt; if (k.x < -40 || k.x > W + 20) Z.kay = null; } }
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
        const dx = o.wack > 0 ? Math.round(Math.sin(o.wack * 60) * 2) : 0;
        if (o === Z.ziel && offen){
          g.globalAlpha = .35; TYP[o.typ].f(o.x, o.y, o.w, o.h); g.globalAlpha = 1;
          const fx = clamp(o.x + o.w / 2 + 25, 54, W - 4), fy = o.y + o.h - 2;
          px(fx - 54, fy - 12, 8, 6, WEISS); schlaefer(fx, fy, 2); zzz(fx - 40, fy - 22, Z.rt, 1.6, true);
          continue;
        }
        TYP[o.typ].f(o.x + dx, o.y, o.w, o.h);
        if (o === Z.ziel) hinweis(o, Z.hint, Z.rt);
      }
      const k = Z.kay;
      if (k && k.warte <= 0){ g.save(); g.translate(Math.round(k.x), reihe(1) + 8); g.scale(2, 2); kellnerKay(0, 0); g.restore(); }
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
