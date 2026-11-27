/* =====================================================================
   RB ARCADE – weitere Spiele. Jedes Spiel meldet sich mit registriere() an.
   Sprüche und Ränge stehen jeweils oben im Block und lassen sich frei ändern.
   ===================================================================== */

/* ------------------------------ Zapfmeister ------------------------------ */
(() => {
  const SPR = {
    gut: ['Wie vom Profi.', 'Der Wirt nickt anerkennend.', 'So ein schönes Bier.', 'Schaumkrone wie gemalt.', 'Das geht runter wie nix.', 'Otto Heinrich wäre stolz.'],
    viel: ['Der Wirt schaut böse.', 'Das wischt du selber auf.', 'Schade um das gute Bier.', 'Die Theke schwimmt.'],
    wenig: ['Das ist ein Pfiff, kein Bier.', 'Da fehlt die Hälfte.', 'Ist das für ein Kind?', 'Geizig eingeschenkt.'],
  };
  let Z;
  const GX = 58, GW = 64, GH = 132, GB = () => H - 78;
  function neuesGlas(){
    Z.fuell = 0; Z.ph = 'bereit';
    Z.ziel = rnd(.5, .9);
    Z.tol = Math.max(.025, .065 - Z.biere * .003);
    Z.eilig = Z.biere > 0 && Z.biere % 6 === 5;
    Z.tempo = Math.min(1.5, .42 + Z.biere * .05) * rnd(.9, 1.15) * (Z.eilig ? 1.7 : 1);
  }
  function werte(){
    const d = Z.fuell - Z.ziel;
    Z.ph = 'ergebnis';
    if (Math.abs(d) <= Z.tol){
      Z.biere++; Z.rt = 1.15; Z.ok = true;
      S.msg = { kopf: Math.abs(d) < Z.tol / 3 ? 'Perfekt!' : 'Passt!', zeilen: umbruch(wahl(SPR.gut), 26) };
      snd.tor(); konfetti(GX + GW / 2, GB() - Z.fuell * GH, 20);
    } else {
      Z.leben--; Z.rt = 1.6; Z.ok = false; S.beben = .25;
      S.msg = { kopf: d > 0 ? 'Zu viel!' : 'Zu wenig!', zeilen: umbruch(wahl(d > 0 ? SPR.viel : SPR.wenig), 26) };
      snd.fehler();
    }
  }
  function szene(){
    px(0, 0, W, H, '#1b1b1b');
    for (let i = 0; i < 6; i++){ px(8 + i * 30, 30, 14, 26, i % 2 ? '#2e7d32' : '#7a4a21'); px(12 + i * 30, 24, 6, 6, i % 2 ? '#2e7d32' : '#7a4a21'); }
    px(0, 58, W, 3, '#3a3a3a');
    px(0, GB() + 4, W, H, '#7a4a21'); px(0, GB() + 4, W, 4, '#9a6230');
    px(80, 66, 20, 34, '#9e9e9e'); px(72, 100, 36, 8, '#bdbdbd'); px(86, 108, 8, 10, '#9e9e9e'); px(100, 72, 26, 7, SCHWARZ); px(100, 72, 26, 2, '#555');
  }
  registriere({
    id: 'zapf', name: 'Zapfmeister', titel: ['Zapf-', 'meister'],
    hilfe: ['Finger halten = zapfen.', 'Am Strich loslassen.', 'Drei Fehlzapfungen,', 'dann ist Sperrstunde.'],
    figur: { blick: 'vorn', hemd: '#2e7d32', aermel: '#2e7d32', haar: '#9e9e9e' },
    deko: (x, y) => { px(x + 51, y + 13, 9, 14, WEISS); px(x + 52, y + 17, 7, 9, '#ffc107'); px(x + 60, y + 16, 3, 7, WEISS); },
    info: { key: 'rbarcade-zapf-best', titel: 'Sperrstunde',
      raenge: [[30, 'Zapfmeister', 'Der Wirt bietet dir eine Fixanstellung an.'], [18, 'Schankprofi', 'Die Schaumkrone hat Auszeichnungen verdient.'],
               [10, 'Aushilfe', 'Für die dritte Halbzeit reicht es.'], [4, 'Lehrling', 'Die Theke ist nass, aber alle haben Bier.'],
               [1, 'Ein Bier', 'Immerhin eines. Es ist schon wieder leer.'], [0, 'Trocken', 'Kein Bier. Die JHV ist in Gefahr.']],
      wort: n => n === 1 ? 'Bier richtig gezapft' : 'Biere richtig gezapft',
      teil: n => `Zapfmeister: ${n} ${n === 1 ? 'Bier' : 'Biere'} genau am Strich` },
    punkte: () => Z.biere, dbg: () => Z,
    hintergrund: szene,
    neu(){ Z = { biere: 0, leben: 3, ph: 'bereit', fuell: 0, ziel: .7, tol: .06, tempo: .45, rt: 0, ok: false, eilig: false, giess: 0 }; neuesGlas(); },
    tipp(){
      if (Z.ph === 'bereit'){ Z.ph = 'zapft'; }
      else if (Z.ph === 'ergebnis' && Z.rt > .3 && Z.rt < (Z.ok ? .75 : 1.2)) Z.rt = .05;
    },
    los(){ if (Z.ph === 'zapft') werte(); },
    taste(k, unten){ if (k !== ' ' && k !== 'Enter') return; if (unten) this.tipp(); else this.los(); },
    update(dt){
      if (Z.ph === 'zapft'){
        Z.fuell += Z.tempo * dt;
        if (S.t - Z.giess > .07){ Z.giess = S.t; pieps(140 + Z.fuell * 500, 0, .05, .02, 0, 'triangle'); }
        if (Z.fuell >= 1.04) werte();
      } else if (Z.ph === 'ergebnis'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; if (Z.leben > 0) neuesGlas(); else ende(); }
      }
    },
    zeichne(){
      szene();
      const gb = GB(), voll = Math.min(Z.fuell, 1), y = gb - voll * GH;
      if (Z.ph === 'zapft') px(88, 118, 4, Math.max(0, y - 118), '#ffc107');
      if (voll > 0){ px(GX + 3, y, GW - 6, gb - y, '#ffc107'); px(GX + 3, y, GW - 6, Math.min(9, gb - y), WEISS); }
      if (Z.fuell > 1){ px(GX - 4, gb - GH - 4, GW + 8, 6, WEISS); px(GX - 6, gb - GH, 4, 30, WEISS); px(GX + GW + 2, gb - GH, 4, 22, WEISS); }
      px(GX, gb - GH - 4, 3, GH + 4, WEISS); px(GX + GW - 3, gb - GH - 4, 3, GH + 4, WEISS); px(GX, gb, GW, 3, WEISS);
      px(GX + GW, gb - GH + 20, 12, 3, WEISS); px(GX + GW + 9, gb - GH + 20, 3, 50, WEISS); px(GX + GW, gb - GH + 67, 12, 3, WEISS);
      const zy = gb - Z.ziel * GH, band = Math.max(2, Math.round(Z.tol * GH));
      px(GX - 9, zy - band, 6, band * 2, '#d32f2f'); px(GX + GW + 3, zy - band, 6, band * 2, '#d32f2f');
      px(GX - 12, zy, 12, 1, WEISS); px(GX + GW, zy, 12, 1, WEISS);
      text('Strich', GX - 14, zy - 3, 1, '#ff8a80', 'r');
      kopfzeile('Biere', pad3(Z.biere), Z.leben);
      if (Z.eilig && Z.ph !== 'ergebnis' && Math.floor(S.t * 4) % 2) text('Wegi-Tempo!', W / 2, 23, 1, GELB, 'c');
      if (Z.biere < 2 && Z.ph === 'bereit'){ px(22, H - 34, W - 44, 15, SCHWARZ); text('Halten ... loslassen', W / 2, H - 30, 1, GELB, 'c'); }
      if (S.msg && Z.ph === 'ergebnis') kasten(S.msg.kopf, S.msg.zeilen, Z.ok ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();

/* ------------------------------ Schüdis Knie ------------------------------ */
(() => {
  const SPR = ['OP-Termin: Montag.', 'Der Arzt kennt ihn schon beim Vornamen.', 'Reha, und dann wieder von vorne.', 'Das Knie hat fertig.', 'Er sagt: Nur gezerrt.'];
  let Kn;
  const SX = 44, BODEN = () => H - 66;
  const ROT = '#d32f2f', TRAINER = { hemd: ROT, aermel: ROT, haar: '#3b3b3b' };
  function szene(versatz = 0){
    px(0, 0, W, H, '#2e7d32');
    px(0, 19, W, 86, '#222');
    for (let i = 0; i < 40; i++) px((i * 37 + 11) % W, 26 + (i * 23) % 70, 3, 3, i % 3 ? GELB : WEISS);
    px(0, 105, W, 14, GELB); text('KNIE-DOC   BIER   KNIE-DOC', W / 2, 109, 1, SCHWARZ, 'c');
    px(0, BODEN(), W, H, '#388e3c'); px(0, BODEN(), W, 2, WEISS);
    for (let x = -(Math.floor(versatz) % 40); x < W; x += 40) px(x, BODEN() + 2, 20, H, '#33843a');
  }
  registriere({
    id: 'knie', name: 'Schüdis Knie', titel: ['Schüdis', 'Knie'],
    hilfe: ['Tippen = springen.', 'Jeder Sprung kostet Knie.', 'Eisbeutel helfen.', 'Wie lange bis zur OP?'],
    figur: Object.assign({ blick: 'vorn' }, TRAINER),
    deko: (x, y) => px(x + 43, y + 26, 3, 2, WEISS),
    info: { key: 'rbarcade-knie-best', titel: 'Operation',
      raenge: [[60, 'Dauerläufer', 'Eine Stunde ohne OP. Das Knie wird vermessen.'], [40, 'Stammspieler', 'Die Ärzte sind ratlos. Und arbeitslos.'],
               [25, 'Teilzeitkraft', 'Eine Halbzeit hält es. Dann nicht mehr.'], [10, 'Kurzeinsatz', 'Länger als fünf Minuten. Wie immer.'],
               [5, 'Fünf Minuten', 'Genau wie angekündigt.'], [0, 'Aufwärmen', 'Beim Schuhebinden passiert.']],
      wort: n => n === 1 ? 'Minute durchgehalten' : 'Minuten durchgehalten',
      teil: n => `Schüdis Knie: ${n} Spielminuten bis zur OP` },
    punkte: () => Math.floor(Kn.t), dbg: () => Kn,
    hintergrund: () => szene(S.t * 40),
    neu(){ Kn = { t: 0, knie: 100, y: 0, vy: 0, hind: [], eis: [], naechst: 1.3, naechstEis: 3, ph: 'lauf', rt: 0, fuenf: -9, weg: 0, aua: -9 }; },
    tipp(){
      if (Kn.ph === 'lauf' && Kn.y === 0){ Kn.vy = 190; Kn.y = .01; Kn.knie -= 7; pieps(300, 0, .09, .05, 620); }
    },
    taste(k, unten){ if (unten && (k === ' ' || k === 'Enter' || k === 'ArrowUp')) this.tipp(); },
    update(dt){
      if (Kn.ph === 'op'){ Kn.rt -= dt; if (Kn.rt <= 0){ S.msg = null; ende(); } return; }
      Kn.t += dt;
      const tempo = Math.min(190, 88 + Kn.t * 2.2);
      Kn.weg += tempo * dt;
      Kn.knie = Math.min(100, Kn.knie + 1.5 * dt);
      if (Kn.y > 0){ Kn.y += Kn.vy * dt; Kn.vy -= 520 * dt; if (Kn.y <= 0){ Kn.y = 0; Kn.vy = 0; } }
      Kn.naechst -= dt;
      if (Kn.naechst <= 0){ Kn.hind.push({ x: W + 20, hit: false }); Kn.naechst = rnd(.95, 1.55) * Math.max(.55, 1 - Kn.t * .008); }
      Kn.naechstEis -= dt;
      if (Kn.naechstEis <= 0){ Kn.eis.push({ x: W + 20 }); Kn.naechstEis = rnd(3.5, 5.5); }
      for (const h of Kn.hind){
        h.x -= tempo * dt;
        if (!h.hit && Math.abs(h.x - SX) < 13 && Kn.y < 11){ h.hit = true; Kn.knie -= 30; Kn.aua = S.t; S.beben = .25; snd.fehler(); }
      }
      for (const e of Kn.eis){
        e.x -= tempo * dt;
        if (!e.weg && Math.abs(e.x - SX) < 13 && Kn.y > 12){ e.weg = true; Kn.knie = Math.min(100, Kn.knie + 22); pieps(784, 0, .06); pieps(1568, .07, .14); }
      }
      Kn.hind = Kn.hind.filter(h => h.x > -30); Kn.eis = Kn.eis.filter(e => e.x > -20 && !e.weg);
      if (Kn.fuenf < 0 && Kn.t >= 5) Kn.fuenf = S.t;
      if (Kn.knie <= 0){
        Kn.knie = 0; Kn.ph = 'op'; Kn.rt = 1.9; S.beben = .4;
        S.msg = { kopf: 'Knie kaputt!', zeilen: umbruch(wahl(SPR), 26) }; snd.aus();
      }
    },
    zeichne(){
      szene(Kn.weg);
      const b = BODEN();
      for (const e of Kn.eis){ px(e.x - 7, b - 42, 14, 14, '#bfe6ff'); px(e.x - 1, b - 40, 2, 10, '#1565c0'); px(e.x - 5, b - 36, 10, 2, '#1565c0'); }
      for (const h of Kn.hind){
        px(h.x - 16, b - 6, 5, 4, SCHWARZ); px(h.x - 11, b - 7, 9, 4, HAUT); px(h.x - 2, b - 10, 13, 8, '#1565c0');
        px(h.x + 11, b - 12, 7, 7, HAUT); px(h.x + 11, b - 13, 7, 2, '#2b2b2b');
      }
      const lauf = Kn.ph === 'op' ? 0 : Kn.y > 0 ? 1 : 1 + Math.floor(S.t * 10) % 2;
      gross(SX, b - Kn.y, Object.assign({ blick: 'seite', bein: lauf }, TRAINER));
      px(SX - 5, b - Kn.y - 11, 7, 4, WEISS);
      if (S.t - Kn.aua < .5) text('Autsch!', SX + 18, b - Kn.y - 62, 1, WEISS);
      kopfzeile('Minute', pad3(Math.floor(Kn.t)), '');
      text('Knie', W - 100, 6, 1, WEISS);
      for (let i = 0; i < 5; i++) px(W - 72 + i * 14, 5, 12, 8, Kn.knie > i * 20 ? (Kn.knie > 40 ? GELB : ROT) : '#444');
      if (Kn.fuenf > 0 && S.t - Kn.fuenf < 2.2){ px(10, 124, W - 20, 15, SCHWARZ); text('"Nur fünf Minuten" vorbei', W / 2, 128, 1, GELB, 'c'); }
      if (Kn.t < 4 && Kn.ph === 'lauf'){ px(22, H - 34, W - 44, 15, SCHWARZ); text('Tippen = springen', W / 2, H - 30, 1, GELB, 'c'); }
      if (S.msg && Kn.ph === 'op') kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();

/* ------------------------------ Alles zu Tobi ------------------------------ */
(() => {
  const SPR = {
    tor: ['Tobi macht ihn. Wer sonst.', 'Plan A funktioniert.', 'Ball zu Tobi, Tor. Taktik aufgegangen.', 'Tobi trifft im Schlaf.', 'So einfach ist Fussball.'],
    fehl: ['Der steht nur zur Zierde da.', 'Plan B wäre auch Tobi gewesen.', 'Der Ball ist weg. Für immer.', 'Falscher Mann, richtige Idee.'],
    wegi: ['Wegi nimmt die Ferse. Daneben.', 'Wegi probiert es elegant. Leider.'],
    aus: ['Ins Aus. Tobi schaut traurig.', 'Der Ball liegt jetzt beim Wirt.'],
  };
  let A;
  const BX = 90, BY = () => H - 44, OBEN = 96, UNTEN = () => H - 96;
  function aufstellung(){
    const n = 3 + Math.min(3, Math.floor(A.tore / 3)), tempo = Math.min(58, 24 + A.tore * 2.2);
    A.sp = [];
    for (let i = 0; i <= n; i++){
      const w = rnd(0, 6.28);
      A.sp.push({ x: rnd(20, W - 20), y: rnd(OBEN, UNTEN()), vx: Math.cos(w) * tempo, vy: Math.sin(w) * tempo * .6, tobi: i === 0, wegi: i === 1 });
    }
  }
  function neuerBall(){ A.ball = { x: BX, y: BY(), vx: 0, vy: 0 }; A.ph = 'ziel'; }
  function pause(kopf, zeile, ok, dauer){ A.ph = 'pause'; A.rt = dauer; A.ok = ok; S.msg = { kopf, zeilen: umbruch(zeile, 26) }; }
  registriere({
    id: 'tobi', name: 'Alles zu Tobi', titel: ['Alles zu', 'Tobi'],
    hilfe: ['Tippe dorthin, wohin der', 'Pass gehen soll.', 'Nur Tobi trifft.', 'Fehlpass kostet 3 Sekunden.'],
    figur: { blick: 'vorn', arme: 'hoch', mund: 'froh', haar: '#2b2b2b' },
    deko: (x, y) => { px(x + 28, y + 3, 28, 1, GELB); px(x + 28, y + 3, 1, 30, GELB); px(x + 55, y + 3, 1, 30, GELB); },
    info: { key: 'rbarcade-tobi-best', titel: 'Abpfiff',
      raenge: [[20, 'Spielmacher', 'Tobi bedankt sich mit einer Runde.'], [13, 'Vorlagenkönig', 'Plan A, B und C beherrscht.'],
               [7, 'Wasserträger', 'Der Ball kommt meistens an.'], [3, 'Mitläufer', 'Tobi musste sich die Bälle selber holen.'],
               [1, 'Ein Pass', 'Einer kam an. Tobi hat ihn gemacht.'], [0, 'Ohne Tobi', 'Kein Pass zu Tobi. Also verloren.']],
      wort: n => n === 1 ? 'Tor von Tobi' : 'Tore von Tobi',
      teil: n => `Alles zu Tobi: ${n} ${n === 1 ? 'Vorlage' : 'Vorlagen'}, Tobi trifft immer` },
    punkte: () => A.tore, dbg: () => A,
    hintergrund: () => { T.x = 90; T.w = 60; feld(); tor(); },
    neu(){ T.x = 90; T.w = 60; A = { zeit: 45, tore: 0, sp: [], ball: null, ph: 'ziel', rt: 0, ok: false, tick: 99, schuss: 0 }; aufstellung(); neuerBall(); },
    tipp(p){
      if (A.ph === 'pause'){ if (A.rt < .7) A.rt = .05; return; }
      if (A.ph !== 'ziel' || !p || p.y > BY() - 8) return;
      const dx = p.x - A.ball.x, dy = p.y - A.ball.y, l = Math.hypot(dx, dy) || 1;
      A.ball.vx = dx / l * 250; A.ball.vy = dy / l * 250; A.ph = 'pass'; snd.kick();
    },
    taste(){},
    update(dt){
      A.zeit -= dt;
      if (A.zeit <= 0){ A.zeit = 0; S.msg = null; ende(); return; }
      const sek = Math.ceil(A.zeit);
      if (sek <= 5 && sek < A.tick){ A.tick = sek; pieps(990, 0, .05, .04); }
      for (const s of A.sp){
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < 14 || s.x > W - 14){ s.vx *= -1; s.x = clamp(s.x, 14, W - 14); }
        if (s.y < OBEN || s.y > UNTEN()){ s.vy *= -1; s.y = clamp(s.y, OBEN, UNTEN()); }
      }
      const b = A.ball;
      if (A.ph === 'pass'){
        b.x += b.vx * dt; b.y += b.vy * dt;
        const s = A.sp.find(q => Math.hypot(q.x - b.x, q.y - 9 - b.y) < 11);
        if (s && s.tobi){ A.ph = 'schuss'; A.schuss = 0; A.sx = b.x; A.sy = b.y; snd.kick(); }
        else if (s){
          A.zeit -= 3; S.beben = .25; snd.fehler(); b.vx = (b.x < W / 2 ? -1 : 1) * 120; b.vy = 60;
          pause('Fehlpass!', wahl(s.wegi ? SPR.wegi : SPR.fehl), false, 1.3);
        } else if (b.y < TY + 2 || b.x < 2 || b.x > W - 2){
          A.zeit -= 2; snd.fehler(); pause('Ins Aus!', wahl(SPR.aus), false, 1.2);
        }
      } else if (A.ph === 'schuss'){
        A.schuss += dt / .3;
        b.x = lerp(A.sx, 90, Math.min(1, A.schuss)); b.y = lerp(A.sy, TY - 9, Math.min(1, A.schuss));
        if (A.schuss >= 1){
          A.tore++; S.netz = S.t; S.blitz = .06; konfetti(90, TY - 6, 30); snd.tor();
          pause('Tor!', wahl(SPR.tor), true, 1.0);
        }
      } else if (A.ph === 'pause'){
        if (!A.ok){ b.x += b.vx * dt; b.y += b.vy * dt; }
        A.rt -= dt;
        if (A.rt <= 0){ S.msg = null; if (A.ok && A.tore % 3 === 0) aufstellung(); neuerBall(); }
      }
    },
    zeichne(){
      feld(); tor();
      const b = A.ball, tobi = A.sp[0];
      if (A.tore < 2 && A.ph === 'ziel') for (let i = 1; i <= 12; i++) px(lerp(b.x, tobi.x, i / 12), lerp(b.y, tobi.y - 9, i / 12), 1, 1, GELB);
      for (const s of A.sp.slice().sort((p, q) => p.y - q.y)){
        figur(s.x, s.y, { blick: 'vorn', bein: 1 + Math.floor(S.t * 8 + s.x) % 2, haar: s.tobi ? '#2b2b2b' : s.wegi ? '#6b4a2b' : '#8d5524', mund: s.tobi ? 'froh' : '' });
        if (s.tobi){ px(s.x - 13, s.y - 37, 26, 11, GELB); text('Tobi', s.x, s.y - 35, 1, SCHWARZ, 'c'); }
        else if (s.wegi) text('Wegi', s.x, s.y + 3, 1, WEISS, 'c');
      }
      if (b.y > -10) ball(b.x, b.y, A.ph === 'schuss' && A.schuss > .5);
      const sek = Math.ceil(A.zeit);
      kopfzeile('Tore', pad3(A.tore), '0:' + String(sek).padStart(2, '0'));
      if (A.tore < 1 && A.ph === 'ziel'){ px(16, H - 22, W - 32, 15, SCHWARZ); text('Tippen = Pass dorthin', W / 2, H - 18, 1, GELB, 'c'); }
      if (S.msg && A.ph === 'pause' && A.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, A.ok ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();

/* ------------------------------ Aura-Einlauf ------------------------------ */
(() => {
  let U;
  const BOX = 34, LY = () => H - 60;
  const ANZUG = { hemd: '#111', aermel: '#111', haar: '#2b2b2b' };
  function szene(){
    px(0, 0, W, H, '#101820');
    px(0, 19, 46, H, '#1c2733'); px(W - 46, 19, 46, H, '#1c2733');
    px(46, 19, W - 92, 60, '#2e7d32'); px(46, 77, W - 92, 2, WEISS);
    for (let i = 0; i < 10; i++) px(i % 2 ? 6 + (i * 13) % 34 : W - 40 + (i * 11) % 34, 34 + i * 19, 3, 3, GELB);
  }
  function fehltritt(wort){
    U.leben--; U.kombi = 0; U.fb = wort; U.fbT = S.t; S.beben = .2; snd.fehler();
    if (U.leben <= 0){
      U.ph = 'anpfiff'; U.rt = 2.3; U.marken = [];
      S.msg = { kopf: 'Anpfiff!', zeilen: umbruch('Die Aura fällt sofort auf 2. Wie jedes Jahr.', 26) };
      pieps(2000, .2, .5, .05, 1900);
    }
  }
  function schlag(seite){
    if (U.ph !== 'lauf') return;
    const m = U.marken.filter(q => !q.weg && Math.abs(q.x - BOX) < 17).sort((a, b) => Math.abs(a.x - BOX) - Math.abs(b.x - BOX))[0];
    if (!m) return fehltritt('Zu früh!');
    if (m.s !== seite) return fehltritt('Falscher Fuss!');
    const d = Math.abs(m.x - BOX), mult = 1 + Math.floor(U.kombi / 8);
    m.weg = true; U.kombi++; U.schritt++;
    U.aura += (d < 6 ? 20 : 10) * mult; U.fb = d < 6 ? 'Perfekt!' : 'Gut'; U.fbT = S.t;
    pieps(seite === 'L' ? 523 : 659, 0, .07, .05);
    if (U.kombi % 8 === 0){ pieps(1047, .05, .12, .04); konfetti(W / 2, H * .45, 16); }
  }
  registriere({
    id: 'aura', name: 'Aura-Einlauf', titel: ['Aura-', 'Einlauf'],
    hilfe: ['Links oder rechts tippen,', 'wenn das Feld im Rahmen ist.', 'Im Takt bleiben.', 'Drei Stolperer = Anpfiff.'],
    figur: Object.assign({ blick: 'vorn' }, ANZUG),
    deko: (x, y) => { px(x + 41, y + 17, 2, 6, '#d32f2f'); px(x + 28, y + 3, 28, 1, GELB); px(x + 28, y + 3, 1, 30, GELB); px(x + 55, y + 3, 1, 30, GELB); },
    info: { key: 'rbarcade-aura-best', titel: 'Anpfiff',
      raenge: [[5000, 'Lichtgestalt', 'Die Aura ist vom Mond aus sichtbar.'], [2500, 'Laufsteg-Profi', 'Der Anzug sitzt, der Blick auch.'],
               [1200, 'Auftritt gelungen', 'Bis zum Anpfiff sah es gut aus.'], [500, 'Mitläufer', 'Der Anzug war geliehen.'],
               [100, 'Stolperer', 'Über die eigene Krawatte gefallen.'], [0, 'Keine Aura', 'Du wurdest für den Platzwart gehalten.']],
      wort: () => 'Aura beim Einlaufen',
      teil: n => `Aura-Einlauf: ${n} Aura beim Einlaufen, nach dem Anpfiff nur noch 2` },
    punkte: () => U.aura, dbg: () => U,
    hintergrund: szene,
    neu(){ U = { aura: 0, kombi: 0, leben: 3, marken: [], naechst: 1, t: 0, schritt: 0, ph: 'lauf', rt: 0, fb: '', fbT: -9 }; },
    tipp(p){ if (p) schlag(p.x < W / 2 ? 'L' : 'R'); },
    taste(k, unten){ if (!unten) return; if (k === 'ArrowLeft') schlag('L'); else if (k === 'ArrowRight') schlag('R'); },
    update(dt){
      if (U.ph === 'anpfiff'){ U.rt -= dt; if (U.rt <= 0){ S.msg = null; ende(); } return; }
      U.t += dt;
      const tempo = Math.min(140, 66 + U.t * 1.3), takt = Math.max(.34, .66 - U.t * .005);
      U.naechst -= dt;
      if (U.naechst <= 0){ U.marken.push({ x: W + 12, s: Math.random() < .5 ? 'L' : 'R', weg: false }); U.naechst = takt; }
      for (const m of U.marken){
        m.x -= tempo * dt;
        if (!m.weg && m.x < BOX - 18){ m.weg = true; fehltritt('Verpasst!'); if (U.ph !== 'lauf') return; }
      }
      U.marken = U.marken.filter(m => !m.weg && m.x > -20);
    },
    zeichne(){
      szene();
      const my = Math.round(H * .56), mult = 1 + Math.floor(U.kombi / 8), puls = Math.floor(S.t * 6) % 2;
      for (let i = 0; i < Math.min(4, mult); i++){
        const r = 30 + i * 8 + puls * 2; g.strokeStyle = i % 2 ? WEISS : GELB; g.lineWidth = 1;
        g.strokeRect(W / 2 - r + .5, my - 54 - i * 6 + .5, r * 2, 60 + i * 10);
      }
      const bein = U.ph === 'lauf' ? 1 + U.schritt % 2 : 0;
      gross(W / 2 - 26, my - 4, Object.assign({ blick: 'vorn', bein }, ANZUG), 1.6);
      gross(W / 2 + 26, my - 4, Object.assign({ blick: 'vorn', bein: bein ? 3 - bein : 0 }, ANZUG), 1.6);
      gross(W / 2, my, Object.assign({ blick: 'vorn', bein }, ANZUG), 2.2);
      px(W / 2 - 1, my - 38, 3, 12, '#d32f2f');
      const ly = LY();
      px(0, ly - 17, W, 34, SCHWARZ); px(0, ly - 18, W, 1, GELB);
      g.strokeStyle = WEISS; g.lineWidth = 2; g.strokeRect(BOX - 13, ly - 13, 26, 26);
      for (const m of U.marken){ px(m.x - 10, ly - 10, 20, 20, m.s === 'L' ? WEISS : GELB); text(m.s, m.x, ly - 3, 1, SCHWARZ, 'c'); }
      if (S.t - U.fbT < .45) text(U.fb, BOX + 22, ly - 30, 1, U.fb === 'Perfekt!' || U.fb === 'Gut' ? GELB : '#ff8a80');
      px(0, ly + 17, W / 2 - 1, H, '#2a2a2a'); px(W / 2 + 1, ly + 17, W / 2, H, '#3a3300');
      text('< Links', W / 4, ly + 28, 1, WEISS, 'c'); text('Rechts >', W * .75, ly + 28, 1, GELB, 'c');
      kopfzeile('Aura', String(U.aura), U.leben);
      if (mult > 1) text('Kombi x' + mult, W - 4, 23, 1, GELB, 'r');
      if (S.msg && U.ph === 'anpfiff') kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();
