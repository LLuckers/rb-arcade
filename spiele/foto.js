/* RB ARCADE – Mannschaftsfoto (Gruppenspiel): Alle 13 sollen stillstehen. Siehe ENTWICKLER.md */
(() => {
  const SPR = {
    titel: ['Einer schaut immer weg.', 'Fürs Vereinsheim reicht es.', 'Alle drauf. Fast alle scharf.', 'Das hängt bald im Wirtshaus.',
      'Bicka lacht noch über seinen Witz.', 'Schmölli hat die Augen zu. Zählt trotzdem.', 'Kommt in die Vereinschronik.',
      'Instagram-tauglich. #kommtzeitkommtbart', 'Wie 1865. Nur in Farbe.', 'Gery hat ein Selfie davon gemacht.', 'Tobi in der Mitte, wie immer.',
      'Lux ist drauf. Man sieht ihn nur nicht.', 'Scharf genug für die Zeitung.', 'Das schönste 0:0 der Saison.',
      'Dronca ist rechtzeitig da. Ein Wunder.', 'Kein Kevin auf dem Bild. Glaub ich.'],
    ende: ['Der Fotograf packt ein. Es reicht.', 'Der Fotograf geht. Das Bild bleibt verwackelt.',
      'Kein Foto mehr. Ab in die dritte Halbzeit.', 'Der Fotograf hat keine Geduld mehr. Wir auch nicht.'],
    brav: ['Der steht eh!', 'Der passt!', 'Brav lassen!', 'Der war es nicht!'],
  };
  // Hintere Reihe stehend, vordere Reihe hockend. Rufname, Reihe, Platz, Haarfarbe.
  const LEUTE = [
    ['Kay', 'h', 18, '#2b2b2b'], ['Bicka', 'h', 42, '#3b2a1a'], ['Klaus', 'h', 66, '#4e342e'], ['Tobi', 'h', 90, '#2b2b2b'],
    ['Lux', 'h', 114, '#2b2b2b'], ['Gery', 'h', 138, '#5a3a1e'], ['Dronca', 'h', 162, '#1a1a1a'],
    ['Wegi', 'v', 30, '#6b4a2b'], ['Schüdi', 'v', 54, HAUT], ['Schmölli', 'v', 78, '#8d5524'], ['Koch', 'v', 102, '#3e2723'],
    ['Dangl', 'v', 126, '#8d5524'], ['Bensch', 'v', 150, '#3b2a1a'],
  ];
  const BANDE = () => Math.round(H * .42), BY = () => BANDE() + 48, FY = () => BY() + 15;
  const FA0 = () => FY() + 12, FA1 = () => H - 40;          // freie Wiese vor der Mannschaft
  const HALT = .45;                                          // so lange müssen alle stehen, dann Klick
  const neueLeute = () => LEUTE.map(([n, r, hx, haar]) => ({ n, r, hx, haar, st: 'steht', x: hx, y: 0, k: 9, v: 0, wp: null, von: null, rd: .3 }));
  const heimY = p => p.r === 'h' ? BY() : FY();
  const wiese = () => ({ x: Math.round(rnd(14, 166)), y: Math.round(rnd(FA0(), FA1())) });
  let Z;

  /* ---- Schwierigkeit ---- */
  const schub = k => Math.min(7, 2 + Math.floor(k * .6));                 // so viele reißen nach einem Foto gleich aus
  const maxWeg = k => Math.min(8, schub(k) + 1);
  const ruhe = k => Math.max(.8, 2.6 * Math.pow(.9, k));                   // so lange bleibt einer nach dem Zurückschicken brav
  const abstand = k => Math.max(.45, 1.9 * Math.pow(.9, k)) * rnd(.75, 1.25);
  const schwund = k => .07 + .004 * k;                                     // Geduld pro Sekunde, solange nicht alle stehen

  /* ---- Wege der Ausreißer (nur aus p.k, p.v, p.wp berechnet) ---- */
  function bahn(p){
    const k = p.k, hy = heimY(p), fy = FY();
    switch (p.n){
      case 'Kay': { const f = Math.min(1, k / 1.4); return { x: lerp(p.hx, p.wp.x, f), y: lerp(hy, p.wp.y, f) }; }
      case 'Dangl': { const f = clamp((k - .5) / 1.8, 0, 1); return { x: lerp(p.hx, p.wp.x, f), y: lerp(hy, fy + 12, f) }; }
      case 'Koch':
        if (p.v === 0) return { x: p.hx, y: lerp(hy, fy + 14, Math.min(1, k / .3)) };
        return zickzack(p, Math.max(0, k - .35), 1.1, 1);
      case 'Wegi': return { x: p.hx, y: lerp(hy, fy + 8, Math.min(1, k / .3)) };
      case 'Schüdi':
        if (p.v === 0){ const f = Math.min(1, k / 1); return { x: lerp(p.hx, p.wp[0].x, f), y: lerp(hy, p.wp[0].y, f) }; }
        return { x: p.hx, y: hy };
      case 'Bensch':
        if (p.v === 0) return zickzack(p, k, 1.3, 1);
        { const f = Math.min(1, k / 1.8); return { x: lerp(p.hx, p.wp[0].x, f), y: lerp(hy, fy + 12, f) }; }
      case 'Dronca': { const x = W + 12 - 6 * k; return { x: Math.max(p.hx, x), y: hy, fertig: x <= p.hx }; }
      case 'Lux': return { x: lerp(p.hx, p.wp.x, Math.min(1, k / .5)), y: hy };
      case 'Tobi': return { x: p.v === 1 ? p.hx + Math.min(6, k * 12) : p.hx, y: hy };
      case 'Klaus': return { x: p.hx + Math.round(3 * Math.sin(k * 7)), y: hy };
      default: return { x: p.hx, y: hy };
    }
  }
  function zickzack(p, s, dauer, faktor){       // läuft im Kreis über die Wegpunkte p.wp
    const q = s / dauer, i = Math.floor(q), f = Math.min(1, (q - i) * faktor * 1.4), n = p.wp.length;
    const von = i === 0 ? { x: p.hx, y: heimY(p) } : p.wp[(i - 1) % n], nach = p.wp[i % n];
    return { x: lerp(von.x, nach.x, f), y: lerp(von.y, nach.y, f) };
  }
  function reissAus(p){
    p.st = 'weg'; p.k = 0; p.v = Math.random() < .5 ? 0 : 1;
    const rand = p.hx < 90 ? 10 : 170;
    if (p.n === 'Kay') p.wp = { x: Math.round(rnd(16, 70)), y: Math.round(rnd(FA0(), FA1())) };
    else if (p.n === 'Dangl') p.wp = { x: rand };
    else if (p.n === 'Lux'){ const nb = Math.random() < .5 ? 90 : 138; p.wp = { x: nb + (nb < p.hx ? 4 : -4) }; }
    else if (p.n === 'Bensch') p.wp = p.v === 0 ? [wiese(), wiese(), wiese()] : [{ x: 172 }];
    else if (p.n === 'Koch' || p.n === 'Schüdi') p.wp = [wiese(), wiese(), wiese(), wiese()];
    if (p.n !== 'Lux') pieps(rnd(300, 420), 0, .05, .025, 0, 'triangle');
  }
  function zurueck(p){
    p.von = { x: p.x, y: p.y }; p.st = 'zurueck'; p.k = 0;
    p.rd = clamp(Math.hypot(p.x - p.hx, p.y - heimY(p)) / 140, .2, .5);
    Z.treffer++; pieps(520, 0, .04, .04); pieps(780, .04, .06, .035);
  }

  /* ---- Zeichnen ---- */
  function linie(x1, y1, x2, y2, c){ g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x1) + .5, Math.round(y1) + .5); g.lineTo(Math.round(x2) + .5, Math.round(y2) + .5); g.stroke(); }
  function fig(x, y, o, spiegel){
    if (!spiegel) return figur(x, y, o);
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(-1, 1); figur(0, 0, o); g.restore();
  }
  function hock(x, y, o){       // vordere Reihe: Figur tiefer, Beine weggeschnitten, Knie davor
    x = Math.round(x); y = Math.round(y);
    g.save(); g.beginPath(); g.rect(x - 12, y - 40, 24, 37); g.clip(); figur(x, y + 6, o); g.restore();
    px(x - 6, y - 3, 12, 2, SCHWARZ); px(x - 6, y - 1, 3, 1, HAUT); px(x + 3, y - 1, 3, 1, HAUT);
    px(x - 7, y, 4, 1, SCHWARZ); px(x + 3, y, 4, 1, SCHWARZ); px(x - 7, y + 1, 14, 1, 'rgba(0,0,0,.25)');
  }
  function zeichen(p, x, fy, o){          // Erkennungszeichen; fy = Füße der gezeichneten Figur
    x = Math.round(x); fy = Math.round(fy);
    const ky = fy - 25 + (o.kopf || 0) - (o.hupf || 0), vorn = o.blick === 'vorn', yb = fy - (o.hupf || 0);
    if (p.n === 'Gery'){ px(x - 4, ky - 3, 8, 4, '#d4a017'); px(x - 3, ky - 4, 6, 1, '#d4a017'); }
    if (p.n === 'Klaus' && vorn && !o.ohneBrille){ px(x - 3, ky + 2, 7, 1, '#222'); px(x - 3, ky + 3, 1, 1, '#222'); px(x, ky + 3, 1, 1, '#222'); px(x + 3, ky + 3, 1, 1, '#222'); }
    if (p.n === 'Dronca'){ px(x - 6, ky, 12, 1, '#3a3a44'); px(x - 4, ky - 3, 8, 3, '#3a3a44'); px(x - 4, ky - 1, 8, 1, '#111'); }
    if (p.n === 'Dangl'){ px(x - 5, ky, 10, 1, '#6b8e23'); px(x - 4, ky - 2, 8, 2, '#6b8e23'); }
    if (p.n === 'Koch') px(x - 4, ky + 1, 8, 1, '#ff9800');
    if (p.n === 'Kay' && vorn) px(x + 5, yb - 14, 2, 3, '#eeeeee');
    if (p.n === 'Bensch' && o.blick !== 'seite') px(x - 7, yb - 16, 2, 1, '#f57c00');
  }
  function blase(s, x, yu){
    const w = tw(s) + 4, bx = clamp(Math.round(x - w / 2), 1, W - 1 - w);
    px(bx, yu - 11, w, 11, SCHWARZ); px(bx + 1, yu - 10, w - 2, 9, WEISS); text(s, bx + 2, yu - 9, 1, SCHWARZ);
  }
  function schild(s, x, yo){
    const w = tw(s) + 2, bx = clamp(Math.round(x - w / 2), 1, W - 1 - w);
    px(bx, yo, w, 9, 'rgba(0,0,0,.72)'); text(s, bx + 1, yo + 1, 1, GELB);
  }
  function platz(){
    const by = BANDE();
    for (let y = 19, i = 0; y < by; y += 8, i++) px(0, y, W, 8, ['#8fd0ee', '#99d4ef', '#a5daf1', '#b3e0f2'][Math.min(3, Math.floor(i * 4 / Math.max(1, (by - 19) / 8)))]);
    px(24, 40, 14, 4, WEISS); px(28, 37, 8, 3, WEISS); px(110, 30, 18, 4, WEISS); px(114, 27, 9, 3, WEISS);
    // Bäume hinter der Bande
    px(0, by - 12, W, 12, '#2e7d32');
    for (let i = 0; i < 12; i++) px(i * 16 - 2, by - 16 - (i % 3) * 3, 14, 6 + (i % 3) * 3, i % 2 ? '#2e7d32' : '#388e3c');
    // Anzeigetafel 0:0
    const sy = by - 58;
    px(15, sy + 30, 3, by - sy - 30, '#616161'); px(54, sy + 30, 3, by - sy - 30, '#616161');
    px(6, sy, 60, 31, '#424242'); px(8, sy + 2, 56, 27, '#151515');
    text('HEIM', 11, sy + 4, 1, '#9e9e9e'); text('GAST', 61, sy + 4, 1, '#9e9e9e', 'r');
    text('0:0', 36, sy + 13, 2, GELB, 'c');
    // Fahne mit Wappen (schwarz, weiß, gelb)
    const fy = sy - 6;
    px(150, fy, 2, by - fy, '#bdbdbd'); px(149, fy - 2, 4, 2, GELB);
    for (let s = 0; s < 13; s++){
      const dy = Math.round(Math.sin(S.t * 4 - s * .7) * 1.2), x = 152 + s * 2;
      px(x, fy + 1 + dy, 2, 18, SCHWARZ);
      if (s >= 3 && s <= 9){ const sw = s === 3 || s === 9; px(x, fy + 4 + dy + (sw ? 1 : 0), 2, sw ? 8 : 11 + (s >= 5 && s <= 7 ? 2 : 0), WEISS); }
      if (s === 4 || s === 6 || s === 8) px(x, fy + 6 + dy, 2, 2, GELB);
      if (s === 5 || s === 7) px(x, fy + 10 + dy, 2, 2, GELB);
    }
    // Bande
    const tafel = (x, w, bg, fg, a, b) => { px(x, by, w, 18, bg); px(x, by + 17, w, 1, 'rgba(0,0,0,.3)'); text(a, x + w / 2, by + 2, 1, fg, 'c'); text(b, x + w / 2, by + 10, 1, fg, 'c'); };
    tafel(0, 64, WEISS, '#c62828', 'HERZLICH', 'WILLKOMMEN');
    tafel(64, 58, '#1b1b1b', '#d4af37', 'FRISEUR', 'LE FIGARO');
    tafel(122, 58, '#1565c0', WEISS, '...IMMER', 'AM BALL');
    px(63, by, 1, 18, '#777'); px(121, by, 1, 18, '#777');
    // Rasen
    for (let y = by + 18, i = 0; y < H; y += 10, i++) px(0, y, W, 10, i % 2 ? '#43a047' : '#4caf50');
    const ly = Math.round((FY() + H) / 2) + 6;
    px(0, ly, W, 2, '#e8f5e9'); px(60, ly + 2, 2, H - ly, '#e8f5e9');     // Seitenlinie und Strafraumecke
  }
  function kamera(ladung, bereit){
    const y = H - 30;
    px(89, y + 14, 2, 16, '#333'); px(84, y + 22, 2, 8, '#333'); px(94, y + 22, 2, 8, '#333'); px(85, y + 20, 10, 2, '#333');
    px(78, y + 2, 24, 13, '#263238'); px(78, y + 2, 24, 1, '#455a64');
    px(81, y + 5, 14, 8, bereit ? '#2e7d32' : '#37474f');
    if (ladung > 0) px(82, y + 11, Math.round(12 * ladung), 1, GELB);
    px(97, y + 5, 3, 3, ladung >= 1 ? '#ff5252' : '#b71c1c');
    px(81, y - 2, 8, 4, '#eeeeee'); px(82, y - 1, 6, 2, ladung > 0 ? '#fff59d' : '#bdbdbd');
  }
  // Eine Person zeichnen. froh: alle lächeln (Foto). dreh: Kopf zu Bicka drehen (-1 links, 1 rechts, 0 nein)
  function person(p, froh, dreh){
    const o = { blick: 'vorn', haar: p.haar, mund: froh ? 'froh' : '' };
    if (p.st === 'steht'){
      const x = p.hx, y = heimY(p);
      if (dreh){ o.blick = 'seite'; if (p.r === 'v') hock(x, y, o); else fig(x, y, o, dreh < 0); zeichen(p, x, p.r === 'v' ? y + 6 : y, o); return; }
      if (p.r === 'v'){ hock(x, y, o); zeichen(p, x, y + 6, o); if (p.n === 'Wegi') ball(x + 9, y - 3, true); }
      else {
        figur(x, y, o); zeichen(p, x, y, o);
        if (p.n === 'Tobi'){ px(x - 4, y - 2, 3, 2, GELB); px(x + 1, y - 2, 3, 2, GELB); }
      }
      return;
    }
    if (p.st === 'zurueck'){
      o.bein = 1 + Math.floor(p.k * 12) % 2; o.mund = 'froh';
      figur(p.x, p.y, o); zeichen(p, p.x, p.y, o); return;
    }
    // ausgerissen
    const k = p.k, x = p.x, y = p.y, tick = Math.floor(k * 6) % 2;
    switch (p.n){
      case 'Schmölli': {
        const a = -Math.min(1.4, k * .6);
        g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); hock(0, 0, o); g.restore();
        if (k > .8) for (let i = 0; i < 3; i++){ const ph = (k * .8 + i / 3) % 1; text('Z', x - 14 - ph * 6, y - 14 - ph * 14, 1, WEISS); }
        break;
      }
      case 'Kay': {
        const geht = k < 1.4; o.bein = geht ? 1 + Math.floor(k * 8) % 2 : 0; o.mund = 'froh';
        figur(x, y, o); zeichen(p, x, y, o);
        px(x + 5, y - 20, 13, 2, '#cfcfcf'); px(x + 7, y - 25, 3, 5, '#ffc107'); px(x + 12, y - 25, 3, 5, '#ffc107'); px(x + 7, y - 26, 3, 1, WEISS); px(x + 12, y - 26, 3, 1, WEISS);
        if (!geht) BL.push(['Noch wer?', x, y - 40]);
        break;
      }
      case 'Dangl': {
        const dir = p.wp.x < p.hx ? -1 : 1, geht = k >= .5 && k < 2.3;
        o.blick = 'seite'; o.bein = geht ? 1 + Math.floor(k * 8) % 2 : 0;
        fig(x, y, o, dir < 0); zeichen(p, x, y, o);
        const hx = x + dir * 2, tx = x + dir * 13, ty = y - 30;
        linie(hx, y - 13, tx, ty, '#6d4c41');
        if (k < .5) linie(tx, ty, tx + dir * 14 * (k / .5), ty + 6 + 26 * (k / .5), '#e0e0e0');
        else linie(tx, ty, tx + dir * 14, y + 2, '#e0e0e0');
        if (!geht && k > 2.3 && Math.floor(k * 1.5) % 3 === 0) BL.push(['Biss!', x, y - 40]);
        break;
      }
      case 'Bicka':
        o.arme = tick ? 'hoch' : ''; o.mund = 'froh'; o.hupf = tick ? 1 : 0;
        figur(x, y, o); zeichen(p, x, y, o);
        if (Math.floor(k * 3) % 2 === 0) BL.push(['HAHA!', x, y - 40]);
        break;
      case 'Koch':
        if (p.v === 0){
          const l = Math.floor(k / .35) % 2 ? 3 : 1, n = 1 + Math.floor(k / .7);
          px(x - 12, y - 1, 27, 2, 'rgba(0,0,0,.25)');
          px(x - 12, y - 5 - l, 6, 6, HAUT); px(x - 12, y - 5 - l, 6, 2, p.haar); px(x - 12, y - 3 - l, 6, 1, '#ff9800'); px(x - 11, y - 2 - l, 1, 1, SCHWARZ);
          px(x - 6, y - 4 - l, 10, 4, WEISS); px(x - 6, y - 4 - l, 3, 3, '#d32f2f');
          px(x - 6, y - l, 2, l, HAUT); px(x + 4, y - 4 - Math.round(l * .6), 3, 3, SCHWARZ);
          px(x + 7, y - 3 - Math.round(l * .3), 6, 2, HAUT); px(x + 13, y - 3, 2, 3, SCHWARZ);
          text(String(n), x, y - 18, 1, WEISS, 'c');
        } else {
          const q = Math.max(0, k - .35) / 1.1, i = Math.floor(q), nach = p.wp[i % p.wp.length];
          o.blick = 'seite'; o.bein = 1 + Math.floor(k * 12) % 2;
          fig(x, y, o, nach.x < x); zeichen(p, x, y, o);
          // die Scheibe fliegt voraus
          const s2 = k / 1.1, j = Math.floor(s2), f2 = Math.min(1, (s2 - j) * 1.6), n = p.wp.length;
          const a = j === 0 ? { x: p.hx, y: FY() - 14 } : p.wp[(j - 1) % n], b = p.wp[j % n];
          const dx = lerp(a.x, b.x, f2), dy = lerp(a.y - 14, b.y - 4, f2) - Math.sin(f2 * Math.PI) * 10;
          px(dx - 2, dy, 5, 2, '#ff9800'); px(dx - 1, dy - 1, 3, 1, '#ffb74d');
        }
        break;
      case 'Klaus':
        o.arme = tick ? 'hoch' : 'breit'; o.mund = 'froh'; o.hupf = Math.floor(k * 4) % 2 ? 2 : 0; o.ohneBrille = true;
        figur(x, y, o); zeichen(p, x, y, o);
        px(x + (tick ? 6 : 11), y - (tick ? 27 : 19) - o.hupf, 4, 1, '#222');
        { const nx = x - 10 + (Math.floor(k * 2) % 2) * 20, ny = y - 32 - (Math.floor(k * 4) % 3); px(nx, ny, 1, 5, SCHWARZ); px(nx - 2, ny + 4, 3, 2, SCHWARZ); px(nx, ny, 3, 1, SCHWARZ); }
        break;
      case 'Wegi': {
        const kick = 1.2;
        o.ferse = k < kick && tick; o.mund = k < kick ? 'froh' : 'traurig'; o.arme = k > kick + .1 ? 'breit' : '';
        figur(x, y, o);
        if (k < kick) ball(x + 10, y - 13 - Math.abs(Math.sin(k * 9)) * 6, true);
        else if (k < kick + .8){ const q = k - kick; ball(x + 10 + q * (x < 90 ? -150 : 150), y - 14 - q * 260, true); }
        break;
      }
      case 'Schüdi':
        if (p.v === 0){
          o.arme = tick ? 'hoch' : 'breit'; o.mund = 'froh'; o.hupf = Math.floor(k * 5) % 2 ? 2 : 0;
          fig(x, y, o, Math.floor(k * 2) % 2 === 1);
        } else {
          o.kopf = 1; o.mund = 'traurig'; o.hupf = Math.floor(k * 4) % 2 ? 2 : 0; o.bein = 1;
          figur(x, y, o); px(x - 6, y - 8 - o.hupf, 3, 2, HAUT);
          if (Math.floor(k * 2) % 2 === 0) BL.push(['Au!', x, y - 40]);
        }
        break;
      case 'Gery':
        o.blick = 'hinten';
        figur(x, y, o); zeichen(p, x, y, o);
        px(x + 5, y - 24, 2, 6, '#d32f2f'); px(x + 5, y - 26, 2, 2, HAUT);
        px(x + 4, y - 32, 4, 6, '#222'); px(x + 5, y - 31, 2, 4, Math.floor(k * 1.5) % 2 ? WEISS : '#64b5f6');
        break;
      case 'Bensch':
        o.bein = 1 + Math.floor(k * 8) % 2; o.blick = 'vorn';
        if (p.v === 1 && k >= 1.8) o.bein = 0;
        figur(x, y, o); zeichen(p, x, y, o);
        if (p.v === 0){ px(x + 7, y - 17, 1, 15, '#8d6e63'); px(x + 4, y - 3, 7, 2, '#c8a96e'); }
        else { px(x - 5, y - 19, 10, 2, '#4fc3f7'); px(x - 6, y - 19, 2, 6, '#4fc3f7'); if (k > .4) BL.push(['Duschen!', x, y - 40]); }
        break;
      case 'Dronca':
        o.blick = 'seite'; o.bein = 1 + Math.floor(k * 2.5) % 2;
        fig(x, y, o, true); px(x - 5, y - 25, 10, 1, '#3a3a44'); px(x - 3, y - 28, 6, 3, '#3a3a44');
        break;
      case 'Tobi':
        if (p.v === 0){
          o.kopf = 1; o.arme = 'breit'; figur(x, y, o); zeichen(p, x, y, o);
        } else {
          figur(x, y, o); zeichen(p, x, y, o);
          fig(p.hx + 16, y, { blick: 'seite', hemd: '#1565c0', aermel: '#1565c0', haar: '#9e9e9e' }, true);
          BL.push(['Komm zu uns!', p.hx + 14, y - 40]);
        }
        break;
      default:          // Lux: steht einfach hinter dem Nebenmann
        figur(x, y, o); zeichen(p, x, y, o);
    }
  }
  function kevinMalen(kv){
    const geht = kv.st !== 'da';
    figur(kv.x, kv.y, { blick: 'vorn', hemd: '#8a8a8a', aermel: '#8a8a8a', haar: '#5a5a5a', mund: 'froh', bein: geht ? 1 + Math.floor(kv.k * 10) % 2 : 0 });
    if (!geht) BL.push(['Wer ist das?', kv.x, kv.y - 30]);
  }
  function versteckt(p){ return p.n === 'Lux' && p.st === 'weg'; }
  const BL = [];          // Sprechblasen dieses Bildes, werden zuletzt gezeichnet
  function leute(L, froh){
    BL.length = 0;
    const bicka = L.find(p => p.n === 'Bicka'), lacht = bicka && bicka.st === 'weg';
    const pos = p => p.st === 'steht' ? heimY(p) : p.y;
    const ordnung = L.slice().sort((a, b) => (pos(a) - (versteckt(a) ? .5 : 0)) - (pos(b) - (versteckt(b) ? .5 : 0)));
    for (const p of ordnung){
      const dreh = lacht && p.st === 'steht' ? (p.n === 'Kay' ? 1 : p.n === 'Klaus' ? -1 : 0) : 0;
      person(p, froh, dreh);
    }
    const tobi = L.find(p => p.n === 'Tobi');
    if (tobi && tobi.st === 'weg' && tobi.v === 0){       // der Fan mit dem Autogrammheft
      const fx = Math.round(tobi.x + 4), fy = FY() + 14;
      figur(fx, fy, { blick: 'hinten', hemd: '#7b1fa2', aermel: '#7b1fa2', haar: '#c9a227' });
      px(fx - 6, fy - 24, 5, 6, WEISS); px(fx - 5, fy - 22, 3, 1, '#555');
      BL.push(['Autogramm?', fx, fy - 30]);
    }
  }
  function blasen(){ for (const [s, x, y] of BL) blase(s, x, y); }
  function namen(L){
    for (const p of L) if (p.st === 'weg'){
      if (p.n === 'Schmölli') schild(p.n, p.x - 8, p.y + 3);
      else {                                 // Nachbarn abwechselnd höher, damit sich die Schilder nicht decken
        const hoch = p.r === 'h' && Math.round(p.hx / 24) % 2 === 1 && Math.abs(p.y - BY()) < 4 ? 9 : 0;
        schild(p.n, p.x, Math.max(20, Math.round(p.y) - (p.n === 'Koch' && p.v === 0 ? 30 : 39) - hoch));
      }
    }
  }
  function geduld(v){
    text('Geduld', 4, 22, 1, SCHWARZ);
    px(43, 22, 133, 7, SCHWARZ);
    const c = v > .5 ? '#66bb6a' : v > .25 ? GELB : (Math.floor(S.t * 6) % 2 ? '#e53935' : '#ff8a80');
    px(44, 23, Math.round(131 * clamp(v, 0, 1)), 5, c);
  }

  registriere({
    id: 'foto', name: 'Mannschafts- foto', titel: ['Gruppen-', 'foto'],
    hilfe: ['Alle 13 müssen stillstehen.', 'Tippe die Ausreißer an,', 'dann gehen sie zurück.', 'Stehen alle: Klick!'],
    figur: { blick: 'vorn', mund: 'froh' },
    deko: (x, y) => { px(x + 56, y + 16, 18, 11, '#263238'); px(x + 61, y + 18, 8, 7, '#90a4ae'); px(x + 63, y + 20, 4, 3, '#1a237e'); px(x + 57, y + 13, 5, 3, '#eeeeee');
      px(x + 8, y + 12, 2, 16, '#bdbdbd'); px(x + 10, y + 12, 12, 9, SCHWARZ); px(x + 13, y + 14, 6, 5, WEISS); px(x + 15, y + 15, 2, 2, GELB); },
    info: { key: 'rbarcade-foto-best', titel: 'Verwackelt',
      raenge: [[14, 'Starfotograf', 'Das Foto hängt bald im Museum. Fast.'], [10, 'Passbild-Profi', 'Alle scharf, keiner blinzelt.'],
               [6, 'Vereinsfotograf', 'Die Vereinschronik ist gerettet.'], [3, 'Schnappschuss', 'Für die WhatsApp-Gruppe reicht es.'],
               [1, 'Handyfoto', 'Ein Foto. Einer schaut weg.'], [0, 'Verwackelt', 'Kein einziges brauchbares Bild.']],
      wort: n => n === 1 ? 'gelungenes Foto' : 'gelungene Fotos',
      teil: n => `Mannschaftsfoto: ${n} ${n === 1 ? 'gelungenes Foto' : 'gelungene Fotos'}, alle 13 drauf` },
    punkte: () => Z.fotos, dbg: () => Z,
    hintergrund: () => { platz(); leute(neueLeute(), true); kamera(0, true); },
    // Intro: Alle stehen brav, der Blitz lädt. Im letzten Moment kickt Wegi den Ball weg und läuft hinterher.
    // Klick. Auf dem Foto fehlt einer.
    introDauer: 2.6,
    intro(u){
      const KICK = 1.25, LAUF = 1.45, KLICK = 1.95, BILD = 2.15;
      platz();
      const L = neueLeute(), w = L.find(p => p.n === 'Wegi');
      const nachKlick = u >= KLICK;
      if (u >= KICK) w.st = 'fort';
      leute(L.filter(p => p.st === 'steht'), u > .5);
      const fy = FY();
      if (u >= KICK && u < KLICK){
        // Wegi: Fersenkick, dann hinterher nach links aus dem Bild
        const x = u < LAUF ? w.hx : lerp(w.hx, -16, (u - LAUF) / (KLICK - .05 - LAUF));
        fig(x, fy, { blick: u < LAUF ? 'vorn' : 'seite', haar: w.haar, bein: u < LAUF ? 0 : 1 + Math.floor(u * 12) % 2, ferse: u < LAUF }, u >= LAUF);
        const q = u - KICK; ball(w.hx + 6 - q * 190, fy - 6 - Math.sin(Math.min(1, q * 2) * Math.PI) * 30, true);
        if (u < KLICK) schild('Wegi', clamp(x, 14, 166), fy - 38);
      }
      kamera(clamp((u - .3) / 1.6, 0, 1), u < KICK);
      if (u > .15 && u < 1.2) blase('Bitte lächeln!', 90, H - 34);
      if (u >= KLICK && u < KLICK + .3){ g.fillStyle = `rgba(255,255,255,${(1 - (u - KLICK) / .3).toFixed(2)})`; g.fillRect(0, 0, W, H); }
      if (u >= BILD){
        // das fertige Foto: weißer Rahmen um die Mannschaft, draußen abgedunkelt
        const y0 = BY() - 36, y1 = fy + 6, x0 = 6, x1 = W - 6;
        g.fillStyle = 'rgba(0,0,0,.45)';
        g.fillRect(0, 19, W, y0 - 6 - 19); g.fillRect(0, y1 + 18, W, H - y1 - 18); g.fillRect(0, y0 - 6, x0 - 4, y1 - y0 + 24); g.fillRect(x1 + 4, y0 - 6, W - x1 - 4, y1 - y0 + 24);
        px(x0 - 4, y0 - 6, x1 - x0 + 8, 6, WEISS); px(x0 - 4, y1, x1 - x0 + 8, 18, WEISS); px(x0 - 4, y0, 4, y1 - y0, WEISS); px(x1, y0, 4, y1 - y0, WEISS);
        text('Einer fehlt. Wie immer.', W / 2, y1 + 6, 1, SCHWARZ, 'c');
        if (Math.floor(u * 4) % 2) { px(w.hx - 1, fy - 30, 2, 8, '#e53935'); px(w.hx - 1, fy - 20, 2, 2, '#e53935'); }
      }
      if (introKreuzt(KICK)) snd.kick();
      if (introKreuzt(LAUF)) pieps(300, 0, .12, .04, 600);
      for (const t of [.4, .8, 1.2, 1.6]) if (introKreuzt(t)) pieps(880 + t * 300, 0, .04, .02, 0, 'triangle');
      if (introKreuzt(KLICK)){ pieps(2400, 0, .02, .05); pieps(500, .03, .08, .05, 200); }
      if (introKreuzt(BILD)) pieps(220, 0, .2, .04, 160, 'triangle');
    },
    neu(){
      Z = { fotos: 0, treffer: 0, ged: 1, ph: 'spiel', rt: 0, halt: 0, naechst: .3, schub: schub(0), kevin: null, hinweis: null, L: neueLeute() };
      for (const p of Z.L){ p.y = heimY(p); p.k = rnd(3, 6); }
    },
    tipp(p){
      if (Z.ph !== 'spiel'){ if (Z.ph === 'klick' && Z.rt < 1.0) Z.rt = Math.min(Z.rt, .05); return; }
      const kv = Z.kevin && Z.kevin.st !== 'geht' ? Z.kevin : null;
      const kandidaten = Z.L.filter(q => q.st === 'weg').map(q => ({ q, x: q.x, y: q.y - (q.n === 'Schmölli' ? 6 : q.n === 'Koch' && q.v === 0 ? 4 : 12) }));
      if (kv) kandidaten.push({ q: kv, x: kv.x, y: kv.y - 12, kevin: true });
      if (!p){
        const alt = kandidaten.sort((a, b) => (b.q.k || 0) - (a.q.k || 0))[0];
        if (alt){ if (alt.kevin){ kv.st = 'geht'; kv.k = 0; pieps(660, 0, .05, .04); } else zurueck(alt.q); }
        return;
      }
      if (p.x > W - 30 && p.y > H - 28) return;
      let best = null, bd = 1e9;
      for (const c of kandidaten){ const d = Math.hypot(p.x - c.x, (p.y - c.y) * .8); if (d < bd){ bd = d; best = c; } }
      if (best && bd <= 26){
        if (best.kevin){ kv.st = 'geht'; kv.k = 0; Z.treffer++; pieps(660, 0, .05, .04); pieps(440, .05, .08, .04); }
        else zurueck(best.q);
        return;
      }
      // brav Stehende antippen kostet Geduld
      const brav = Z.L.find(q => q.st === 'steht' && Math.abs(p.x - q.hx) < 10 && p.y > heimY(q) - (q.r === 'v' ? 22 : 28) && p.y < heimY(q) + 2);
      if (brav){
        Z.ged -= .05; S.beben = .1; pieps(180, 0, .1, .04, 120);
        Z.hinweis = { s: wahl(SPR.brav), x: p.x, y: p.y, t: S.t };
      } else pieps(140, 0, .03, .02);
    },
    update(dt){
      if (Z.ph === 'klick' || Z.ph === 'aus'){
        Z.rt -= dt;
        if (Z.rt <= 0){
          S.msg = null;
          if (Z.ph === 'aus'){ ende(); return; }
          Z.ph = 'spiel'; Z.halt = 0; Z.schub = schub(Z.fotos); Z.naechst = .3;
          for (const p of Z.L) if (p.st === 'steht') p.k = 9;     // nach dem Foto darf jeder wieder abhauen
        }
        return;
      }
      const k = Z.fotos;
      for (const p of Z.L){
        p.k += dt;
        if (p.st === 'steht'){ p.x = p.hx; p.y = heimY(p); }
        else if (p.st === 'weg'){ const q = bahn(p); p.x = q.x; p.y = q.y; if (q.fertig){ p.st = 'steht'; p.k = 0; } }
        else {
          const f = Math.min(1, p.k / p.rd);
          p.x = lerp(p.von.x, p.hx, f); p.y = lerp(p.von.y, heimY(p), f);
          if (f >= 1){ p.st = 'steht'; p.k = 0; }
        }
      }
      const kv = Z.kevin;
      if (kv){
        kv.k += dt;
        if (kv.st === 'kommt'){ const f = Math.min(1, kv.k / .6); kv.x = lerp(kv.x0, kv.tx, f); kv.y = FY(); if (f >= 1){ kv.st = 'da'; kv.k = 0; } }
        else if (kv.st === 'geht'){ kv.x += (kv.tx < 90 ? -1 : 1) * 260 * dt; if (kv.x < -16 || kv.x > W + 16) Z.kevin = null; }
        else kv.y = FY();
      }
      // neue Ausreißer
      Z.naechst -= dt;
      if (Z.naechst <= 0){
        if (Z.schub > 0){ Z.schub--; Z.naechst = .2; } else Z.naechst = abstand(k);
        const weg = Z.L.filter(p => p.st !== 'steht').length + (Z.kevin ? 1 : 0);
        if (weg < maxWeg(k)){
          if (!Z.kevin && k >= 2 && Math.random() < .16){
            const tx = Math.random() < .5 ? 8 : 172;
            Z.kevin = { st: 'kommt', k: 0, x0: tx < 90 ? -14 : W + 14, x: tx < 90 ? -14 : W + 14, y: FY(), tx };
            pieps(240, 0, .1, .03, 300);
          } else {
            const frei = Z.L.filter(p => p.st === 'steht' && p.k >= ruhe(k));
            if (frei.length) reissAus(wahl(frei));
          }
        }
      }
      const alle = Z.L.every(p => p.st === 'steht') && !Z.kevin;
      if (alle){
        if (Z.schub <= 0 && Z.naechst < HALT + .2) Z.naechst = HALT + .2;
        Z.halt += dt;
        if (Z.halt >= HALT){
          Z.fotos++; Z.ph = 'klick'; Z.rt = 1.6; Z.halt = 0;
          Z.ged = Math.min(1, Z.ged + .22);
          S.blitz = .12; konfetti(W / 2, BY() - 30, 18);
          pieps(2400, 0, .02, .05); pieps(500, .03, .08, .05, 200); snd.leben();
          S.msg = { kopf: Z.fotos % 2 ? 'Klick!' : `Foto ${Z.fotos}!`, zeilen: umbruch(wahl(SPR.titel), 26) };
        }
      } else {
        Z.halt = 0;
        Z.ged -= schwund(k) * dt;
        if (Z.ged <= 0){
          Z.ged = 0; Z.ph = 'aus'; Z.rt = 2.4; S.beben = .3; snd.fehler();
          if (navigator.vibrate) try { navigator.vibrate(70); } catch(e){}
          S.msg = { kopf: 'Verwackelt!', zeilen: umbruch(wahl(SPR.ende), 26) };
        }
      }
    },
    zeichne(){
      platz();
      const froh = Z.ph === 'klick';
      leute(Z.L, froh);
      if (Z.kevin) kevinMalen(Z.kevin);
      const alle = Z.L.every(p => p.st === 'steht') && !Z.kevin;
      kamera(Z.ph === 'klick' ? 1 : Z.halt / HALT, alle);
      if (Z.ph === 'spiel'){ namen(Z.L); blasen(); }
      kopfzeile('Fotos', pad3(Z.fotos), '');
      geduld(Z.ged);
      if (Z.treffer < 2 && Z.fotos === 0 && Z.ph === 'spiel'){ px(14, H - 50, W - 28, 14, SCHWARZ); text('Tippen = Zurückschicken', W / 2, H - 46, 1, GELB, 'c'); }
      const h = Z.hinweis;
      if (h && S.t - h.t < .8){ const w = tw(h.s) + 4, x = clamp(Math.round(h.x - w / 2), 1, W - 1 - w), y = Math.round(h.y - 22 - (S.t - h.t) * 10); px(x, y, w, 11, '#e53935'); text(h.s, x + 2, y + 2, 1, WEISS); }
      if (S.msg && Z.ph !== 'spiel' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, Z.ph === 'aus' ? (Math.floor(S.t * 4) % 2 ? WEISS : '#ffcdd2') : WEISS);
    },
  });
})();
