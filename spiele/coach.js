/* RB ARCADE – Coach Miniskus (Schüdi). Aufwärmtanz im Takt, siehe ENTWICKLER.md */
(() => {
  /* Sprüche für die Leiste oben: höchstens 29 Zeichen, damit sie in eine Zeile passen */
  const SPR = {
    daneben: ['Da hat das Knie gezuckt.', 'Schüdi zeigt es nochmal vor.', 'Die Zwerge können das besser.', 'Takt verloren. Würde auch.', 'Zu früh. Die Polka wartet.'],
    falsch: ['Das andere Links!', 'Andere Seite, Herr Trainer!', 'Rechts war gemeint. Oder so.', 'Seitenwechsel ohne Ansage.'],
    verpasst: ['Zu langsam. Wie Slow-Capone.', 'Der Takt wartet auf niemand.', 'Eingeschlafen beim Tanzen?', 'Der Schritt ist schon vorbei.'],
    serie: ['Die Zwerge flippen aus!', 'Partystimmung am Platz!', 'Schüdi im Element!', 'Der Platzwart tanzt mit!', 'Das Café Haubis tanzt mit!'],
    /* Abschlusskasten: höchstens 52 Zeichen */
    zwickt: ['Eisspray! Wer hat das Eisspray?', 'Die Zwerge tanzen alleine weiter.', 'Das Knie hat heute früher Schluss.', 'Kurz hinsetzen. Nur fünf Jahre.', 'Der Knie-Doc ist schon verständigt.'],
  };
  const KIDS = [{ x: 22, haar: '#c9a227' }, { x: 51, haar: '#6b4a2b' }, { x: 129, haar: '#2b2b2b' }, { x: 158, haar: '#8d5524' }];
  const LICHT = ['#ff2fa0', '#2fd0ff', '#ffe02f', '#7cff4f', '#b04fff'];
  const FX = 28, TOL = 14, GENAU = 5, FRUEH = 34, NOTE = 20, ZWICK = 3.2;
  const LY = () => H - 66, FY = () => H - 104, HZ = () => H - 140;
  const takt = () => S.t * 138 / 60;
  let Z;

  function tempo(){ return Math.min(165, 50 + Z.zeit * 1.9); }
  function abstand(){ return Math.max(.25, 1.1 - Z.zeit * .016); }
  function mult(){ return Math.min(4, 1 + Math.floor(Z.serie / 8)); }
  function leiste(kopf, txt){ Z.banner = { kopf, txt, t: S.t }; }

  function neueNote(){
    let s = Math.random() < .5 ? 'L' : 'R';
    const l = Z.letzte;
    if (l.length >= 3 && l.slice(-3).every(q => q === s)) s = s === 'L' ? 'R' : 'L';
    l.push(s); if (l.length > 4) l.shift();
    Z.noten.push({ x: W + 12, s, res: null, rt: 0 });
    Z.naechst = abstand() * wahl(Z.zeit < 18 ? [1, 1.5, 2] : [1, 1, 1, 1.5]);
  }

  function treffer(n, genau){
    Z.serie++; Z.treffer++; Z.maxSerie = Math.max(Z.maxSerie, Z.serie);
    const m = mult(), p = (genau ? 25 : 10) * m;
    Z.punkte += p; n.res = 'ok'; n.rt = S.t;
    Z.pose = n.s === 'L' ? -1 : 1; Z.poseT = S.t; Z.schritt++;
    Z.pops.push({ txt: (genau ? 'Genau +' : '+') + p, x: FX + 30, y: LY() - 4, t: S.t, c: genau ? GELB : WEISS });
    pieps(genau ? 988 : 784, 0, .06, .05); if (genau) pieps(1319, .05, .05, .03);
    if (Z.serie % 8 === 0){
      konfetti(W / 2, FY() - 60, 36); S.blitz = .05;
      leiste('Serie ' + Z.serie + '! x' + m, wahl(SPR.serie));
      [523, 659, 784, 1047].forEach((f, i) => pieps(f, i * .06, .07, .04));
    }
  }

  function fehltritt(art){
    Z.fehl++; Z.serie = 0; Z.zwickT = S.t; S.beben = .2; snd.fehler();
    leiste(art === 'falsch' ? 'Falsche Seite!' : art === 'verpasst' ? 'Verpasst!' : 'Daneben!', wahl(SPR[art]));
    if (Z.fehl >= 3){
      Z.ph = 'zwickt'; Z.rt = ZWICK; Z.banner = null;
      for (const n of Z.noten) if (!n.res){ n.res = 'aus'; n.rt = S.t; }
      S.msg = { kopf: 'Knie zwickt', zeilen: umbruch(wahl(SPR.zwickt), 26) };
      pieps(440, .1, .3, .06, 110, 'sawtooth');
    }
  }

  function eingabe(s){
    if (Z.ph === 'zwickt'){ if (Z.rt < ZWICK - 1) Z.rt = .01; return; }
    Z['blitz' + s] = S.t;
    const n = Z.noten.find(q => !q.res);
    if (!n){ pieps(220, 0, .03, .02); return; }
    const dx = n.x - FX;
    if (Math.abs(dx) <= TOL){
      if (n.s === s) treffer(n, Math.abs(dx) <= GENAU);
      else { n.res = 'falsch'; n.rt = S.t; fehltritt('falsch'); }
    } else if (dx > TOL && dx <= FRUEH){ n.res = 'frueh'; n.rt = S.t; fehltritt('daneben'); }
    else pieps(220, 0, .03, .02);
  }

  /* Schüdi groß, mit Kniebandage im selben Maßstab */
  function schuedi(x, y, o, rot){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2);
    figur(0, 0, o);
    const h = o.hupf || 0;
    px(-4, -6 - h, 3, 2, rot ? '#ff3030' : WEISS);
    if (rot){ px(-8, -7 - h, 2, 1, '#ff3030'); px(-8, -4 - h, 2, 1, '#ff3030'); px(-7, -10 - h, 1, 2, '#ff3030'); }
    g.restore();
  }

  /* Die ganze Szene. z = Spielzustand oder null (Titelbild), io = Steuerung fürs Intro */
  function szene(z, io){
    const b = takt(), hz = HZ(), fy = FY();
    const HIM = ['#0d0628', '#160a3a', '#22104d', '#331660', '#4a1c6a', '#6a2470', '#8e2f6c'];
    const bh = Math.ceil((hz - 19) / HIM.length);
    HIM.forEach((c, i) => px(0, 19 + i * bh, W, bh, c));
    px(0, 0, W, 19, HIM[0]);
    for (let i = 0; i < 18; i++){
      const sx = (i * 53 + 7) % W, sy = 24 + (i * 37) % Math.max(20, hz - 60);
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
    const springen = z && z.serie >= 8, frisch = z && S.t - z.poseT < .28;
    KIDS.forEach((k, i) => {
      const o = { blick: 'vorn', hemd: GELB, aermel: SCHWARZ, haar: k.haar, mund: 'froh' };
      let x = io ? io.kids[i] : k.x;
      if (io && x < k.x){ figur(x, fy - 1, Object.assign(o, { bein: 1 + Math.floor(S.t * 10) % 2 })); return; }
      const eigen = z && S.t - z.poseT - i * .04 < .28 && S.t - z.poseT - i * .04 > 0;
      if (eigen){ x += z.pose * 3; o.arme = (z.schritt + i) % 2 ? 'hoch' : 'breit'; o.bein = z.pose < 0 ? 1 : 2; o.hupf = 2; }
      else { o.bein = 1 + (Math.floor(b) + i) % 2; o.arme = (Math.floor(b / 2) + i) % 2 ? '' : 'hoch'; o.hupf = Math.floor(b * 2 + i) % 2; }
      if (springen || (io && io.jubel)) o.hupf = Math.round(Math.abs(Math.sin((b + i * .25) * Math.PI)) * 7);
      figur(x, fy - 1, o);
    });
    /* Schüdi */
    const zw = z && z.ph === 'zwickt';
    const o = { blick: 'vorn', hemd: '#d32f2f', aermel: '#d32f2f', haar: HAUT, mund: 'froh' };
    let sx = W / 2;
    if (io){
      if (io.sx === null) return;
      sx = io.sx; o.arme = io.arme; o.bein = io.bein; o.hupf = 0;
      schuedi(sx, fy + 1 - io.hoch, o, io.rot);
      if (io.hoch < 1){ px(sx - 13, fy - 63, 26, 9, '#111'); text('Schüdi', sx, fy - 62, 1, GELB, 'c'); }
      return;
    }
    if (zw){ o.mund = 'traurig'; o.kopf = 2; o.bein = 0; }
    else if (frisch){ sx += z.pose * 5; o.arme = z.schritt % 2 ? 'hoch' : 'breit'; o.bein = z.pose < 0 ? 1 : 2; o.hupf = 2; }
    else { o.hupf = Math.floor(b * 2) % 2; o.bein = Math.floor(b) % 2 ? 1 : 2; o.arme = Math.floor(b / 2) % 2 ? 'breit' : ''; }
    const rot = z && (zw ? Math.floor(S.t * 6) % 2 : S.t - z.zwickT < .6 && Math.floor(S.t * 12) % 2);
    schuedi(sx, fy + 1, o, rot);
    if (zw){ px(sx - 12, fy - 15, 12, 7, '#e3f2fd'); px(sx - 11, fy - 14, 10, 5, '#90caf9'); px(sx - 9, fy - 13, 6, 1, WEISS); }
    else px(sx - 13, fy - 63 - (o.hupf || 0) * 2, 26, 9, '#111');
    if (!zw) text('Schüdi', sx, fy - 62 - (o.hupf || 0) * 2, 1, GELB, 'c');
  }

  function taktspur(){
    const ly = LY();
    px(0, ly - 4, W, NOTE + 8, 'rgba(0,0,0,.78)'); px(0, ly - 5, W, 1, GELB); px(0, ly + NOTE + 4, W, 1, GELB);
    const ziel = Z.noten.find(q => !q.res), drin = ziel && Math.abs(ziel.x - FX) <= TOL;
    const fc = drin ? (Math.floor(S.t * 16) % 2 ? WEISS : GELB) : GELB;
    px(FX - 13, ly - 3, 26, 2, fc); px(FX - 13, ly + NOTE + 1, 26, 2, fc); px(FX - 13, ly - 3, 2, NOTE + 6, fc); px(FX + 11, ly - 3, 2, NOTE + 6, fc);
    for (const n of Z.noten){
      const c = n.s === 'L' ? '#29b6f6' : '#ff4081';
      if (n.res === 'ok'){
        const u = (S.t - n.rt) / .3; if (u > 1) continue;
        const w = Math.round(NOTE + u * 16);
        g.globalAlpha = 1 - u; px(FX - w / 2, ly + NOTE / 2 - w / 2, w, w, WEISS); g.globalAlpha = 1;
        continue;
      }
      let y = ly;
      if (n.res && n.res !== 'ok'){ const u = S.t - n.rt; if (u > .5) continue; y += u * u * 160; }
      const nx = Math.round(n.x - NOTE / 2);
      px(nx, y, NOTE, NOTE, n.res ? '#555' : SCHWARZ); px(nx + 1, y + 1, NOTE - 2, NOTE - 2, n.res ? '#777' : c);
      text(n.s, n.x + 1, y + 3, 2, SCHWARZ, 'c');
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
    hilfe: ['Aufwärmtanz mit Schüdi!', 'Ist das Feld im Rahmen:', 'L: links, R: rechts tippen', '3 Fehltritte: Knie zwickt.'],
    figur: { blick: 'vorn', hemd: '#d32f2f', aermel: '#d32f2f', haar: HAUT, mund: 'froh', arme: 'hoch' },
    deko: (x, y) => {
      px(x + 15, y + 5, 1, 4, '#999');
      [[2, 0], [0, 1], [0, 2], [2, 3]].forEach(([o, r]) => px(x + 12 + o, y + 9 + r * 2, 8 - o * 2, 2, r % 2 ? '#cfd8dc' : WEISS));
      px(x + 66, y + 8, 1, 9, '#ff4081'); px(x + 63, y + 15, 4, 3, '#ff4081'); px(x + 67, y + 8, 3, 1, '#ff4081');
    },
    info: { key: 'rbarcade-coach-best', titel: 'Zwickt!',
      raenge: [[5000, 'Tanzlegende', 'Ganz Petzenkirchen tanzt mit.'], [3000, 'Partykanone', 'Der Wirt dreht die Polka auf.'],
               [1600, 'Vortänzer', 'Die Zwerge machen alles nach.'], [700, 'Mitwipper', 'Im Takt. Meistens.'],
               [200, 'Aufwärmer', 'Warm geworden. Das Knie auch.'], [0, 'Bankdrücker', 'Schüdi tanzt lieber alleine.']],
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
    neu(){ Z = { punkte: 0, fehl: 0, serie: 0, maxSerie: 0, treffer: 0, zeit: 0, noten: [], naechst: 1.4, letzte: [],
      ph: 'tanz', rt: 0, pose: 1, poseT: -9, schritt: 0, zwickT: -9, blitzL: -9, blitzR: -9, pops: [], banner: null }; },
    tipp(p){ if (!p) return; eingabe(p.x < W / 2 ? 'L' : 'R'); },
    taste(k, unten){
      if (!unten) return;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') eingabe('L');
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') eingabe('R');
      else if ((k === ' ' || k === 'Enter') && Z.ph === 'zwickt') eingabe('L');
    },
    update(dt){
      Z.pops = Z.pops.filter(q => S.t - q.t < .7);
      const v = tempo();
      for (const n of Z.noten) if (!n.res || n.res !== 'ok') n.x -= v * dt * (n.res ? .3 : 1);
      if (Z.ph === 'zwickt'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; ende(); }
        return;
      }
      Z.zeit += dt;
      Z.naechst -= dt;
      if (Z.naechst <= 0) neueNote();
      for (const n of Z.noten) if (!n.res && n.x < FX - TOL){ n.res = 'miss'; n.rt = S.t; fehltritt('verpasst'); if (Z.ph !== 'tanz') break; }
      Z.noten = Z.noten.filter(n => n.x > -30 && (!n.res || S.t - n.rt < .6));
    },
    zeichne(){
      szene(Z);
      const ly = LY();
      if (S.t - Z.blitzL < .12) px(0, 19, W / 2, ly - 24, 'rgba(41,182,246,.18)');
      if (S.t - Z.blitzR < .12) px(W / 2, 19, W / 2, ly - 24, 'rgba(255,64,129,.18)');
      taktspur();
      for (const q of Z.pops){ const u = (S.t - q.t) / .7; text(q.txt, q.x, q.y - 6 - u * 14, 1, q.c, 'l'); }
      kopfzeile('Stimmung', pad3(Z.punkte), 3 - Z.fehl);
      if (Z.ph === 'tanz' && Z.serie >= 2){ text('Serie ' + Z.serie, 4, 23, 1, WEISS); if (mult() > 1) text('x' + mult(), W - 4, 22, 2, GELB, 'r'); }
      if (Z.banner && S.t - Z.banner.t < 1.4){
        px(0, 19, W, 23, SCHWARZ); px(0, 42, W, 1, GELB);
        text(Z.banner.kopf, W / 2, 22, 1, GELB, 'c'); text(Z.banner.txt, W / 2, 32, 1, WEISS, 'c');
      }
      if (Z.ph === 'tanz' && Z.treffer < 2){
        px(4, ly - 31, W - 8, 25, SCHWARZ);
        text('Feld im Rahmen: tippen!', W / 2, ly - 28, 1, GELB, 'c');
        text('L = links  R = rechts', W / 2, ly - 17, 1, WEISS, 'c');
        g.globalAlpha = .25 + .15 * Math.sin(S.t * 6); text('L', 26, 60, 4, '#29b6f6', 'c'); text('R', W - 26, 60, 4, '#ff4081', 'c'); g.globalAlpha = 1;
      }
      if (Z.zeit < 6 && Z.ph === 'tanz'){
        text('Musik: Slow-Capone', W / 2, ly + 31, 1, '#ffd0ff', 'c');
        text('und die Blasmusik', W / 2, ly + 40, 1, '#ffd0ff', 'c');
      }
      if (Z.ph === 'zwickt' && S.msg) zwickKasten();
    },
  });
})();
