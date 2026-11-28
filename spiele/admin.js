/* RB ARCADE – Der stille Admin (Lux): Der trockene Spruch. Siehe ENTWICKLER.md
   Am Stammtisch reden alle durcheinander. Wird es kurz still, tippt man: Lux lässt einen trockenen Spruch fallen,
   der ganze Tisch lacht. Ins Laute getippt hört ihn keiner, verpasste Stille ebenso. Später gibt es Fast-Stillen als Falle. */
(() => {
  // Lux' Sprüche: zwei Drittel Verein und JHV, ein Drittel Selbstironie aus dem Hauptberuf
  const SPRUECHE = [
    'Training abgesagt. Drei Zusagen. Rekord.',
    'Letzter Sieg 1865. Wir bauen auf.',
    '13 Turniere. Dabei sein ist alles.',
    'Wegi trifft mit der Ferse. Laut Wegi.',
    'Das Knie vom Coach hat einen eigenen Spielerpass.',
    'Ohne Tobi wären wir ein Lesekreis.',
    'Unsere Taktik: Ball zu Tobi.',
    'Kondition haben wir. Irgendwo.',
    'Das Bier ist die einzige Viererkette, die hält.',
    'Dritte Halbzeit: da sind wir Weltklasse.',
    'Aufgewärmt wird beim Wirt.',
    'Unser Pressing: Wer zahlt die Runde?',
    'Die JHV ist unser bestbesuchtes Training.',
    'Tagesordnungspunkt eins: Wer holt Bier?',
    'Antrag auf Training. Abgelehnt. Einstimmig.',
    'Kassabericht: Danke, Bicka.',
    'Kevin hat sich entschuldigt. Glaub ich.',
    'Schmölli ist da. Keiner weiß wieso.',
    'Kay serviert schneller, als wir laufen.',
    'Otto Rauschbart wär stolz. Vermutlich nicht.',
    'Wir verlieren mit Stil. Seit 2011.',
    'Mein Matchplan passt auf einen Bierdeckel.',
    'Totenstille. Mein Fachgebiet.',
    'Beruflich hab ich mit Ruhigeren zu tun.',
    "Ich bin's gewohnt, dass keiner antwortet.",
    'Die Kondition ist von uns gegangen.',
    'Das Training ruht in Frieden.',
    'Zu mir kommen am Ende alle.',
    'Wir sind nicht tot. Wir schauen nur so.',
    'Ich trag Schwarz. Passt zu unserer Tabelle.',
    'Pünktlich bin ich nur beruflich.',
    'Still sitzen kann ich. Berufskrankheit.',
    'Der Kader ist fit. Für meine Verhältnisse.',
  ];
  const SPR = {
    lach: ['HAHA!', 'HAHAHA!', 'Der war gut!', 'HA!', 'Hör auf!', 'Oida!'],
    hae: ['Hä?', 'Was?', 'Wie bitte?', 'Hm?', 'Lauter!'],
    falle: ['...und dann', 'Übrigens...', 'Eins noch:', 'Moment...', 'Wo war ich?'],
    ende: ['Lux trinkt aus und sagt nichts mehr.', 'Der Wirt sperrt zu. Lux nickt.', 'Lux denkt sich den Rest.',
      'Der beste Spruch bleibt heute ungesagt.', 'Lux sagt nichts. Er hat es sich gemerkt.'],
  };
  const LUX = { hemd: '#212121', aermel: '#212121', haar: '#2b2b2b' };
  // Der Stammtisch, von links. art steuert, wie jemand lärmt.
  const LEUTE = [
    { n: 'Bicka', x: 18, art: 'bicka', o: { hemd: '#8d4a1f', aermel: '#8d4a1f', haar: '#3b2a1a' }, rede: ['Kennt ihr den?', 'HAHAHA!', 'Pass auf:', 'HAHA! Gut, oder?'] },
    { n: 'Wegi', x: 42, art: 'bier', o: { hemd: '#d32f2f', aermel: '#d32f2f', haar: '#6b4a2b', krone: true }, rede: ['Prost!', 'Mit der Ferse!', 'Noch eins!'] },
    { n: 'Klaus', x: 66, art: 'klaus', o: { hemd: '#1565c0', aermel: '#1565c0', haar: '#6b4a2b' }, rede: ['Polizze?', 'Gut versichert!', 'Hörts zu!'] },
    { n: 'Lux', x: 90, art: 'lux', o: LUX },
    { n: 'Schmölli', x: 114, art: 'bier', o: { hemd: '#2e7d32', aermel: '#2e7d32', haar: '#8d5524' }, rede: ['Noch a Runde!', 'Prost!', 'Wirt!'] },
    { n: 'Koch', x: 138, art: 'disc', o: { hemd: '#00838f', aermel: '#00838f', haar: '#3e2723' }, rede: ['Discgolf!', 'Birdie!', 'Noch ein Burger!'] },
    { n: 'Dronca', x: 162, art: 'ruhig', o: { hemd: '#455a64', aermel: '#455a64', haar: '#2b2b2b' } },
  ];
  const REDNER = [0, 1, 2, 4, 5];                       // wer in der Fast-Stille weiterredet
  const SCHUEDI = ['Musik!', 'Tanzen!', 'Knie passt!'], KAY = ['Bitte sehr!', 'Noch wer?', 'Ein Stilles für Lux!'];
  const TY = () => Math.round(H * .56), SX = 34, SY = () => H - 52, KY = () => H - 38;
  const ZONE = .24, AB = .3, AB_OK = .22;
  const fenster = n => Math.max(.1, 1.2 * Math.pow(.85, n));     // wird stetig kürzer: irgendwann erwischt es jeden
  const lautDauer = n => rnd(.7, 2.0) * Math.max(.5, Math.pow(.93, n));
  const fallenQuote = n => n < 1 ? 0 : Math.min(.5, .2 + .06 * (n - 1));
  let Z;

  /* ---------- Zeichnen ---------- */
  function stube(t, licht){
    px(0, 19, W, H - 19, '#4a3020');
    for (let y = 31; y < H; y += 14) px(0, y, W, 1, '#3a2416');
    const ty = TY();
    // Kachelofen (Gruß an den Hafnermeister) und Porträt des Gründervaters
    px(2, ty - 64, 32, 4, '#6d4c41'); px(4, ty - 60, 28, 60, '#e8dcc0');
    for (let y = ty - 60; y < ty; y += 10) px(4, y, 28, 1, '#bfae8a');
    for (let x = 4; x < 32; x += 9) px(x, ty - 60, 1, 60, '#bfae8a');
    const py = ty - 72;
    px(142, py, 30, 30, '#8d6e63'); px(144, py + 2, 26, 26, '#cfc3a8');
    px(153, py + 7, 8, 7, HAUT); px(153, py + 5, 8, 2, '#3e2723'); px(155, py + 9, 1, 1, SCHWARZ); px(158, py + 9, 1, 1, SCHWARZ);
    px(150, py + 13, 14, 9, '#5d4037'); px(152, py + 22, 10, 3, '#5d4037'); px(155, py + 14, 4, 1, '#a1887f');
    text('1865', 157, py + 32, 1, '#d7ccc8', 'c');
    // Lampe über Lux: in der Stille geht ihr Licht auf
    const ly = ty - 84;
    px(90, 50, 1, ly - 50, '#2b1a10'); px(84, ly, 13, 5, '#1b5e20'); px(83, ly + 4, 15, 1, '#2e7d32');
    if (licht > 0){
      g.fillStyle = 'rgba(255,236,170,' + (.07 + .1 * licht).toFixed(3) + ')';
      g.beginPath(); g.moveTo(84, ly + 5); g.lineTo(97, ly + 5); g.lineTo(122, ty); g.lineTo(59, ty); g.closePath(); g.fill();
      px(88, ly + 5, 5, 1, licht > .6 ? '#fff59d' : '#c9b458');
    }
    // Wimpel, Stammtisch-Schild, Uhr
    px(8, 36, 2, 20, '#8d6e63'); px(10, 36, 18, 4, SCHWARZ); px(10, 40, 14, 4, WEISS); px(10, 44, 10, 4, GELB);
    px(46, 35, 88, 15, '#3e2723'); px(47, 36, 86, 13, '#6d4c41'); text('Stammtisch', W / 2, 39, 1, GELB, 'c');
    const cx = 162, cy = 43;
    px(cx - 7, cy - 9, 14, 18, '#3e2723'); px(cx - 9, cy - 7, 18, 14, '#3e2723'); px(cx - 6, cy - 7, 12, 14, '#efe6d0'); px(cx - 7, cy - 6, 14, 12, '#efe6d0');
    px(cx, cy - 5, 1, 5, SCHWARZ);
    const a = t * .5, hx = Math.round(Math.cos(a) * 4), hy = Math.round(Math.sin(a) * 4);
    px(cx + Math.round(hx / 2), cy + Math.round(hy / 2), 1, 1, SCHWARZ); px(cx + hx, cy + hy, 1, 1, SCHWARZ);
    // Boden vor dem Tisch
    px(0, ty + 30, W, H - ty - 30, '#5a3d28');
    for (let y = ty + 40; y < H; y += 12) px(0, y, W, 1, '#4a3020');
  }
  function blase(x, yb, s){
    const sc = 1, w = tw(s, sc) + 6, h = 7 * sc + 4, bx = Math.round(clamp(x - w / 2, 1, W - w - 1));
    px(bx, yb - h, w, h, WEISS); px(bx - 1, yb - h + 1, 1, h - 2, WEISS); px(bx + w, yb - h + 1, 1, h - 2, WEISS);
    const tx = clamp(Math.round(x) - 1, bx + 1, bx + w - 4); px(tx, yb, 3, 2, WEISS); px(tx + 1, yb + 2, 1, 1, WEISS);
    text(s, bx + w / 2, yb - h + 2, sc, SCHWARZ, 'c');
  }
  function luxBlase(zeilen){
    const ty = TY(), w = Math.max(...zeilen.map(z => tw(z))) + 12, h = zeilen.length * 9 + 7;
    const bx = Math.round(clamp(90 - w / 2, 2, W - w - 2)), yb = ty - 24;
    px(bx - 1, yb - h - 1, w + 2, h + 2, SCHWARZ); px(bx, yb - h, w, h, WEISS);
    px(88, yb, 5, 2, SCHWARZ); px(89, yb, 3, 2, WEISS); px(89, yb + 2, 2, 2, SCHWARZ); px(90, yb + 2, 1, 1, WEISS);
    zeilen.forEach((z, i) => text(z, W / 2 + (bx + w / 2 - W / 2), yb - h + 4 + i * 9, 1, SCHWARZ, 'c'));
  }
  // st.zust(i) -> { s: Sprechblase oder null, auf: redet, lacht }
  function sitz(p, i, st, ty, BL){
    const t = st.t, x = p.x, y = ty + 8, z = st.zust(i);
    const ha = z.s && z.s.startsWith('HA');
    let arme = '', hupf = 0, kopf = 0, hoch = null;
    if (z.lacht){ arme = i % 3 === 1 ? 'hoch' : ''; hupf = Math.floor(t * 12 + i) % 2; }
    else if (z.auf){
      if (p.art === 'bicka'){ arme = ha ? 'hoch' : 'breit'; hupf = ha ? Math.floor(t * 14) % 2 : 0; }
      else if (p.art === 'bier' && z.s === 'Prost!'){ arme = 'hoch'; hoch = 'bier'; }
      else if (p.art === 'disc' && z.s === 'Discgolf!'){ arme = 'hoch'; hoch = 'disc'; }
      else if (p.art === 'klaus') arme = Math.floor(t * 1.5) % 2 ? 'breit' : '';
    } else if (p.art === 'ruhig' && st.nick) kopf = Math.floor(t * .8) % 3 === 0 ? 1 : 0;
    figur(x, y, Object.assign({ blick: 'vorn', arme, hupf, kopf, mund: z.lacht ? 'froh' : '' }, p.o));
    const ky = y - 25 - hupf + kopf;
    if (p.art === 'bicka') px(x - 4, y - 16 - hupf, 8, 6, '#5d3a1a');
    if (p.art === 'disc') px(x - 4, ky + 1, 8, 1, '#ff9800');
    if (p.art === 'ruhig'){ px(x - 6, ky, 12, 1, '#3e2723'); px(x - 4, ky - 3, 8, 3, '#3e2723'); px(x - 4, ky - 1, 8, 1, '#8d6e63'); }
    if (p.art === 'lux'){ px(x - 1, y - 18, 2, 3, WEISS); px(x, y - 16, 1, 3, '#555'); }
    if (z.lacht) px(x - 2, ky + 5, 4, 2, '#4a1508');
    else if (z.auf && Math.floor(t * 9 + i * 3) % 2 === 0) px(x - 1, ky + 5, 3, 2, '#4a1508');
    if (hoch === 'bier'){ px(x + 4, ky - 4, 5, 7, '#ffc107'); px(x + 4, ky - 6, 5, 2, WEISS); }
    if (hoch === 'disc') px(x + 3, ky - 3, 7, 2, '#ff5722');
    p.hoch = hoch;
    if (z.s) BL.push({ x, s: z.s, ebene: p.art === 'lux' ? 1 : 0 });
  }
  function tisch(ty){
    px(0, ty - 1, W, 6, '#8d6e63'); px(0, ty + 5, W, 24, '#5d4037'); px(0, ty + 28, W, 2, '#3e2723');
    LEUTE.forEach((p, i) => {
      const x = p.x;
      if (p.art === 'lux'){ px(x + 5, ty - 6, 4, 8, '#b3e5fc'); px(x + 5, ty - 6, 4, 1, WEISS); px(x + 6, ty - 3, 2, 4, '#e1f5fe'); }
      else if (!p.hoch){ px(x + 5, ty - 6, 5, 8, '#ffc107'); px(x + 5, ty - 8, 5, 2, WEISS); px(x + 10, ty - 4, 1, 4, '#e0e0e0'); }
      text(p.n, x, ty + (i % 2 ? 18 : 9), 1, p.art === 'lux' ? GELB : '#d7ccc8', 'c');
    });
  }
  function schuedi(t, tanzt, BL, s){
    const fy = SY(), ph = Math.floor(t * 4) % 2;
    if (tanzt) figur(SX, fy, { blick: 'vorn', hemd: '#d32f2f', aermel: '#d32f2f', haar: HAUT, mund: 'froh', arme: ph ? 'hoch' : 'breit', hupf: ph ? 2 : 0, bein: ph ? 1 : 2 });
    else figur(SX, fy, { blick: 'vorn', hemd: '#d32f2f', aermel: '#d32f2f', haar: HAUT });
    text('Schüdi', SX, fy + 3, 1, '#d7ccc8', 'c');
    if (s) BL.push({ x: SX, y: fy - 29, s, boden: true });
  }
  function kay(x, t, geht, BL, s){
    const y = KY();
    figur(x, y, { blick: 'vorn', hemd: WEISS, aermel: WEISS, haar: '#2b2b2b', bein: geht ? 1 + Math.floor(t * 8) % 2 : 0 });
    px(x + 5, y - 20, 13, 2, '#cfcfcf'); px(x + 7, y - 25, 3, 5, '#ffc107'); px(x + 12, y - 25, 3, 5, '#ffc107'); px(x + 7, y - 26, 3, 1, WEISS); px(x + 12, y - 26, 3, 1, WEISS);
    if (x > 9 && x < W - 9) text('Kay', x, y + 2, 1, WEISS, 'c');
    if (s) BL.push({ x, y: y - 29, s, boden: true });
  }
  function balken(v, lampe){
    text('Lärm', 4, 23, 1, WEISS);
    px(31, 21, 94, 9, SCHWARZ);
    const w = Math.round(92 * clamp(v, 0, 1));
    px(32, 22, w, 7, v > .6 ? '#e53935' : v > ZONE ? GELB : '#66bb6a');
    px(32 + Math.round(92 * ZONE), 21, 1, 9, '#777');
    px(129, 21, 47, 9, SCHWARZ); px(130, 22, 45, 7, lampe ? '#66bb6a' : '#1e3320');
    text('Still', 152, 22, 1, lampe ? SCHWARZ : '#3f6b45', 'c');
  }
  // Gemeinsame Szene für Spiel, Intro und Titelbild
  function szene(st){
    stube(st.t, st.licht == null ? .3 : st.licht);
    const ty = TY(), BL = [];
    LEUTE.forEach((p, i) => sitz(p, i, st, ty, BL));
    tisch(ty);
    schuedi(st.t, st.tanzt, BL, st.sagS);
    kay(Math.round(st.kx), st.t, st.kayGeht, BL, st.sagK);
    // Blasen auf Höhen verteilen, damit sich keine überdecken
    const reihen = [[], [], [], []];
    BL.forEach(b => {
      if (b.boden){ blase(b.x, b.y, b.s); return; }
      const w = tw(b.s) + 8, l = clamp(b.x - w / 2, 1, W - w - 1), r = l + w;
      let k = b.ebene || 0;
      while (k < 3 && reihen[k].some(q => l < q[1] + 2 && r > q[0] - 2)) k++;
      reihen[k].push([l, r]); blase(b.x, ty - 21 - k * 12, b.s);
    });
    if (st.lux) luxBlase(st.lux);
    balken(st.pegel, st.lampe);
  }
  // was jemand im Lärm sagt (nur aus der Zeit berechnet)
  function laber(i, t, liste){
    if (!liste || Math.sin(t * 2.3 + i * 1.7) < -.25) return null;
    return liste[Math.floor(t * .7 + i * .37) % liste.length];
  }
  const LAUT = { s: null, auf: true, lacht: false }, STILL = { s: null, auf: false, lacht: false };
  function lautZust(i, t){ const p = LEUTE[i]; if (!p.rede) return STILL; return { s: laber(i, t, p.rede), auf: true, lacht: false }; }

  registriere({
    id: 'admin', name: 'Der stille Admin', titel: ['Stiller', 'Admin'],
    hilfe: ['Am Stammtisch ist es laut.', 'Wird es kurz still: tippen!', 'Lux sagt einen Spruch.', 'Zu früh oder zu spät: Hä?'],
    figur: { blick: 'vorn', hemd: '#212121', aermel: '#212121', haar: '#2b2b2b' },
    deko: (x, y) => {
      px(x + 52, y + 4, 26, 11, WEISS); px(x + 51, y + 5, 1, 9, WEISS); px(x + 78, y + 5, 1, 9, WEISS); px(x + 54, y + 15, 3, 2, WEISS);
      text('...', x + 65, y + 6, 1, SCHWARZ, 'c');
      px(x + 14, y + 34, 5, 9, '#b3e5fc'); px(x + 14, y + 34, 5, 1, WEISS);
    },
    info: { key: 'rbarcade-admin2-best', titel: 'Stille',
      raenge: [[14, 'Der stille Admin', 'Sagt wenig. Sitzt immer.'], [11, 'Meister der Pointe', 'Ein Satz. Der Tisch liegt am Boden.'],
               [8, 'Stammtisch-Legende', 'Redet er, wird es still.'], [5, 'Pointen-Lehrling', 'Gutes Timing. Meistens.'],
               [1, 'Zwischenrufer', 'Einer hat gelacht. Aus Höflichkeit.'], [0, 'Ungehört', 'Keiner hat dich gehört.']],
      wort: n => n === 1 ? 'trockener Spruch' : 'trockene Sprüche',
      teil: n => `Der stille Admin: ${n} ${n === 1 ? 'trockener Spruch' : 'trockene Sprüche'}, der Tisch hat gelacht` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => szene({ t: 0, zust: () => STILL, tanzt: false, kx: 128, kayGeht: false, pegel: .03, lampe: true, licht: 1 }),
    // Intro: Alle reden durcheinander. Plötzlich Stille. Lux: "Totenstille. Mein Fachgebiet." Der Tisch biegt sich vor Lachen.
    // Lux verzieht keine Miene. Ganz zum Schluss lacht auch Dronca.
    introDauer: 2.6,
    intro(u){
      const AB0 = .8, ST = 1.05, SP = 1.2, LA = 2.25, DR = 3.0, OFF = [.2, .05, .16, 0, .1, .24, 0];
      const lach = u >= LA, laut = u < AB0;
      const zust = i => {
        if (lach){
          if (LEUTE[i].art === 'lux') return STILL;
          if (LEUTE[i].art === 'ruhig') return u >= DR ? { s: u < DR + .7 ? 'haha.' : null, auf: true, lacht: true } : STILL;
          return { s: i % 2 === 0 ? (i === 0 ? 'HAHAHA!' : wahlFest(SPR.lach, i)) : null, auf: true, lacht: true };
        }
        if (laut || (u < ST && u - AB0 < OFF[i])) return lautZust(i, u);
        return STILL;
      };
      const pegel = laut ? .85 + .12 * Math.sin(u * 23) : u < ST ? lerp(.95, .03, (u - AB0) / (ST - AB0)) : lach ? .9 + .08 * Math.sin(u * 19) : .03;
      szene({ t: u, zust, tanzt: laut || lach, kx: 40 + Math.min(u, AB0) * 30 + (lach ? (u - LA) * 30 : 0), kayGeht: laut || lach,
        sagS: laut ? laber(7, u, SCHUEDI) : null, sagK: laut ? laber(8, u, KAY) : null,
        lux: u >= SP && !lach ? umbruch('Totenstille. Mein Fachgebiet.', 24) : null, pegel, lampe: u >= ST - .05 && !lach,
        licht: laut || lach ? .3 : u < ST ? lerp(.3, 1, (u - AB0) / (ST - AB0)) : 1 });
      for (let k = .05; k < AB0; k += .09) if (introKreuzt(k)) pieps(140 + (k * 977) % 120, 0, .06, .012, 120 + (k * 613) % 150, 'triangle');
      if (introKreuzt(ST)) pieps(2000, 0, .012, .012);
      if (introKreuzt(SP)){ pieps(165, 0, .1, .03, 0, 'triangle'); pieps(147, .12, .14, .03, 0, 'triangle'); }
      if (introKreuzt(1.6)) pieps(2000, 0, .012, .012);
      if (introKreuzt(LA)) lachTon();
      if (introKreuzt(DR)) [392, 370].forEach((f, j) => pieps(f, j * .14, .08, .02, 0, 'triangle'));
    },
    neu(){
      Z = { punkte: 0, leben: 3, ph: 'laut', pt: S.t, dauer: 1.6, pegel: 1, deck: misch(SPRUECHE.slice()), spruch: null, zeilen: null,
            off: LEUTE.map(() => rnd(0, AB_OK)), sp: 0, falle: '', zwang: false, art: '', hae: [], lach: [], kx: 120, tanz: 0, mt: 0, tick: 0,
            fallen: 0, verpasst: 0, daneben: 0, ruhe: 0 };
    },
    tipp(p){
      if (p && p.x > W - 30 && p.y > H - 28) return;
      const el = S.t - Z.pt;
      if (Z.ph === 'still' || (Z.ph === 'ab' && el > AB_OK)) spruch();
      else if (Z.ph === 'laut' || Z.ph === 'ab'){ if (Z.ruhe <= 0) patzer('laut'); }
      else if (Z.ph === 'fast') patzer('fast');
    },
    update(dt){
      const el = S.t - Z.pt, n = Z.punkte;
      const ziel = { laut: 1, lach: .95, patzer: Z.art === 'fast' ? .4 : 1, fast: .38, aus: .15 }[Z.ph] || 0;
      Z.pegel += (ziel - Z.pegel) * Math.min(1, dt * 10);
      Z.ruhe -= dt;
      const lebhaft = ['laut', 'lach', 'patzer'].includes(Z.ph) && !(Z.ph === 'patzer' && Z.art === 'fast');
      if (lebhaft){ Z.kx += 18 * dt; if (Z.kx > W + 30) Z.kx = -30; Z.tanz += dt; }
      // Gemurmel: setzt in der Stille wirklich aus
      Z.mt -= dt;
      if (Z.mt <= 0){
        if (Z.pegel > .5){ pieps(rnd(130, 260), 0, rnd(.04, .08), .012, rnd(110, 280), 'triangle'); Z.mt = rnd(.05, .11); }
        else if (Z.ph === 'fast' || (Z.ph === 'patzer' && Z.art === 'fast')){ pieps(rnd(150, 200), 0, .05, .01, 0, 'triangle'); Z.mt = rnd(.14, .24); }
        else Z.mt = .05;
      }
      if (Z.ph === 'still' || Z.ph === 'spruch'){ Z.tick -= dt; if (Z.tick <= 0){ pieps(2000, 0, .012, .012); Z.tick = .5; } }
      if (Z.ph === 'laut'){
        if (el >= Z.dauer){
          if (!Z.zwang && Math.random() < fallenQuote(n)){
            Z.ph = 'fast'; Z.pt = S.t; Z.dauer = rnd(.8, 1.3); Z.sp = wahl(REDNER); Z.falle = wahl(SPR.falle); Z.fallen++;
          } else { Z.ph = 'ab'; Z.pt = S.t; Z.off = LEUTE.map(() => rnd(0, AB_OK)); Z.zwang = false; }
        }
      } else if (Z.ph === 'ab'){
        if (el >= AB){ Z.ph = 'still'; Z.pt = S.t; Z.dauer = fenster(n); Z.tick = 0; }
      } else if (Z.ph === 'still'){
        if (el >= Z.dauer){ Z.verpasst++; patzer('spaet'); }
      } else if (Z.ph === 'fast'){
        if (el >= Z.dauer) laut(rnd(.35, .8), n < 6 || Math.random() < .5);
      } else if (Z.ph === 'spruch'){
        if (el >= Z.dauer){
          Z.ph = 'lach'; Z.pt = S.t; Z.punkte++;
          Z.lach = LEUTE.map((p, i) => i === 0 ? 'HAHAHA!' : Math.random() < .45 ? wahl(SPR.lach) : null);
          S.beben = .15; konfetti(90, TY() - 30, 10); lachTon();
        }
      } else if (Z.ph === 'lach'){
        if (el >= .75) laut(lautDauer(n), false);
      } else if (Z.ph === 'patzer'){
        if (el >= 1.3){
          if (Z.leben <= 0){ Z.ph = 'aus'; Z.pt = S.t; S.msg = { kopf: 'Feierabend', zeilen: umbruch(wahl(SPR.ende), 26) }; }
          else { laut(lautDauer(n), false); Z.ruhe = .25; }
        }
      } else if (Z.ph === 'aus'){
        if (el >= 2.4){ S.msg = null; ende(); }
      }
    },
    zeichne(){
      const el = S.t - Z.pt, ph = Z.ph, t = S.t;
      const zust = i => {
        const p = LEUTE[i];
        if (ph === 'lach') return p.art === 'lux' ? STILL : { s: Z.lach[i], auf: true, lacht: true };
        if (ph === 'laut' || (ph === 'ab' && el < Z.off[i])) return lautZust(i, t);
        if (ph === 'fast') return i === Z.sp ? { s: Z.falle, auf: true, lacht: false } : STILL;
        if (ph === 'patzer'){
          if (p.art === 'lux') return Z.art === 'spaet' ? STILL : { s: '...', auf: false, lacht: false };
          if (Z.art === 'fast') return i === Z.sp ? { s: 'Ich red noch!', auf: true, lacht: false } : STILL;
          if (Z.art === 'laut' && (i === 2 || i === 4)) return { s: Z.hae[i === 2 ? 0 : 1], auf: true, lacht: false };
          return lautZust(i, t);
        }
        return STILL;
      };
      const lebhaft = ph === 'laut' || ph === 'lach' || (ph === 'patzer' && Z.art !== 'fast');
      const lampe = ph === 'still' || ph === 'spruch' || (ph === 'ab' && el > AB_OK);
      const zappel = lebhaft ? .88 + .12 * Math.sin(t * 23) : ph === 'fast' ? 1 + .12 * Math.sin(t * 17) : 1;
      szene({ t, zust, nick: true, tanzt: lebhaft, kx: Z.kx, kayGeht: lebhaft,
        sagS: ph === 'laut' || (ph === 'patzer' && Z.art !== 'fast') ? laber(7, t, SCHUEDI) : null,
        sagK: ph === 'laut' || (ph === 'patzer' && Z.art !== 'fast') ? laber(8, t, KAY) : null,
        lux: ph === 'spruch' ? Z.zeilen : null, pegel: Z.pegel * zappel, lampe,
        licht: ph === 'still' || ph === 'spruch' ? 1 : ph === 'ab' ? lerp(.3, 1, Math.min(1, el / AB)) : .3 });
      if (ph === 'patzer' && Z.art === 'spaet'){
        const y = TY() - 70;
        text('Zu spät!', W / 2 + 1, y + 1, 2, SCHWARZ, 'c'); text('Zu spät!', W / 2, y, 2, '#ff5252', 'c');
      }
      kopfzeile('Lacher', pad3(Z.punkte), Z.leben);
      if (Z.punkte < 2 && ['laut', 'ab', 'still', 'fast'].includes(ph)){
        px(8, H - 22, 134, 15, SCHWARZ); text('Stille = Tippen', 75, H - 18, 1, lampe && Math.floor(t * 6) % 2 ? WEISS : GELB, 'c');
      }
      if (S.msg && ph === 'aus' && el < 2.25) kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
  function wahlFest(liste, i){ return liste[i % liste.length]; }
  function lachTon(){ [523, 494, 523, 494, 440, 392].forEach((f, i) => pieps(f, i * .09, .07, .03)); }
  function laut(d, zwang){ Z.ph = 'laut'; Z.pt = S.t; Z.dauer = d; Z.zwang = zwang; }
  function spruch(){
    if (!Z.deck.length) Z.deck = misch(SPRUECHE.slice());
    Z.spruch = Z.deck.pop(); Z.zeilen = umbruch(Z.spruch, 24);
    Z.ph = 'spruch'; Z.pt = S.t; Z.dauer = Math.min(2, 1 + Z.spruch.length * .022); Z.tick = .25;
    pieps(165, 0, .1, .03, 0, 'triangle'); pieps(147, .12, .14, .03, 0, 'triangle');
  }
  function patzer(art){
    Z.leben--; Z.ph = 'patzer'; Z.pt = S.t; Z.art = art; Z.hae = [wahl(SPR.hae), wahl(SPR.hae)];
    if (art !== 'spaet') Z.daneben++;
    S.beben = .25; snd.fehler();
    if (navigator.vibrate) try { navigator.vibrate(70); } catch(e){}
  }
})();
