/* RB ARCADE – Der Legionär (Bensch). Jause holen, solange die Kabelrolle noch da ist. Siehe ENTWICKLER.md */
(() => {
  const SPR = {
    jause: ['Leberkässemmel', 'Wurstsemmel', 'Extrawurst', 'Gurkerl', 'Speckbrot', 'Käsekrainer', 'Leberkäs warm',
            'Schnitzelsemmel', 'Almdudler', 'Topfengolatsche', 'Senf extra', 'Pfefferoni'],
    knapp: ['Knapp! Der pfeift ganz unschuldig.', 'Der schaut sich nur die Kabel an.', 'Rein zufällig da, sagt er.',
            'Der war schon fast dran.', 'Zu nah. Viel zu nah.', 'Der tut so, als wär er ein Zaun.'],
    hunger: ['Magen knurrt! Kurz schauen.', 'Der Leberkäs ruft.', 'Hunger! Er dreht sich um.', 'Ohne Jause kein Profi.'],
  };
  /* Wer war es? Jedes Mal ein anderer. [Satz, Zusatz] */
  const TAETER = [
    ['der Ferscherlkönig', 'Mit der Ferse weggekickt.'],
    ['die Lebensversicherung', 'Wer sonst. Er macht eh alles.'],
    ['der Coach Miniskus', 'Trotz Knie. Respekt.'],
    ['der Dauerbrenner', 'Für den nächsten Kachelofen.'],
    ['der Bobo-Baumeister', 'Upcycling, sagt er.'],
    ['der Polizzen-Imker', 'Ist eh versichert.'],
    ['der Hauptmieter', 'Hängt jetzt in der WG.'],
    ['der Slow-Capone', 'Ganz gemütlich.'],
    ['der stille Admin', 'Hat nichts dazu gesagt.'],
    ['der Rutenhalter', 'Als neue Angelschnur.'],
    ['das Inventar', 'War eh schon da.'],
    ['der Scheiben-Sheriff', 'Mit Vollgas.'],
    ['Kevin', 'Wer auch immer das ist.'],
  ];
  /* Seit der JHV 2026 (kurzfristig nach Graz einberufen) bekommt er es bei jedem Spiel zu spüren. */
  const ANZAHL = 12;                           // so viele Haken hat die Mannschaft auf der Anwesenheitsliste (ohne Namen)
  const GRUPPE = ['Schad, dass du nicht da warst.', 'Es gab Schnitzel. Deins haben wir geteilt.', 'Wir haben ein Lied über dich gesungen.',
    'Dein Bier hat das Inventar getrunken.', 'Sogar Kevin war da. Du nicht.', 'Wie war es in Graz?', 'Auf deinem Sessel sass der Elefant.',
    'Leiwand wars. Danke der Nachfrage.', 'Am Foto sind alle drauf. Fast alle.', 'Nächstes Jahr holen wir dich ab.', 'Du hast die Sendung verpasst.',
    'Tobi hat für dich mitgetrunken.', 'Deine Runde steht noch aus.'];
  const GRUSS = ['Die Gruppe wünscht dir einen leiwanden Abend.', 'In Graz wäre das nicht passiert.', 'Die Rolle wurde nach Graz einberufen.'];
  const T_HAKEN = .25, D_HAKEN = .11, T_STEMPEL = 2.0;
  let nochmal = false;                         // "Nochmal" vom Abpfiff: dann ohne Liste
  const BALKEN = 1.15;                         // Sekunden pro Jause
  const RX = 90, RY = () => Math.round(H * .53);   // Kabelrolle (Mitte)
  const BENSCH = { hemd: '#263f8a', aermel: '#f57c00', haar: '#3b2a1a' };
  let Z, letzter = -1;

  function scheibe(cx, cy, r, c){ for (let dy = -r; dy <= r; dy++){ const w = Math.round(Math.sqrt(r * r - dy * dy)); px(cx - w, cy + dy, w * 2 + 1, 1, c); } }
  function rolle(x, y){
    px(x - 8, y + 8, 17, 2, 'rgba(0,0,0,.3)');
    scheibe(x, y, 8, '#3a3a3a'); scheibe(x, y, 7, '#111'); scheibe(x, y, 5, '#262626'); scheibe(x, y, 4, '#111');
    scheibe(x, y, 2, '#9e9e9e'); px(x, y, 1, 1, '#555'); px(x - 5, y - 6, 3, 1, '#666');
    px(x + 5, y + 5, 6, 1, '#111'); px(x + 10, y + 3, 3, 4, '#f57c00'); px(x + 13, y + 4, 1, 1, '#bdbdbd'); px(x + 13, y + 6, 1, 1, '#bdbdbd');
  }
  function szene(ry){
    px(0, 0, W, H, '#8ec9f0');
    px(22, 30, 16, 4, WEISS); px(26, 27, 9, 3, WEISS); px(128, 40, 20, 4, WEISS); px(133, 37, 10, 3, WEISS);
    for (let y = ry - 86, i = 0; y < H; y += 20, i++) px(0, y, W, 20, i % 2 ? '#43a047' : '#388e3c');
    px(0, ry - 92, W, 6, '#eeeeee'); for (let x = 4; x < W; x += 24) px(x, ry - 92, 12, 6, '#d32f2f');
    // Jausenstand
    figur(124, ry - 49, { blick: 'vorn', hemd: WEISS, aermel: WEISS, haar: '#9e9e9e', mund: 'froh' });
    px(30, ry - 104, 3, 44, '#6d4c41'); px(147, ry - 104, 3, 44, '#6d4c41');
    for (let i = 0; i < 12; i++){ const c = i % 2 ? WEISS : '#d32f2f'; px(24 + i * 11, ry - 110, 11, 13, c); px(25 + i * 11, ry - 97, 9, 2, c); }
    px(26, ry - 64, 128, 4, '#a1887f'); px(28, ry - 60, 124, 26, '#795548'); px(28, ry - 60, 124, 2, '#5d4037'); px(28, ry - 44, 124, 1, '#6d4c41');
    px(56, ry - 57, 68, 13, '#ffe0b2'); text('Leberkäs', 90, ry - 54, 1, '#5d4037', 'c');
    px(36, ry - 71, 26, 7, '#c9765a'); px(36, ry - 71, 26, 2, '#8d4a2f'); px(48, ry - 71, 1, 7, '#e8a48a');
    for (let i = 0; i < 3; i++){ const sx = 68 + i * 9; px(sx, ry - 69, 8, 5, '#d9a441'); px(sx + 1, ry - 70, 6, 1, '#d9a441'); px(sx + 2, ry - 68, 4, 1, '#f3d27a'); }
    px(102, ry - 73, 4, 9, GELB); px(103, ry - 75, 2, 2, '#d32f2f');
    px(136, ry - 74, 4, 10, '#2e7d32'); px(137, ry - 77, 2, 3, '#2e7d32');
  }
  function blase(s, x, y){ const w = tw(s) + 6; px(x, y, w, 11, WEISS); px(x + 2, y + 11, 3, 2, WEISS); text(s, x + 3, y + 2, 1, SCHWARZ); }
  function note(x, y){ px(x, y, 2, 2, WEISS); px(x + 1, y - 4, 1, 4, WEISS); px(x + 2, y - 4, 2, 1, WEISS); }
  function lage(d, ry){ return { x: RX + d.ux * d.d, y: ry + d.uy * d.d }; }
  /* Maskierter Dieb ohne Rundenzustand (auch fürs Intro). x = Mitte, y = Füße */
  function diebFigur(rx, y, o){
    const { blick, kopf = 0, spiegel } = o;
    if (spiegel){ g.save(); g.translate(rx * 2, 0); g.scale(-1, 1); }
    figur(rx, y, { blick, bein: o.bein || 0, kopf, hemd: '#37474f', aermel: '#212121', haar: o.haar || '#2b2b2b', arme: o.traegt ? 'hoch' : '' });
    const ky = Math.round(y) - 25 + kopf;
    px(rx - 4, ky - 1, 8, 3, '#212121');
    if (blick !== 'hinten') px(rx - 4, ky + 2, 8, 2, SCHWARZ);
    if (blick === 'vorn'){ px(rx - 2, ky + 3, 1, 1, WEISS); px(rx + 1, ky + 3, 1, 1, WEISS); if (o.pfeift) px(rx - 1, ky + 5, 2, 2, '#5a2a12'); }
    else if (blick === 'seite') px(rx + 2, ky + 3, 1, 1, WEISS);
    else px(rx - 4, ky + 2, 8, 1, SCHWARZ);
    if (spiegel) g.restore();
    if (o.traegt) rolle(rx, Math.round(y) - 32);
  }
  function dieb(d, ry){
    const { x, y } = lage(d, ry), flieht = d === Z.dieb && Z.ph === 'klau';
    const steht = !flieht && (Z.ph !== 'spiel' || !Z.weg);
    let blick = 'vorn', spiegel = false;
    const quer = Math.abs(d.ux) > Math.abs(d.uy) * .8;
    if (flieht){ if (quer){ blick = 'seite'; spiegel = d.ux < 0; } }
    else if (!steht){ if (quer){ blick = 'seite'; spiegel = d.ux > 0; } else blick = 'hinten'; }
    const geht = flieht || !steht || (Z.ph === 'spiel' && d.frz > .4 && d.d < d.d0);
    const bein = geht ? 1 + Math.floor(S.t * (flieht ? 14 : steht ? 4 : 8) + d.ph) % 2 : 0;
    const kopf = steht ? 0 : 1, rx = Math.round(x);
    diebFigur(rx, y, { blick, bein, kopf, spiegel, haar: d.haar, traegt: flieht, pfeift: steht });
    if (steht && Z.ph === 'spiel') note(rx + 6, Math.round(y) - 30 - Math.floor((S.t * 12 + d.ph * 5) % 10));
  }
  function balken(x, y, w, p, c){ px(x, y, w, 7, '#333'); px(x + 1, y + 1, Math.round((w - 2) * clamp(p, 0, 1)), 5, c); }
  function ansage(s){ Z.ansage = { zeilen: umbruch(s, 26).slice(0, 2), t: 1.6 }; }
  function spawn(){
    const ry = RY(), seite = Z.diebe.length === 0 ? wahl(['l', 'r']) : wahl(['l', 'r', 'u']);
    let sx, sy;
    if (seite === 'l'){ sx = -8; sy = rnd(ry - 6, H - 34); }
    else if (seite === 'r'){ sx = W + 8; sy = rnd(ry - 6, H - 34); }
    else { sx = rnd(16, W - 36); sy = H + 4; }
    const dx = sx - RX, dy = sy - ry, l = Math.hypot(dx, dy);
    Z.diebe.push({ ux: dx / l, uy: dy / l, d: l, d0: l, v: rnd(.8, 1.25), frz: 9, ph: rnd(0, 6), haar: wahl(HAARE) });
  }
  function umdrehen(){
    Z.dreh = Math.min(1.1, .35 + Z.zeit * .02); Z.umT = 0;
    if (Z.diebe.length){ pieps(1500, 0, .12, .025, 1900, 'sine'); pieps(1900, .16, .18, .025, 1300, 'sine'); }
    const nah = Math.min(999, ...Z.diebe.map(d => d.d));
    if (nah < 30){ ansage(wahl(SPR.knapp)); S.beben = .15; }
  }
  function klau(d){
    Z.ph = 'klau'; Z.pt = 0; Z.dieb = d; Z.halt = false; Z.ansage = null; Z.schwebe = [];
    let i; do i = Math.floor(Math.random() * TAETER.length); while (i === letzter); letzter = i;
    Z.taeter = TAETER[i]; Z.nachricht = null;
    S.beben = .4; snd.fehler();
  }

  registriere({
    id: 'legionaer', name: 'Der Legionär', titel: ['Der', 'Legionär'],
    hilfe: ['Finger halten = Jause holen', 'Loslassen = umdrehen.', 'Dann erstarren die Diebe.', 'Rolle weg = aus.'],
    figur: Object.assign({ blick: 'vorn' }, BENSCH),
    deko: (x, y) => { rolle(x + 64, y + 22); px(x + 12, y + 25, 8, 5, '#d9a441'); px(x + 13, y + 24, 6, 1, '#d9a441'); },
    info: { key: 'rbarcade-legionaer-best', titel: 'Gstohln!', neu: () => { nochmal = true; starte(PLUG.legionaer); },
      raenge: [[25, 'Der Legionär', 'Volle Jause, Rolle bewacht. So geht Kampfmannschaft.'],
               [18, 'Meisterbetrieb', 'Satt und fast ordentlich. Fast.'],
               [12, 'Geselle', 'Die Semmeln waren es wert. Die Rolle nicht.'],
               [6, 'Lehrbub', 'Jause gut, Kabel weg. Das lernst du noch.'],
               [1, 'Wackelkontakt', 'Eine Semmel gegen eine Rolle. Schlechter Tausch.'],
               [0, 'Kurzschluss', 'Keine Jause. Kabel trotzdem weg.']],
      wort: n => n === 1 ? 'Jause geholt' : 'Jausen geholt',
      teil: n => `Der Legionär: ${n} ${n === 1 ? 'Jause' : 'Jausen'} geholt, dann Kabel gstohln` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => { const ry = RY(); szene(ry); rolle(RX, ry); gross(RX, ry - 14, Object.assign({ blick: 'hinten', arme: 'hoch' }, BENSCH), 2); },
    introDauer: 2.4,
    intro(u){
      const ry = RY(), weg = u >= 1.5;
      szene(ry);
      // Dieb: schleicht von links zur Rolle, schnappt sie, rennt zurück
      let dx = -12, traegt = false, spiegel = false, bein = 0;
      if (u < .8){ dx = lerp(-12, RX - 12, u / .8); bein = 1 + Math.floor(u * 8) % 2; }
      else if (u < .95) dx = RX - 12;
      else if (u < 1.45){ dx = lerp(RX - 12, -24, (u - .95) / .5); traegt = true; spiegel = true; bein = 1 + Math.floor(u * 14) % 2; }
      if (u < .87) rolle(RX, ry); else scheibe(RX, ry, 8, 'rgba(0,0,0,.14)');
      const bensch = () => {
        const o = Object.assign({}, BENSCH);
        if (weg){ o.blick = 'vorn'; o.arme = u < 1.8 ? 'breit' : ''; o.mund = 'traurig'; }
        else { o.blick = 'hinten'; o.arme = 'hoch'; o.kopf = Math.floor(u * 6) % 2; }
        gross(RX, ry - 14, o, 2);
      };
      const dieb = () => { if (u < 1.45) diebFigur(Math.round(dx), ry + 2, { blick: 'seite', bein, kopf: 1, spiegel, traegt }); };
      bensch(); dieb();
      if (!weg && u > .2) blase('Mmh!', RX + 14, ry - 76);
      if (weg){ blase('?', RX + 16, ry - 74); if (u > 1.9) blase('?', RX - 26, ry - 70); }
      if (introKreuzt(.25) || introKreuzt(.55)) pieps(330, 0, .05, .04);
      if (introKreuzt(.87)) pieps(1500, 0, .12, .025, 1900, 'sine');
      if (introKreuzt(1.5)) snd.fehler();
    },
    neu(){
      /* Die Liste entscheidet: Bei einem Drittel der Starts aus dem Menü fehlt er (entschuldigt, Graz), dann wird nicht gespielt.
         Nie zweimal hintereinander. Mit #graz in der Adresse fehlt er bei jedem zweiten Start. */
      const fehlt = !nochmal && !grazZuletzt && (location.hash === '#graz' || Math.random() < GRAZ_CHANCE);
      if (!nochmal) grazZuletzt = fehlt;
      Z = { fehlt, punkte: 0, zeit: 0, halt: false, weg: false, dreh: 0, haltT: 0, balken: 0, magen: 1, zwang: 0,
            diebe: [], spawnT: 1.2, ph: nochmal ? 'spiel' : 'liste', lt: 0, pt: 0, umT: 9, taeter: null, dieb: null, schwebe: [], ansage: null,
            nachricht: null, nachT: rnd(6, 9), gruppe: misch(GRUPPE.slice()) };
      nochmal = false;
    },
    tipp(){
      if (Z.ph === 'liste'){
        if (Z.lt < T_STEMPEL) Z.lt = T_STEMPEL - .001;
        else if (Z.lt > T_STEMPEL + .4){ if (Z.fehlt) starte(PLUG.graz); else Z.ph = 'spiel'; }
        return;
      }
      if (Z.ph === 'aufdeck'){ if (Z.pt > 1) Z.pt = 99; return; }
      if (Z.ph === 'spiel') Z.halt = true;
    },
    los(){ Z.halt = false; },
    update(dt){
      for (const s of Z.schwebe){ s.y -= 16 * dt; s.t -= dt; }
      Z.schwebe = Z.schwebe.filter(s => s.t > 0);
      if (Z.ansage && (Z.ansage.t -= dt) <= 0) Z.ansage = null;
      if (Z.nachricht && (Z.nachricht.t -= dt) <= 0) Z.nachricht = null;
      const ry = RY();
      if (Z.ph === 'liste'){
        const vor = Z.lt; Z.lt += dt;
        const kreuzt = z => vor < z && Z.lt >= z;
        for (let i = 0; i < ANZAHL; i++) if (kreuzt(T_HAKEN + i * D_HAKEN)) pieps(1100 + i * 30, 0, .02, .03);
        if (kreuzt(T_STEMPEL)){
          if (Z.fehlt){ pieps(120, 0, .2, .09, 55, 'square'); S.beben = .3; }
          else { pieps(784, 0, .07, .05); pieps(1175, .08, .14, .05); }
        }
        if (Z.lt >= T_STEMPEL + (Z.fehlt ? 1.7 : 1.1)){ if (Z.fehlt) starte(PLUG.graz); else Z.ph = 'spiel'; }
        return;
      }
      if (Z.ph === 'klau'){
        Z.pt += dt; Z.dieb.d += 120 * dt;
        if (Z.pt > 1.9){
          Z.ph = 'aufdeck'; Z.pt = 0; snd.klingel();
          S.msg = { kopf: 'Der Täter', zeilen: umbruch(`Es war ${Z.taeter[0]}. ${Z.taeter[1]}`, 26).concat([''], umbruch(wahl(GRUSS), 26)) };
        }
        return;
      }
      if (Z.ph === 'aufdeck'){
        Z.pt += dt;
        if (Z.pt > 3.4){ Z.ph = 'aus'; S.msg = null; ende(); }
        return;
      }
      if (Z.ph !== 'spiel') return;
      Z.zeit += dt;
      if (Z.dreh > 0) Z.dreh -= dt;
      if (Z.zwang > 0) Z.zwang -= dt;
      const weg = (Z.halt && Z.dreh <= 0) || Z.zwang > 0;
      if (Z.weg && !weg) umdrehen();
      if (!Z.weg && weg) Z.haltT = 0;
      Z.weg = weg; Z.umT += dt;
      if (weg){
        Z.haltT += dt;
        if (Z.halt){
          Z.balken += dt / BALKEN; Z.magen = Math.min(1, Z.magen + dt * .45);
          if (Z.balken >= 1){
            Z.balken -= 1; Z.punkte++; Z.magen = Math.min(1, Z.magen + .2);
            Z.schwebe.push({ s: '+1 ' + wahl(SPR.jause), x: RX, y: ry - 80, t: 1.1 });
            pieps(523, 0, .06, .05); pieps(784, .07, .08, .05);
          }
        }
      } else {
        Z.magen -= dt / Math.max(3, 6.5 - Z.zeit * .08);
        if (Z.magen <= 0){ Z.magen = .45; Z.zwang = .9; ansage(wahl(SPR.hunger)); pieps(110, 0, .25, .06, 70, 'sawtooth'); }
      }
      Z.nachT -= dt;
      if (Z.nachT <= 0){
        Z.nachT = rnd(9, 14); if (!Z.gruppe.length) Z.gruppe = misch(GRUPPE.slice());
        Z.nachricht = { zeilen: umbruch(Z.gruppe.pop(), 26).slice(0, 2), t: 3.6, d: 3.6 };
        pieps(988, 0, .05, .03, 0, 'sine'); pieps(1319, .07, .09, .03, 0, 'sine');
      }
      Z.spawnT -= dt;
      if (Z.spawnT <= 0 && Z.diebe.length < Math.min(6, 1 + Math.floor(Z.zeit / 7))){
        spawn(); Z.spawnT = Math.max(.8, 2.6 - Z.zeit * .05) * rnd(.8, 1.2);
      }
      const tempo = Math.min(48, 11 + Z.zeit * .8) * (1 + Math.min(.5, Z.haltT * .1));
      for (const d of Z.diebe){
        if (weg){ d.frz = 0; d.d -= tempo * d.v * dt; }
        else { d.frz += dt; if (d.frz > .4) d.d = Math.min(d.d0, d.d + 20 * dt); }
        if (d.d < 9){ d.d = 9; klau(d); return; }
      }
    },
    zeichne(){
      const ry = RY();
      szene(ry);
      const obj = [];
      const o = Object.assign({}, BENSCH);
      if (Z.ph === 'liste'){
        const fix = Z.lt >= T_STEMPEL; o.blick = 'vorn';
        if (fix && Z.fehlt){ o.mund = 'traurig'; o.kopf = 2; } else if (fix){ o.mund = 'froh'; o.arme = 'hoch'; }
      }
      else if (Z.ph !== 'spiel'){ o.blick = 'vorn'; o.arme = 'breit'; o.mund = 'traurig'; }
      else if (Z.weg){ o.blick = 'hinten'; o.arme = Z.halt ? 'hoch' : ''; o.kopf = Z.halt ? Math.floor(S.t * 6) % 2 : 0; }
      else { o.blick = 'vorn'; o.arme = Z.umT < .35 ? 'breit' : ''; }
      obj.push({ y: ry - 14, f: () => gross(RX, ry - 14, o, 2) });
      if (Z.ph === 'spiel' || Z.ph === 'liste') obj.push({ y: ry + 8, f: () => rolle(RX, ry) });
      for (const d of Z.diebe) if (d !== Z.dieb || Z.ph === 'klau') obj.push({ y: lage(d, ry).y, f: () => dieb(d, ry) });
      obj.sort((a, b) => a.y - b.y).forEach(q => q.f());
      if (Z.ph === 'spiel' && !Z.weg && Z.umT < .6) blase('He!', RX + 14, ry - 76);
      else if (Z.ph === 'spiel' && !Z.weg && Z.halt && Z.dreh > 0) blase('...', RX + 14, ry - 76);
      else if (Z.ph !== 'spiel' && Z.ph !== 'liste') blase('Hallo?!', RX + 14, ry - 76);
      for (const s of Z.schwebe){ const w = tw(s.s) + 4; px(s.x - w / 2, s.y - 2, w, 11, 'rgba(0,0,0,.6)'); text(s.s, s.x, s.y, 1, GELB, 'c'); }
      if (Z.nachricht && Z.ph === 'spiel'){    // Nachricht aus der Gruppe, rutscht unter der Kopfzeile heraus
        const n = Z.nachricht, h = 14 + n.zeilen.length * 9, y = Math.round(lerp(34 - h, 34, fall((n.d - n.t) / .25)));
        px(6, y, W - 12, h, '#1f2c33'); px(6, y, 3, h, '#25d366');
        text('RB-Gruppe', 13, y + 3, 1, '#25d366'); n.zeilen.forEach((l, i) => text(l, 13, y + 12 + i * 9, 1, WEISS));
      }
      kopfzeile('Jause', pad3(Z.punkte), '');
      px(0, 19, W, 13, 'rgba(0,0,0,.6)');
      const leer = Z.magen < .3, blink = Math.floor(S.t * 6) % 2;
      text('Semmel', 4, 22, 1, WEISS); balken(42, 22, 46, Z.balken, '#e0875f');
      text('Magen', 96, 22, 1, leer && blink ? '#ff5252' : WEISS); balken(128, 22, 48, Z.magen, leer ? '#ff5252' : GELB);
      if (Z.ph === 'spiel'){
        const by = H - 52;
        if (Z.ansage){ const n = Z.ansage.zeilen.length; px(8, by, W - 16, n * 9 + 6, SCHWARZ); Z.ansage.zeilen.forEach((l, i) => text(l, W / 2, by + 4 + i * 9, 1, GELB, 'c')); }
        else if (Z.punkte < 2){ px(16, by, W - 32, 15, SCHWARZ); text(Z.halt ? 'Loslassen = umdrehen' : 'Halten = Jause holen', W / 2, by + 4, 1, GELB, 'c'); }
      }
      if (Z.ph === 'liste'){                   // Anwesenheitsliste der JHV 2026, ohne Namen: zwölf Haken für die Mannschaft, dann der Legionär
        const t = Z.lt, y0 = Math.round(H * .46 - 62), rot = '#d32f2f', gruen = '#2e7d32', papier = '#fff8e1', mx = W / 2 - 1;
        const haken = (x, y) => { px(x, y + 2, 2, 2, gruen); px(x + 2, y + 4, 2, 2, gruen); px(x + 4, y + 2, 2, 2, gruen); px(x + 6, y, 2, 2, gruen); };
        const hinweis = (s2, f) => { const w = tw(s2) + 8; px(W / 2 - w / 2, y0 + 126, w, 12, SCHWARZ); text(s2, W / 2, y0 + 129, 1, f, 'c'); };
        px(0, 32, W, H - 32, 'rgba(0,0,0,.55)');
        px(12, y0 + 2, 158, 120, 'rgba(0,0,0,.5)'); px(10, y0, 158, 120, papier); px(10, y0, 158, 3, GELB);
        text('JHV 2026', mx, y0 + 7, 2, SCHWARZ, 'c'); text('Anwesenheitsliste', mx, y0 + 24, 1, '#6d4c41', 'c');
        px(16, y0 + 34, 146, 1, '#bcaaa4');
        const da = clamp(Math.floor((t - T_HAKEN) / D_HAKEN) + 1, 0, ANZAHL);
        text('Mannschaft', 18, y0 + 40, 1, SCHWARZ); text(da + ' von ' + ANZAHL, 161, y0 + 40, 1, SCHWARZ, 'r');
        for (let i = 0; i < ANZAHL; i++){
          const x = 17 + i * 12, y = y0 + 52;
          px(x, y, 11, 11, '#bcaaa4'); px(x + 1, y + 1, 9, 9, papier);
          if (i < da) haken(x + 1, y + 2);
        }
        px(16, y0 + 70, 146, 1, '#bcaaa4');
        text('Der Legionär', mx, y0 + 77, 1, SCHWARZ, 'c');
        if (t < T_STEMPEL){ if (da >= ANZAHL) text('.'.repeat(1 + Math.floor(t * 6) % 3), mx, y0 + 93, 1, SCHWARZ, 'c'); }
        else if (!Z.fehlt){
          haken(52, y0 + 93); text('Anwesend!', 96, y0 + 93, 1, gruen, 'c');
          if (t > T_STEMPEL + .4 && Math.floor(S.t * 3) % 2) hinweis('Tippen = Anpfiff', GELB);
        } else {
          const gr = t - T_STEMPEL < .1 ? 4 : 0;
          px(38 - gr, y0 + 87 - gr, 102 + gr * 2, 25 + gr * 2, rot); px(40 - gr, y0 + 89 - gr, 98 + gr * 2, 21 + gr * 2, papier);
          text('Entschuldigt', mx, y0 + 91, 1, rot, 'c'); text('(Graz)', mx, y0 + 100, 1, rot, 'c');
          if (t > T_STEMPEL + .4) hinweis('Heute kein Spiel', WEISS);
        }
      }
      if (Z.ph === 'klau' && Math.floor(S.t * 8) % 2){
        px(0, ry - 132, W, 56, 'rgba(0,0,0,.6)');
        text('Kabel', W / 2 + 2, ry - 126, 3, SCHWARZ, 'c'); text('Kabel', W / 2, ry - 128, 3, GELB, 'c');
        text('gstohln!', W / 2 + 2, ry - 101, 3, SCHWARZ, 'c'); text('gstohln!', W / 2, ry - 103, 3, GELB, 'c');
      }
      if (Z.ph === 'aufdeck' && S.msg){
        px(0, 0, W, H, 'rgba(0,0,0,.55)');
        kasten(S.msg.kopf, S.msg.zeilen, WEISS);
        const h = 28 + S.msg.zeilen.length * 9 + 5, unten = Math.round(H * .37 + h / 2);
        const fy = Math.min(H - 34, unten + 72), name = Z.taeter[0][0].toUpperCase() + Z.taeter[0].slice(1);
        gross(RX, fy, Object.assign({ blick: 'vorn', arme: 'hoch', mund: 'froh' }, aussehen(name)), 2);
        rolle(RX, fy - 60);
        const w = tw(name) + 6; px(RX - w / 2, fy + 3, w, 11, GELB); text(name, RX, fy + 5, 1, SCHWARZ, 'c');
      }
    },
  });

  /* ---- Abgehauen: Steht er auf der Anwesenheitsliste als entschuldigt (siehe neu()), läuft danach diese Szene:
     Er rennt aus dem Bild, gespielt wird nicht, es bleibt nur der Weg zurück ins Menü. Beim nächsten Start ist er sicher da. ---- */
  const GRAZ_CHANCE = .5;   // weil er nie zweimal hintereinander fehlt, ergibt das genau ein Drittel der Starts
  /* [sein Ruf, sein Abschied, Text auf der Tafel] */
  const GRAZ = [
    ['Ich muss nach Graz!', 'Leiwanden Abend noch!', 'Der Legionär wurde kurzfristig nach Graz einberufen. Er wünscht einen leiwanden Abend.'],
    ['Bin einberufen. Graz!', 'Viel Spass euch!', 'Schon wieder Graz, schon wieder kurzfristig. Er wünscht euch viel Spass.'],
    ['Kurzfristig: Graz!', 'Leiwanden Abend!', 'Der Legionär ist in Graz. Die Jause bleibt liegen, das Kabel leider nicht.'],
    ['Graz ruft. Muss weg!', 'Viel Spass noch!', 'Heute leider ohne ihn. Er wurde kurzfristig nach Graz einberufen. Alle anderen sind da.'],
  ];
  const T_RING = .35, T_DREH = .95, T_LAUF = 2.15, T_TAFEL = 3.0, T_KNOPF = 3.5, T_DIEB = 3.6, T_GRIFF = 5.0, T_AB = 5.4, T_FORT = 7.2;
  let G, grazZuletzt = false, grazVar = -1;
  /* Sprechblase mit Rand, bleibt im Bild; tx = wohin der Zipfel zeigt */
  function ruf(s, tx, y){
    const w = tw(s) + 8, x = clamp(Math.round(tx - w / 2), 3, W - w - 3), zx = clamp(Math.round(tx), x + 3, x + w - 6);
    px(x - 1, y - 1, w + 2, 14, SCHWARZ); px(x, y, w, 12, WEISS);
    px(zx - 1, y + 12, 5, 3, SCHWARZ); px(zx, y + 12, 3, 2, WEISS);
    text(s, x + 4, y + 3, 1, SCHWARZ);
  }
  const semmel = (x, y) => { px(x, y, 8, 5, '#d9a441'); px(x + 1, y - 1, 6, 1, '#d9a441'); px(x + 2, y + 1, 4, 1, '#f3d27a'); };
  registriere({
    id: 'graz', name: 'Der Legionär', bonus: true, ohneTitel: true, titel: ['Der', 'Legionär'], hilfe: [],
    figur: Object.assign({ blick: 'vorn' }, BENSCH),
    info: { key: 'rbarcade-graz', titel: 'Abgesagt', raenge: [[0, 'In Graz', 'Kurzfristig einberufen.']], wort: () => 'Spiele', teil: () => 'Der Legionär ist in Graz' },
    punkte: () => 0, dbg: () => G,
    neu(){
      let i; do i = Math.floor(Math.random() * GRAZ.length); while (i === grazVar); grazVar = i;
      G = { t: 0, vor: -1, v: GRAZ[i], zeilen: umbruch(GRAZ[i][2], 26) };
    },
    tipp(){
      if (G.t < T_KNOPF) return;
      S.spiel = 'legionaer'; S.mode = 'menue'; S.mt = S.t - 5; S.teile = []; pieps(440, 0, .06, .04);
    },
    taste(k, unten){ if (unten && (k === ' ' || k === 'Enter' || k === 'Escape' || k === 'Backspace')) this.tipp(null); },
    update(dt){
      G.vor = G.t; G.t += dt;
      const kreuzt = z => G.vor < z && G.t >= z;
      if (kreuzt(T_RING)) snd.klingel();
      if (kreuzt(T_DREH)){ pieps(660, 0, .07, .05); pieps(494, .09, .12, .05); }
      if (kreuzt(T_LAUF)) for (let i = 0; i < 5; i++) pieps(300 - i * 20, i * .1, .04, .03);
      if (kreuzt(T_TAFEL)){ snd.fehler(); S.beben = .25; }
      if (kreuzt(T_GRIFF)) pieps(1500, 0, .12, .025, 1900, 'sine');
    },
    zeichne(){
      const ry = RY(), t = G.t;
      szene(ry);
      // Kabelrolle, bis der Dieb sie in aller Ruhe mitnimmt
      if (t < T_GRIFF) rolle(RX, ry); else scheibe(RX, ry, 8, 'rgba(0,0,0,.14)');
      // Der Legionär: holt Jause, Handy läutet, dreht sich um, rennt nach rechts aus dem Bild
      const o = Object.assign({}, BENSCH), fy = ry - 14;
      if (t < T_DREH){
        o.blick = 'hinten'; o.arme = t < T_RING ? 'hoch' : ''; o.kopf = t < T_RING ? Math.floor(t * 6) % 2 : 0;
        gross(RX, fy, o, 2);
        if (t >= T_RING && Math.floor(t * 10) % 2) ruf('Rrring!', RX + 34, ry - 90);
      } else if (t < T_LAUF){
        o.blick = 'vorn'; o.arme = 'breit'; o.mund = 'traurig';
        gross(RX, fy, o, 2);
        ruf(G.v[0], RX + 6, ry - 90);
      } else {
        const p = (t - T_LAUF) / .85, x = RX + (W + 30 - RX) * p * p;
        semmel(RX - 4, fy - 4);
        if (x < W + 30){
          o.blick = 'seite'; o.bein = 1 + Math.floor(t * 14) % 2;
          gross(x, fy, o, 2);
          for (let i = 1; i <= 3; i++) px(Math.round(x) - 14 - i * 9, fy - 3 - (i % 2) * 3, 5 - i, 2, 'rgba(255,255,255,.7)');
        }
        if (t < T_LAUF + 1.5) ruf(G.v[1], Math.min(W - 20, x), ry - 90);
      }
      // Der Dieb muss diesmal nicht einmal schleichen
      if (t >= T_DIEB && t < T_FORT){
        let dx, traegt = false, spiegel = false, bein = 0, blick = 'seite';
        if (t < T_GRIFF - .5){ dx = lerp(-12, RX - 13, (t - T_DIEB) / (T_GRIFF - .5 - T_DIEB)); bein = 1 + Math.floor(t * 5) % 2; }
        else if (t < T_AB){ dx = RX - 13; blick = t < T_GRIFF ? 'vorn' : 'seite'; traegt = t >= T_GRIFF; }
        else { dx = lerp(RX - 13, -26, (t - T_AB) / (T_FORT - T_AB)); traegt = true; spiegel = true; bein = 1 + Math.floor(t * 5) % 2; }
        diebFigur(Math.round(dx), ry + 2, { blick, bein, spiegel, traegt, pfeift: blick === 'vorn' });
        if (t >= T_GRIFF - .5 && t < T_GRIFF) ruf('Keiner da?', dx + 4, ry - 46);
        if (t >= T_AB) note(Math.round(dx) + 7, ry - 40 - Math.floor((t * 10) % 10));
      }
      if (t >= T_LAUF + 1.5) ruf(t < T_GRIFF + .3 ? 'Und die Semmel?' : 'Kabel auch weg.', 118, ry - 92);
      // Tafel schiebt sich von unten herein (oben bleibt die Szene frei), danach der einzige Knopf
      if (t >= T_TAFEL){
        const h = 28 + G.zeilen.length * 9 + 5, y = Math.round(lerp(H + 6, H - 56 - h, fall((t - T_TAFEL) / .35)));
        px(6, y, W - 12, h, SCHWARZ); px(8, y + 2, W - 16, h - 4, WEISS);
        text('Abgesagt!', W / 2, y + 7, 2, '#d32f2f', 'c');
        G.zeilen.forEach((z, i) => text(z, W / 2, y + 26 + i * 9, 1, SCHWARZ, 'c'));
      }
      if (t >= T_KNOPF){ knopf(H - 36, 'Zum Menü', true); const s = 'Später nochmal probieren.', w = tw(s) + 8; px(W / 2 - w / 2, H - 51, w, 12, 'rgba(0,0,0,.6)'); text(s, W / 2, H - 48, 1, WEISS, 'c'); }
    },
  });
})();
