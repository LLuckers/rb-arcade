/* RB ARCADE – Coach Miniskus (Schüdi). Aufwärmtanz im Takt, siehe ENTWICKLER.md */
(() => {
  /* Sprüche für die Leiste oben: höchstens 29 Zeichen, damit sie in eine Zeile passen */
  const SPR = {
    daneben: ['Da hat das Knie gezuckt.', 'Schüdi zeigt es nochmal vor.', 'Die Zwerge können das besser.', 'Takt verloren. Würde auch.', 'Zu früh. Die Polka wartet.'],
    falsch: ['Das andere Links!', 'Andersrum, Herr Trainer!', 'Rechts war gemeint. Oder so.', 'Falscher Schritt, gute Laune.', 'Die Zwerge machen es anders.'],
    verpasst: ['Zu langsam. Wie Slow-Capone.', 'Der Takt wartet auf niemand.', 'Eingeschlafen beim Tanzen?', 'Der Schritt ist schon vorbei.'],
    serie: ['Die Zwerge flippen aus!', 'Partystimmung am Platz!', 'Schüdi im Element!', 'Der Platzwart tanzt mit!', 'Das Café Haubis tanzt mit!'],
    /* Abschlusskasten: höchstens 52 Zeichen */
    zwickt: ['Eisspray! Wer hat das Eisspray?', 'Die Zwerge tanzen alleine weiter.', 'Das Knie hat heute früher Schluss.', 'Kurz hinsetzen. Nur fünf Jahre.', 'Der Knie-Doc ist schon verständigt.'],
  };
  /* Stufen: ab Sekunde, erlaubte Richtungen, Anteil Doppelfelder, Tempo-Zuschlag. Ansage höchstens 29 Zeichen */
  const STUFEN = [
    { ab: 0, dirs: 'LR', doppel: 0, turbo: 1 },
    { ab: 9, dirs: 'LRO', doppel: 0, turbo: 1, neu: 'O', kopf: 'Stufe 2', txt: 'Jetzt auch hüpfen!' },
    { ab: 19, dirs: 'LROU', doppel: 0, turbo: 1, neu: 'U', kopf: 'Stufe 3', txt: 'Jetzt auch Kniebeugen!' },
    { ab: 30, dirs: 'LROU', doppel: .3, turbo: 1, kopf: 'Stufe 4', txt: 'Doppelschritte!' },
    { ab: 44, dirs: 'LROU', doppel: .45, turbo: 1.12, kopf: 'Stufe 5', txt: 'Polka-Turbo!' },
  ];
  const FARBE = { L: '#29b6f6', R: '#ff4081', O: '#7cff4f', U: '#ffb300' };
  const PFEIL = ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..', '..###..'];
  const KIDS = [{ x: 22, haar: '#c9a227' }, { x: 51, haar: '#6b4a2b' }, { x: 129, haar: '#2b2b2b' }, { x: 158, haar: '#8d5524' }];
  const LICHT = ['#ff2fa0', '#2fd0ff', '#ffe02f', '#7cff4f', '#b04fff'];
  const FX = 28, FRUEH = 34, NOTE = 20, ZWICK = 3.2;
  /* Steuerfeld unten (endet über der Fahne), darüber die Taktspur, darüber die Bühne */
  const P0 = () => H - 94, PH = 64, LY = () => H - 124, FY = () => LY() - 14, HZ = () => FY() - 36;
  const takt = () => S.t * 138 / 60;
  let Z;

  const stufe = () => STUFEN[Z.stufe];
  function tempo(){ return Math.min(175, 55 + Z.zeit * 2.2) * stufe().turbo; }
  function abstand(){ return Math.max(.3, 1.0 - Z.zeit * .016); }
  function tol(){ return Math.max(9, 14 - Z.zeit * .11); }
  function genau(){ return tol() >= 12 ? 5 : 4; }
  function mult(){ return Math.min(4, 1 + Math.floor(Z.serie / 8)); }
  function leiste(kopf, txt, dauer = 1.4){ Z.banner = { kopf, txt, t: S.t, dauer }; }

  function pfeil(cx, cy, d, sc, c){
    for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++){
      if (PFEIL[r][k] !== '#') continue;
      const [x, y] = d === 'O' ? [k, r] : d === 'U' ? [k, 6 - r] : d === 'L' ? [r, k] : [6 - r, k];
      px(cx - 3.5 * sc + x * sc, cy - 3.5 * sc + y * sc, sc, sc, c);
    }
  }

  /* Tippflächen: dieselbe Aufteilung, die unten gezeichnet wird, nach oben verlängert */
  function zonen(){
    const p = P0(), d = stufe().dirs;
    if (d === 'LR') return [{ d: 'L', x: 2, y: p, w: 86, h: PH }, { d: 'R', x: 92, y: p, w: 86, h: PH }];
    const z = [{ d: 'L', x: 2, y: p, w: 56, h: PH }, { d: 'R', x: 122, y: p, w: 56, h: PH }];
    if (d === 'LRO') z.push({ d: 'O', x: 62, y: p, w: 56, h: PH });
    else z.push({ d: 'O', x: 62, y: p, w: 56, h: 30 }, { d: 'U', x: 62, y: p + 34, w: 56, h: 30 });
    return z;
  }
  function richtung(p){
    const d = stufe().dirs;
    if (d === 'LR') return p.x < W / 2 ? 'L' : 'R';
    if (p.x < W / 3) return 'L';
    if (p.x > W * 2 / 3) return 'R';
    if (d === 'LRO') return 'O';
    return p.y < P0() + 32 ? 'O' : 'U';
  }

  function neueNote(){
    const st = stufe(), l = Z.letzte;
    let s = Z.zwang || wahl([...st.dirs]);
    if (!Z.zwang && l.length >= 2 && l.slice(-2).every(q => q === s)) s = wahl([...st.dirs].filter(q => q !== s));
    Z.zwang = null;
    l.push(s); if (l.length > 4) l.shift();
    Z.noten.push({ x: W + 12, s, res: null, rt: 0 });
    Z.naechst = abstand() * wahl(Z.zeit < 15 ? [1, 1.5, 2] : [1, 1, 1, 1.5]);
    if (st.doppel && !Z.warDoppel && Math.random() < st.doppel){
      const s2 = wahl([...st.dirs]), ab = Math.max(30, tempo() * .24);
      Z.noten.push({ x: W + 12 + ab, s: s2, res: null, rt: 0 });
      l.push(s2); if (l.length > 4) l.shift();
      Z.naechst += ab / tempo(); Z.warDoppel = true;
    } else Z.warDoppel = false;
  }

  function treffer(n, gn){
    Z.serie++; Z.treffer++; Z.maxSerie = Math.max(Z.maxSerie, Z.serie);
    const m = mult(), p = (gn ? 25 : 10) * m;
    Z.punkte += p; n.res = 'ok'; n.rt = S.t;
    Z.pose = n.s; Z.poseT = S.t; Z.schritt++;
    Z.pops.push({ txt: (gn ? 'Genau +' : '+') + p, x: FX + 30, y: LY() - 4, t: S.t, c: gn ? GELB : WEISS });
    pieps(gn ? 988 : 784, 0, .06, .05); if (gn) pieps(1319, .05, .05, .03);
    if (Z.serie % 8 === 0){
      konfetti(W / 2, FY() - 60, 36); S.blitz = .05;
      leiste('Serie ' + Z.serie + '! x' + m, wahl(SPR.serie));
      [523, 659, 784, 1047].forEach((f, i) => pieps(f, i * .06, .07, .04));
    }
  }

  function fehltritt(art){
    Z.fehl++; Z.serie = 0; Z.zwickT = S.t; S.beben = .2; snd.fehler();
    leiste(art === 'falsch' ? 'Falsche Richtung!' : art === 'verpasst' ? 'Verpasst!' : 'Daneben!', wahl(SPR[art]));
    if (Z.fehl >= 3){
      Z.ph = 'zwickt'; Z.rt = ZWICK; Z.banner = null;
      for (const n of Z.noten) if (!n.res){ n.res = 'aus'; n.rt = S.t; }
      S.msg = { kopf: 'Knie zwickt', zeilen: umbruch(wahl(SPR.zwickt), 26) };
      pieps(440, .1, .3, .06, 110, 'sawtooth');
    }
  }

  function eingabe(s){
    if (Z.ph === 'zwickt'){ if (Z.rt < ZWICK - 1) Z.rt = .01; return; }
    Z.druck[s] = S.t;
    const n = Z.noten.find(q => !q.res);
    if (!n){ pieps(220, 0, .03, .02); return; }
    const dx = n.x - FX, t = tol();
    if (Math.abs(dx) <= t){
      if (n.s === s) treffer(n, Math.abs(dx) <= genau());
      else { n.res = 'falsch'; n.rt = S.t; fehltritt('falsch'); }
    } else if (dx > t && dx <= FRUEH){ n.res = 'frueh'; n.rt = S.t; fehltritt('daneben'); }
    else pieps(220, 0, .03, .02);
  }

  /* Tänzer im Maßstab sc, auf Wunsch in der Kniebeuge und mit Kniebandage (knie: '', 'weiss', 'rot') */
  function taenzer(x, y, o, sc, hocke, knie){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc);
    const rot = knie === 'rot', h = o.hupf || 0;
    let kx = -4, ky = -6 - h;
    if (hocke){
      px(-7, -1, 14, 2, 'rgba(0,0,0,.28)');
      g.save(); g.beginPath(); g.rect(-20, -60, 40, 57); g.clip();
      figur(0, 5, Object.assign({}, o, { hupf: 0, bein: 0 }));
      g.restore();
      px(-7, -5, 3, 3, HAUT); px(4, -5, 3, 3, HAUT); px(-8, -2, 4, 2, SCHWARZ); px(4, -2, 4, 2, SCHWARZ);
      kx = -7; ky = -5;
    } else figur(0, 0, o);
    if (knie){
      px(kx, ky, 3, 2, rot ? '#ff3030' : WEISS);
      if (rot){ px(kx - 4, ky - 1, 2, 1, '#ff3030'); px(kx - 4, ky + 2, 2, 1, '#ff3030'); px(kx - 3, ky - 4, 1, 2, '#ff3030'); }
    }
    g.restore();
  }
  function schuedi(x, y, o, rot, hocke){ taenzer(x, y, o, 2, hocke, rot ? 'rot' : 'weiss'); }

  /* Pose nach einem Treffer: Schritt links/rechts, Sprung, Kniebeuge */
  function pose(o, d, schritt, grossFig){
    if (d === 'L'){ o.arme = 'breit'; o.bein = 1; o.hupf = 2; return grossFig ? -5 : -3; }
    if (d === 'R'){ o.arme = schritt % 2 ? 'hoch' : 'breit'; o.bein = 2; o.hupf = 2; return grossFig ? 5 : 3; }
    if (d === 'O'){ o.arme = 'hoch'; o.bein = 0; o.hupf = grossFig ? 8 : 7; return 0; }
    o.arme = 'breit'; o.bein = 0; o.hupf = 0; return 0;
  }

  /* Die ganze Szene. z = Spielzustand oder null (Titelbild), io = Steuerung fürs Intro */
  function szene(z, io){
    const b = takt(), hz = HZ(), fy = FY();
    const HIM = ['#0d0628', '#160a3a', '#22104d', '#331660', '#4a1c6a', '#6a2470', '#8e2f6c'];
    const bh = Math.ceil((hz - 19) / HIM.length);
    HIM.forEach((c, i) => px(0, 19 + i * bh, W, bh, c));
    px(0, 0, W, 19, HIM[0]);
    for (let i = 0; i < 18; i++){
      const sx = (i * 53 + 7) % W, sy = 24 + (i * 37) % Math.max(20, hz - 50);
      if ((Math.floor(S.t * 3) + i) % 5) px(sx, sy, 1, 1, i % 3 ? '#ffffff' : '#ffd0ff');
    }
    /* Rasen und Tanzfläche */
    for (let y = hz, i = 0; y < H; y += 12, i++) px(0, y, W, 12, i % 2 ? '#1c4d24' : '#173f1e');
    px(0, hz, W, 1, '#2e7d32');
    const rows = Math.max(1, Math.floor((LY() - 6 - hz - 4) / 9));
    for (let j = 0; j < rows; j++) for (let i = 0; i < 12; i++){
      if ((i * 7 + j * 5 + Math.floor(b * 2)) % 3) continue;
      g.globalAlpha = .38; px(i * 15 + 1, hz + 4 + j * 9, 13, 7, LICHT[(i + j + Math.floor(b)) % 5]); g.globalAlpha = 1;
    }
    /* Banden am Horizont */
    px(4, hz - 11, 52, 11, '#111'); text('ZWERGE', 30, hz - 9, 1, GELB, 'c');
    px(W - 56, hz - 11, 52, 11, '#111'); text('POLKA', W - 30, hz - 9, 1, '#ff4081', 'c');
    /* Flutlichtmasten mit Lichtkegeln */
    [[7, 1], [W - 8, -1]].forEach(([mx, r]) => {
      px(mx - 1, 30, 2, hz - 30, '#555');
      px(mx - 6, 26, 12, 6, '#333'); px(mx - 5, 27, 10, 4, Math.floor(S.t * 4 + r) % 2 ? '#fff7c0' : '#ffe37a');
      g.fillStyle = 'rgba(255,240,170,.08)';
      g.beginPath(); g.moveTo(mx, 31); g.lineTo(W / 2 + r * 10 + Math.sin(S.t * 1.3 * r) * 30, fy + 4); g.lineTo(W / 2 - r * 50 + Math.sin(S.t * 1.3 * r) * 30, fy + 4); g.closePath(); g.fill();
    });
    /* bunte Scheinwerfer von der Discokugel */
    const ky = Math.round(lerp(-14, 19 + (hz - 19) * .32, io ? io.kugel : 1));
    if (!io || io.licht) for (let i = 0; i < 3; i++){
      const zx = W / 2 + Math.sin(S.t * (1.1 + i * .4) + i * 2) * 70;
      g.fillStyle = LICHT[(i + Math.floor(b / 2)) % 5]; g.globalAlpha = .13;
      g.beginPath(); g.moveTo(W / 2, ky); g.lineTo(zx - 14, fy + 2); g.lineTo(zx + 14, fy + 2); g.closePath(); g.fill();
      g.globalAlpha = .45; px(zx - 12, fy - 1, 24, 4, LICHT[(i + Math.floor(b / 2)) % 5]); g.globalAlpha = 1;
    }
    /* Discokugel */
    if (ky > 28) px(W / 2, 19, 1, ky - 28, '#999');
    const RB = [4, 8, 10, 12, 12, 12, 12, 10, 8, 4];
    RB.forEach((w, r) => { for (let c = 0; c < w; c += 2){
      const hell = (r + c / 2 + Math.floor(S.t * 8)) % 4;
      px(W / 2 - w / 2 + c, ky - 9 + r * 2, 2, 2, hell === 0 ? WEISS : hell === 1 ? '#cfd8dc' : hell === 2 ? '#90a4ae' : '#607d8b');
    } });
    if (!io || io.licht) for (let i = 0; i < 8; i++){
      const w = S.t * 1.7 + i * .785, d = 16 + ((S.t * 30 + i * 9) % 30);
      px(W / 2 + Math.cos(w) * d, ky + 1 + Math.sin(w) * d * .6, 1, 1, LICHT[i % 5]);
    }
    /* Zwergenkicker */
    const springen = z && z.serie >= 8, frisch = z && S.t - z.poseT < .3;
    KIDS.forEach((k, i) => {
      const o = { blick: 'vorn', hemd: GELB, aermel: SCHWARZ, haar: k.haar, mund: 'froh' };
      let x = io ? io.kids[i] : k.x, hocke = false;
      if (io && x < k.x){ figur(x, fy - 1, Object.assign(o, { bein: 1 + Math.floor(S.t * 10) % 2 })); return; }
      const eigen = z && S.t - z.poseT - i * .04 < .3 && S.t - z.poseT - i * .04 > 0;
      if (eigen){ x += pose(o, z.pose, z.schritt + i, false); hocke = z.pose === 'U'; }
      else { o.bein = 1 + (Math.floor(b) + i) % 2; o.arme = (Math.floor(b / 2) + i) % 2 ? '' : 'hoch'; o.hupf = Math.floor(b * 2 + i) % 2; }
      if (!hocke && (springen || (io && io.jubel))) o.hupf = Math.max(o.hupf, Math.round(Math.abs(Math.sin((b + i * .25) * Math.PI)) * 7));
      taenzer(x, fy - 1, o, 1, hocke, '');
    });
    /* Schüdi */
    const zw = z && z.ph === 'zwickt';
    const o = { blick: 'vorn', hemd: '#d32f2f', aermel: '#d32f2f', haar: HAUT, mund: 'froh' };
    let sx = W / 2, hocke = false;
    if (io){
      if (io.sx === null) return;
      sx = io.sx; o.arme = io.arme; o.bein = io.bein; o.hupf = 0;
      schuedi(sx, fy + 1 - io.hoch, o, io.rot);
      if (io.hoch < 1){ px(sx - 13, fy - 63, 26, 9, '#111'); text('Schüdi', sx, fy - 62, 1, GELB, 'c'); }
      return;
    }
    if (zw){ o.mund = 'traurig'; o.kopf = 2; o.bein = 0; }
    else if (frisch){ sx += pose(o, z.pose, z.schritt, true); hocke = z.pose === 'U'; }
    else { o.hupf = Math.floor(b * 2) % 2; o.bein = Math.floor(b) % 2 ? 1 : 2; o.arme = Math.floor(b / 2) % 2 ? 'breit' : ''; }
    const rot = z && (zw ? Math.floor(S.t * 6) % 2 : S.t - z.zwickT < .6 && Math.floor(S.t * 12) % 2);
    schuedi(sx, fy + 1, o, rot, hocke);
    const ny = fy - 63 - (o.hupf || 0) * 2 + (hocke ? 10 : 0);
    if (zw){ px(sx - 12, fy - 15, 12, 7, '#e3f2fd'); px(sx - 11, fy - 14, 10, 5, '#90caf9'); px(sx - 9, fy - 13, 6, 1, WEISS); }
    else { px(sx - 13, ny, 26, 9, '#111'); text('Schüdi', sx, ny + 1, 1, GELB, 'c'); }
  }

  function taktspur(){
    const ly = LY(), t = tol();
    px(0, ly - 4, W, NOTE + 8, 'rgba(0,0,0,.78)'); px(0, ly - 5, W, 1, GELB); px(0, ly + NOTE + 4, W, 1, GELB);
    const ziel = Z.noten.find(q => !q.res), drin = ziel && Math.abs(ziel.x - FX) <= t;
    const fc = drin ? (Math.floor(S.t * 16) % 2 ? WEISS : GELB) : GELB, fw = Math.round(NOTE + 6);
    px(FX - 13, ly - 3, fw, 2, fc); px(FX - 13, ly + NOTE + 1, fw, 2, fc); px(FX - 13, ly - 3, 2, NOTE + 6, fc); px(FX + 11, ly - 3, 2, NOTE + 6, fc);
    for (const n of Z.noten){
      if (n.res === 'ok'){
        const u = (S.t - n.rt) / .3; if (u > 1) continue;
        const w = Math.round(NOTE + u * 16);
        g.globalAlpha = 1 - u; px(FX - w / 2, ly + NOTE / 2 - w / 2, w, w, WEISS); g.globalAlpha = 1;
        continue;
      }
      let y = ly;
      if (n.res){ const u = S.t - n.rt; if (u > .5) continue; y += u * u * 160; }
      const nx = Math.round(n.x - NOTE / 2);
      px(nx, y, NOTE, NOTE, n.res ? '#555' : SCHWARZ); px(nx + 1, y + 1, NOTE - 2, NOTE - 2, n.res ? '#777' : FARBE[n.s]);
      pfeil(nx + NOTE / 2, y + NOTE / 2, n.s, 2, SCHWARZ);
    }
  }

  function steuerfeld(){
    const neu = Z.neuD && S.t - Z.neuT < 3;
    px(0, P0() - 3, W, H - P0() + 3, 'rgba(0,0,0,.55)');
    for (const z of zonen()){
      const c = FARBE[z.d], an = S.t - Z.druck[z.d] < .12, blink = neu && z.d === Z.neuD && Math.floor(S.t * 6) % 2;
      px(z.x, z.y, z.w, z.h, blink ? WEISS : c);
      px(z.x + 2, z.y + 2, z.w - 4, z.h - 4, an ? c : '#151024');
      pfeil(z.x + z.w / 2, z.y + z.h / 2, z.d, z.h > 40 ? 3 : 2, an ? SCHWARZ : c);
    }
  }

  function zwickKasten(){
    const zl = S.msg.zeilen, h = 46 + zl.length * 9 + 5, y = Math.round(H * .37 - h / 2);
    px(6, y, W - 12, h, SCHWARZ); px(8, y + 2, W - 16, h - 4, Math.floor(S.t * 6) % 2 ? WEISS : '#ffcdd2');
    text('Miniskus', W / 2, y + 7, 2, '#b71c1c', 'c'); text('zwickt!', W / 2, y + 24, 2, '#b71c1c', 'c');
    zl.forEach((l, i) => text(l, W / 2, y + 44 + i * 9, 1, SCHWARZ, 'c'));
  }

  registriere({
    id: 'coach', name: 'Coach Miniskus', titel: ['Coach', 'Miniskus'],
    hilfe: ['Ist das Feld im Rahmen,', 'tippe unten die Richtung.', 'Später: hüpfen, Kniebeuge.', '3 Fehltritte: Knie zwickt.'],
    figur: { blick: 'vorn', hemd: '#d32f2f', aermel: '#d32f2f', haar: HAUT, mund: 'froh', arme: 'hoch' },
    deko: (x, y) => {
      px(x + 15, y + 5, 1, 4, '#999');
      [[2, 0], [0, 1], [0, 2], [2, 3]].forEach(([o, r]) => px(x + 12 + o, y + 9 + r * 2, 8 - o * 2, 2, r % 2 ? '#cfd8dc' : WEISS));
      px(x + 66, y + 8, 1, 9, '#ff4081'); px(x + 63, y + 15, 4, 3, '#ff4081'); px(x + 67, y + 8, 3, 1, '#ff4081');
    },
    info: { key: 'rbarcade-coach-best', titel: 'Zwickt!',
      raenge: [[4000, 'Tanzlegende', 'Ganz Petzenkirchen tanzt mit.'], [2400, 'Partykanone', 'Der Wirt dreht die Polka auf.'],
               [1300, 'Vortänzer', 'Die Zwerge machen alles nach.'], [600, 'Mitwipper', 'Im Takt. Meistens.'],
               [150, 'Aufwärmer', 'Warm geworden. Das Knie auch.'], [0, 'Bankdrücker', 'Schüdi tanzt lieber alleine.']],
      wort: n => n === 1 ? 'Punkt Stimmung' : 'Punkte Stimmung',
      teil: n => `Coach Miniskus: ${n} Punkte Stimmung beim Aufwärmtanz` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => szene(null),
    introDauer: 2.4,
    intro(u){
      /* Kugel senkt sich, Zwerge im Gänsemarsch, Schüdi springt in die Mitte und posiert */
      const ab = (a, d) => clamp((u - a) / d, 0, 1);
      const kugel = 1 - Math.pow(1 - ab(0, .7), 3);
      const kids = KIDS.map((k, i) => Math.min(k.x, -12 + (u - .3) * 190 - (3 - i) * 18));
      const sp = ab(1.2, .5), gelandet = u >= 1.7;
      szene(null, {
        kugel, licht: u >= .7, kids, jubel: gelandet,
        sx: u < 1.2 ? null : lerp(W + 30, W / 2, sp), hoch: gelandet ? 0 : Math.round(Math.sin(sp * Math.PI) * 44),
        arme: gelandet ? (Math.floor(u * 4) % 2 ? 'hoch' : 'breit') : 'hoch', bein: gelandet ? 1 + Math.floor(u * 4) % 2 : 2,
        rot: u >= 1.7 && u < 2.05 && Math.floor(u * 14) % 2,
      });
      if (u >= 1.75 && u < 2.05){ text('Au!', W / 2 - 23, FY() - 16, 1, '#ff3030', 'c'); }
      if (u >= 2.05){ px(W / 2 + 18, FY() - 76, 52, 13, WEISS); px(W / 2 + 22, FY() - 63, 3, 3, WEISS); text('Passt!', W / 2 + 44, FY() - 73, 1, SCHWARZ, 'c'); }
      if (introKreuzt(.7)){ pieps(1568, 0, .05, .03); pieps(2093, .06, .08, .03); }
      if (introKreuzt(1.2)) pieps(330, 0, .4, .04, 990);
      if (introKreuzt(1.7)){ snd.kick(); konfetti(W / 2, FY() - 50, 30); }
      if (introKreuzt(1.8)) pieps(880, 0, .05, .04, 440);
    },
    neu(){ Z = { punkte: 0, fehl: 0, serie: 0, maxSerie: 0, treffer: 0, zeit: 0, noten: [], naechst: 1.4, letzte: [], stufe: 0, zwang: null, warDoppel: false,
      ph: 'tanz', rt: 0, pose: 'R', poseT: -9, schritt: 0, zwickT: -9, druck: { L: -9, R: -9, O: -9, U: -9 }, neuD: '', neuT: -9, pops: [], banner: null }; },
    tipp(p){ if (!p || p.y < 19) return; eingabe(richtung(p)); },
    taste(k, unten){
      if (!unten) return;
      const d = { ArrowLeft: 'L', a: 'L', A: 'L', ArrowRight: 'R', d: 'R', D: 'R', ArrowUp: 'O', w: 'O', W: 'O', ArrowDown: 'U', s: 'U', S: 'U' }[k];
      if (d) eingabe(d);
      else if ((k === ' ' || k === 'Enter') && Z.ph === 'zwickt') eingabe('L');
    },
    update(dt){
      Z.pops = Z.pops.filter(q => S.t - q.t < .7);
      const v = tempo();
      for (const n of Z.noten) if (n.res !== 'ok') n.x -= v * dt * (n.res ? .3 : 1);
      if (Z.ph === 'zwickt'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; ende(); }
        return;
      }
      Z.zeit += dt;
      while (Z.stufe + 1 < STUFEN.length && Z.zeit >= STUFEN[Z.stufe + 1].ab){
        Z.stufe++;
        const st = stufe();
        leiste(st.kopf, st.txt, 2.2); S.blitz = .05;
        [659, 784, 988, 1319].forEach((f, i) => pieps(f, i * .07, .08, .04));
        Z.naechst = Math.max(Z.naechst, 1.1);
        if (st.neu){ Z.zwang = st.neu; Z.neuD = st.neu; Z.neuT = S.t; }
      }
      Z.naechst -= dt;
      if (Z.naechst <= 0) neueNote();
      const t = tol();
      for (const n of Z.noten) if (!n.res && n.x < FX - t){ n.res = 'miss'; n.rt = S.t; fehltritt('verpasst'); if (Z.ph !== 'tanz') break; }
      Z.noten = Z.noten.filter(n => n.x > -30 && (!n.res || S.t - n.rt < .6));
    },
    zeichne(){
      szene(Z);
      taktspur();
      steuerfeld();
      for (const q of Z.pops){ const u = (S.t - q.t) / .7; text(q.txt, q.x, q.y - 6 - u * 14, 1, q.c, 'l'); }
      kopfzeile('Stimmung', pad3(Z.punkte), 3 - Z.fehl);
      if (Z.ph === 'tanz' && Z.serie >= 2){ text('Serie ' + Z.serie, 4, 23, 1, WEISS); if (mult() > 1) text('x' + mult(), W - 4, 22, 2, GELB, 'r'); }
      if (Z.banner && S.t - Z.banner.t < Z.banner.dauer){
        px(0, 19, W, 23, SCHWARZ); px(0, 42, W, 1, GELB);
        text(Z.banner.kopf, W / 2, 22, 1, GELB, 'c'); text(Z.banner.txt, W / 2, 32, 1, WEISS, 'c');
      }
      if (Z.ph === 'tanz' && Z.treffer < 2 && !(Z.banner && S.t - Z.banner.t < Z.banner.dauer)){
        px(4, 46, W - 8, 25, SCHWARZ);
        text('Feld im Rahmen: tippen!', W / 2, 49, 1, GELB, 'c');
        text('Richtung unten wählen', W / 2, 60, 1, WEISS, 'c');
      }
      if (Z.zeit < 6 && Z.ph === 'tanz'){
        text('Musik: Slow-Capone', 4, H - 26, 1, '#ffd0ff');
        text('und die Blasmusik', 4, H - 17, 1, '#ffd0ff');
      }
      if (Z.ph === 'zwickt' && S.msg) zwickKasten();
    },
  });
})();
