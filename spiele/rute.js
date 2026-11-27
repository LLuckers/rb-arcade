/* RB ARCADE – Der Rutenhalter (Dangl). Eine Minute angeln, fast nie ein Fisch. Siehe ENTWICKLER.md */
(() => {
  /* {n} wird durch einen Angler-Spitznamen für den Spieler ersetzt. */
  const SPR = {
    frueh: ['Sogar ich hätte den erwischt.', 'Sogar ich hätte den erwischt.', 'Der Fisch war noch beim Frühstück.',
            'Geduld, {n}. Geduld.', 'Zu früh. Wie bei deinem Antritt.'],
    spaet: ['Sogar ich hätte den erwischt.', 'Sogar ich hätte den erwischt.', 'Der ist schon wieder daheim.',
            'Langsamer als der Slow-Capone.', 'Da war der Biss schon vorbei, {n}.'],
    schein: ['Scheinbiss! Sogar ich hätte das gewusst.', 'Der Fisch hat nur geschaut.', 'Reingefallen, {n}.',
             'Ein Scheinbiss. Der Hecht lacht.'],
    leer: ['Da beißt nix. Nicht einmal du.', 'Du ziehst am Wasser, {n}.', 'Das war eine Welle, keine Forelle.',
           'Sogar ich hätte gewartet.'],
    lob: ['Brav, {n}.', 'Zufall, {n}.', 'Na also, {n}.', 'Glück gehabt, {n}.', 'Petri, {n}.', 'Sogar du, {n}.', 'Nicht schlecht, {n}.'],
  };
  /* Dangls Spitznamen für den Spieler (höchstens 18 Zeichen). */
  const NAMEN = ['Wurmbader', 'Köderwurm', 'Kescher mit Loch', 'Gummistiefel', 'Posenzupfer', 'Grundelkönig', 'Rotfeder',
    'Schnurverknoter', 'Hakenverbieger', 'Uferhocker', 'Blinker ohne Glanz', 'Madenzähler', 'Rutenwedler', 'Laichkraut',
    'Algensammler', 'Stippfischer', 'Haken ohne Wurm', 'Schwimmerlein', 'Nasser Socken'];
  /* Fänge: [Beschriftung, Bild]. */
  const FAENGE = [
    ['Schüdis Miniskus', 'knie'], ['Die schwarze Kabelrolle (aha!)', 'rolle'], ['Das Training (lebt noch?)', 'huetchen'],
    ['Kevin (wer?)', 'kevin'], ['Bickas Feierabend', 'uhr'], ['Wegis Ferse', 'fuss'], ['Tobis zweites Paar Schuhe', 'schuhe'],
    ['Ein Stiefel', 'stiefel'], ['Eine Plastikflasche', 'flasche'], ['Das Trikot von 2011', 'trikot'], ['Die Kondition', 'herz'],
    ['Die Geschäftsbrille', 'brille'], ['Eine Ofenkachel', 'kachel'], ['Ein WG-Schlüssel (uralt)', 'schluessel'],
    ['Eine Tuba (kommt noch)', 'tuba'], ['Eine Discgolf-Scheibe', 'scheibe'], ['Ein Bierdeckel mit 14 Strichen', 'deckel'],
    ['Der Turnierball', 'ball'], ['Die Taktiktafel', 'tafel'], ['Ein Rennrad-Schlauch', 'schlauch'], ['Ein Hafer-Latte', 'becher'],
  ];
  /* Seltene Fänge zählen dreifach. */
  const SELTEN = [['Ein Fisch (Versehen)', 'fisch'], ['Der Pokal von 1865', 'pokal'], ['Ein Tor (sein erstes)', 'tor']];
  /* Treffer nur, wenn die Rute mindestens GUT gebogen ist UND höchstens TOL unter dem Maximum dieses Bisses liegt. */
  const GUT = .85, TOL = .04, PERFEKT = .015, DAUER = 60, STRAFE = 2;
  const WY = () => Math.round(H * .6) + 4, DX = 26, POSE = 142;
  let Z;

  const nick = s => s.replace('{n}', wahl(NAMEN));
  function scheibe(cx, cy, r, c){ for (let dy = -r; dy <= r; dy++){ const w = Math.round(Math.sqrt(r * r - dy * dy)); px(cx - w, cy + dy, w * 2 + 1, 1, c); } }
  const ICON = {
    knie(){ px(-8, -5, 9, 4, HAUT); px(-1, -5, 4, 12, HAUT); px(-2, -6, 6, 5, WEISS); px(0, -5, 2, 1, '#d32f2f'); px(-1, 6, 6, 2, SCHWARZ); },
    rolle(){ scheibe(0, 0, 7, '#3a3a3a'); scheibe(0, 0, 6, '#111'); scheibe(0, 0, 3, '#262626'); scheibe(0, 0, 1, '#9e9e9e'); px(5, 4, 4, 1, '#111'); px(8, 2, 3, 4, '#f57c00'); },
    huetchen(){ px(-1, -7, 2, 2, '#f57c00'); px(-2, -5, 4, 2, '#f57c00'); px(-3, -3, 6, 2, WEISS); px(-4, -1, 8, 2, '#f57c00'); px(-5, 1, 10, 2, '#f57c00'); px(-7, 3, 14, 2, '#e65100'); },
    kevin(){ px(-3, -7, 6, 5, '#616161'); px(-5, -2, 10, 9, '#616161'); text('?', 5, -8, 1, '#d32f2f'); },
    uhr(){ scheibe(0, 0, 7, '#333'); scheibe(0, 0, 6, WEISS); px(0, -4, 1, 5, SCHWARZ); px(0, 0, 4, 1, SCHWARZ); px(-1, -8, 3, 2, '#333'); },
    fuss(){ px(-4, -8, 5, 9, HAUT); px(-5, 1, 12, 5, HAUT); px(-6, 2, 2, 4, '#e0a070'); px(-4, -8, 5, 2, '#d32f2f'); },
    schuhe(){ for (const o of [-8, 1]){ px(o, -1, 7, 4, SCHWARZ); px(o, -4, 3, 3, SCHWARZ); px(o + 1, 3, 1, 1, '#bdbdbd'); px(o + 4, 3, 1, 1, '#bdbdbd'); px(o + 3, 0, 3, 1, WEISS); } },
    stiefel(){ px(-4, -8, 6, 11, '#2e7d32'); px(-4, 3, 10, 4, '#2e7d32'); px(-4, 6, 10, 1, SCHWARZ); px(-4, -8, 6, 1, '#1b5e20'); },
    flasche(){ px(-1, -8, 3, 1, '#1565c0'); px(-1, -7, 3, 3, '#81d4fa'); px(-3, -4, 7, 11, '#4fc3f7'); px(-3, 0, 7, 3, WEISS); },
    trikot(){ px(-5, -5, 10, 11, GELB); px(-8, -5, 3, 4, GELB); px(5, -5, 3, 4, GELB); px(-2, -5, 4, 1, SCHWARZ); px(-5, 1, 10, 1, SCHWARZ); },
    herz(){ px(-6, -5, 4, 2, '#d32f2f'); px(2, -5, 4, 2, '#d32f2f'); px(-7, -3, 14, 3, '#d32f2f'); px(-5, 0, 10, 2, '#d32f2f'); px(-3, 2, 6, 2, '#d32f2f'); px(-1, 4, 2, 2, '#d32f2f'); px(-5, -4, 2, 1, '#ff8a80'); },
    brille(){ px(-8, -3, 6, 5, '#333'); px(2, -3, 6, 5, '#333'); px(-7, -2, 4, 3, '#bbdefb'); px(3, -2, 4, 3, '#bbdefb'); px(-2, -2, 4, 1, '#333'); },
    kachel(){ px(-6, -6, 12, 12, '#00838f'); px(-4, -4, 8, 8, '#4db6ac'); px(-1, -1, 2, 2, GELB); },
    schluessel(){ scheibe(-4, 0, 3, '#c9a227'); px(-4, 0, 1, 1, '#555'); px(-1, -1, 9, 2, '#c9a227'); px(5, 1, 1, 2, '#c9a227'); px(7, 1, 1, 3, '#c9a227'); },
    tuba(){ px(2, -8, 6, 6, '#ffc107'); px(3, -7, 4, 4, '#ffa000'); px(-4, -2, 8, 6, '#ffc107'); px(-6, 2, 4, 4, '#ffc107'); px(-7, -5, 1, 4, '#ffa000'); px(-6, -3, 2, 1, '#ffa000'); },
    scheibe(){ px(-5, -3, 10, 1, '#e53935'); px(-7, -2, 14, 4, '#e53935'); px(-5, 2, 10, 1, '#b71c1c'); px(-3, -1, 6, 1, '#ff8a80'); },
    deckel(){ scheibe(0, 0, 7, WEISS); scheibe(0, 0, 6, '#d32f2f'); for (let i = 0; i < 5; i++) px(-5 + i * 2, -2, 1, 5, WEISS); px(-6, 0, 11, 1, WEISS); },
    ball(){ ball(0, 0, false); },
    tafel(){ px(-8, -6, 16, 12, '#8d6e63'); px(-7, -5, 14, 10, '#2e7d32'); px(-5, -3, 2, 2, WEISS); px(2, 1, 2, 2, WEISS); px(-3, -1, 5, 1, GELB); px(1, 0, 1, 1, GELB); },
    schlauch(){ scheibe(0, 0, 7, SCHWARZ); scheibe(0, 0, 4, '#90caf9'); px(5, -6, 2, 3, '#9e9e9e'); },
    becher(){ px(-5, -6, 10, 2, '#5d4037'); px(-4, -4, 8, 11, WEISS); px(-4, -1, 8, 4, '#8d6e63'); px(-2, -9, 1, 2, '#bdbdbd'); px(1, -10, 1, 3, '#bdbdbd'); },
    fisch(){ px(-6, -3, 10, 6, '#90a4ae'); px(-4, -4, 6, 1, '#90a4ae'); px(4, -4, 2, 2, '#78909c'); px(4, 2, 2, 2, '#78909c'); px(5, -2, 2, 4, '#78909c'); px(-4, -1, 1, 1, SCHWARZ); px(-3, 1, 6, 1, '#cfd8dc'); },
    pokal(){ px(-5, -7, 10, 6, '#ffc107'); px(-7, -6, 2, 3, '#ffc107'); px(5, -6, 2, 3, '#ffc107'); px(-1, -1, 2, 4, '#ffa000'); px(-4, 3, 8, 3, '#ffa000'); px(-3, -6, 2, 3, '#fff3c4'); },
    tor(){ px(-8, -6, 16, 2, WEISS); px(-8, -6, 2, 12, WEISS); px(6, -6, 2, 12, WEISS); for (let y = -3; y < 6; y += 2) for (let x = -5; x < 6; x += 2) px(x, y, 1, 1, '#9e9e9e'); ball(1, 3, true); },
  };
  function icon(typ, x, y, sc){ g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc); ICON[typ](); g.restore(); }

  function szene(wy){
    px(0, 0, W, wy, '#9fd3f5');
    scheibe(146, 44, 9, '#fff59d');
    px(30, 50, 18, 4, WEISS); px(34, 47, 9, 3, WEISS);
    px(0, wy - 30, W, 18, '#7fb7a0'); for (let x = 0; x < W; x += 30) px(x, wy - 38 + (x * 3 % 7), 22, 10, '#7fb7a0');
    for (const [bx, by] of [[60, 70], [72, 78], [104, 62]]){ const f = Math.floor(S.t * 3 + bx) % 2; px(bx, by + f, 2, 1, '#37474f'); px(bx + 2, by + 1, 1, 1, '#37474f'); px(bx + 3, by + f, 2, 1, '#37474f'); }
    px(0, wy - 12, W, 12, '#2e5d2e'); for (let x = 0; x < W; x += 14) px(x + 2, wy - 17 - (x * 7 % 5), 10, 6, '#2e5d2e');
    px(0, wy, W, H - wy, '#1f6fae');
    for (let i = 0; i < 9; i++){ const y = wy + 8 + i * 13, o = Math.floor(S.t * (6 + i)) % 40; for (let x = -40 + o + (i % 2) * 20; x < W; x += 40) px(x, y, 10, 1, '#4a90c8'); }
    px(0, wy - 6, 72, 4, '#8d6e63'); px(0, wy - 2, 72, 2, '#5d4037'); for (let x = 9; x < 72; x += 12) px(x, wy - 6, 1, 4, '#6d4c41');
    for (const x of [6, 36, 64]) px(x, wy, 3, 16, '#4e342e');
    for (const x of [76, 82, 87]) { px(x, wy - 10, 1, 12, '#558b2f'); px(x - 1, wy - 13, 3, 4, '#6d4c41'); }
  }
  function dangl(x, y, o){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2);
    figur(0, 0, Object.assign({ blick: 'vorn', hemd: '#6b8e23', aermel: '#556b2f', haar: '#8d5524' }, o));
    const ky = -25 + (o.kopf || 0) - (o.hupf || 0);
    px(-6, ky, 12, 2, '#556b2f'); px(-4, ky - 3, 8, 3, '#6b8e23');
    g.restore();
  }
  /* Rute zeichnen, liefert die Spitze. b = Krümmung 0..1 */
  function rute(b, wy){
    const bx = DX + 12, by = wy - 34, L = 104, c = Math.cos(.72), s = Math.sin(.72);
    let tx = bx, ty = by;
    for (let i = 0; i <= 90; i++){
      const u = i / 90;
      tx = bx + u * L * c - b * 12 * u * u; ty = by - u * L * s + b * 74 * u * u;
      const d = u < .3 ? 2 : 1;
      px(tx, ty, d, d, u < .2 ? '#5d4037' : '#c9a227');
    }
    px(bx + 3, by - 4, 4, 4, '#9e9e9e'); px(bx + 4, by - 3, 2, 2, '#555');
    return { x: tx, y: ty };
  }
  function schnur(a, bx, by){
    const n = Math.max(1, Math.round(Math.hypot(bx - a.x, by - a.y)));
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i <= n; i++) g.fillRect(Math.round(lerp(a.x, bx, i / n)), Math.round(lerp(a.y, by, i / n)), 1, 1);
  }
  function pose(x, y, b){ const t = Math.round(b * 4); px(x - 1, y - 4 + t, 3, 3, '#d32f2f'); px(x - 1, y - 1 + t, 3, 2, WEISS); px(x, y - 6 + t, 1, 2, '#333'); }

  function naechster(){
    const e = DAUER - Z.zeit, p = clamp(e / DAUER, 0, 1), prev = Z.ev ? Z.ev.typ : '';
    let typ;
    if (prev !== 'ruhe' && Math.random() < .45) typ = 'ruhe';
    else {
      const r = Math.random(), schein = lerp(.32, .45, p);
      typ = r < schein ? 'schein' : r < schein + .18 ? 'zupf' : 'biss';
    }
    const irr = lerp(.2, .4, p), halb = lerp(.36, .23, p);
    let ev;
    if (typ === 'ruhe') ev = { D: rnd(.3, .9) * lerp(1, .6, p), A: .08 };
    else if (typ === 'biss') ev = { D: 2 * halb * (1 + rnd(-irr, irr)), A: rnd(.9, 1), pk: .5 + rnd(-irr, irr) * .6 };
    else if (typ === 'zupf') ev = { D: rnd(.2, .4), A: rnd(.25, .6), pk: .5 };
    /* Scheinbiss: biegt die Rute genauso, aber die Pose bleibt oben und die Rute zittert nicht. */
    else ev = { D: 2 * halb * (1 + rnd(-irr, irr)), A: rnd(.78, .98), pk: .5 + rnd(-irr, irr) * .6 };
    Z.ev = Object.assign(ev, { typ, t: 0, b0: Z.b });
  }
  function biegung(){
    const ev = Z.ev, ruhe = .08 + .03 * Math.sin(S.t * 5);
    if (ev.typ === 'ruhe') return lerp(ev.b0, ruhe, Math.min(1, ev.t / .25));
    const p = clamp(ev.t / ev.D, 0, 1);
    const bump = p < ev.pk ? Math.sin(Math.PI / 2 * p / ev.pk) : Math.cos(Math.PI / 2 * (p - ev.pk) / (1 - ev.pk));
    return lerp(ev.b0, ruhe, p) + (ev.A - lerp(ev.b0, ruhe, p)) * bump;
  }
  function zieh(){
    if (!Z.beutel.length) Z.beutel = misch(FAENGE.slice());
    return Z.beutel.pop();
  }
  function fang(perfekt){
    const selten = Math.random() < (perfekt ? .2 : .07), f = selten ? wahl(SELTEN) : zieh();
    const wert = selten ? 3 : 1;
    Z.punkte += wert; Z.faenge++;
    Z.fang = { name: f[0], bild: f[1], wert, kopf: selten ? 'Rarität!' : perfekt ? 'Perfekt!' : 'Fang!', satz: 'Dangl: ' + nick(wahl(SPR.lob)) };
    Z.ph = 'fang'; Z.pt = 0; Z.b = 0;
    snd.tor(); if (selten){ S.blitz = .06; konfetti(W / 2, H * .3, 40); } else if (perfekt) konfetti(POSE, WY(), 16);
  }
  function fehl(art){
    const kopf = { frueh: 'Zu früh!', spaet: 'Zu spät!', schein: 'Scheinbiss!', leer: 'Nix dran!' }[art];
    S.msg = { kopf, zeilen: umbruch(nick(wahl(SPR[art])), 26).concat(['-' + STRAFE + ' Sek.']) };
    Z.zeit = Math.max(.05, Z.zeit - STRAFE);
    Z.ph = 'fehl'; Z.pt = 0; Z.fehl++; Z.b = 0; S.beben = .2; snd.fehler();
  }

  registriere({
    id: 'rute', name: 'Der Rutenhalter', titel: ['Ruten-', 'halter'],
    hilfe: ['Tippe, wenn die Rute am', 'krummsten ist UND die Pose', 'untergeht. Sonst Schein.', 'Daneben kostet 2 Sekunden.'],
    figur: { blick: 'vorn', hemd: '#6b8e23', aermel: '#556b2f', haar: '#8d5524' },
    deko: (x, y) => {
      for (let i = 0; i <= 20; i++){ const u = i / 20; px(x + 48 + u * 28, y + 18 - u * 16 + u * u * 10, 1, 1, '#c9a227'); }
      px(x + 76, y + 13, 1, 18, 'rgba(255,255,255,.7)'); px(x + 75, y + 30, 3, 3, '#d32f2f');
    },
    info: { key: 'rbarcade-rute-best', titel: 'Petri Dank',
      raenge: [[22, 'Petri Heil', 'Krumme Ruten im Minutentakt. Respekt.'],
               [14, 'Fischer', 'Viel Zeug aus dem Wasser. Fast kein Fisch.'],
               [8, 'Rutenhalter', 'Du hältst die Rute. Mehr nicht.'],
               [4, 'Wurmbader', 'Der Wurm hatte einen schönen Tag.'],
               [1, 'Schneider', 'Ein Fang. Dangl erzählt es trotzdem allen.'],
               [0, 'Nichtschwimmer', 'Nix gefangen. Nicht einmal einen Stiefel.']],
      wort: n => n === 1 ? 'Punkt aus dem Teich' : 'Punkte aus dem Teich',
      teil: n => `Der Rutenhalter: ${n} ${n === 1 ? 'Punkt' : 'Punkte'} aus dem Teich in 60 Sekunden` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => { const wy = WY(); szene(wy); dangl(DX, wy - 6, {}); const t = rute(.35, wy); schnur(t, POSE, wy); pose(POSE, wy, .35); },
    introDauer: 2.3,
    intro(u){
      const wy = WY(), zieh = u < 1.2, flug = clamp((u - 1.2) / .6, 0, 1);
      szene(wy);
      const b = zieh ? Math.min(1, u / 1) : 0, zit = zieh && u > .4 ? Math.round(Math.sin(u * 70) * (1 + u)) : 0;
      dangl(DX + (zieh ? Math.round(-u * 3) : 0), wy - 6, zieh ? { kopf: u > .5 ? 1 : 0 } : { mund: 'froh', hupf: u > 1.8 ? Math.floor(u * 8) % 2 : 0 });
      const t = rute(b, wy + zit);
      if (zieh){ schnur(t, POSE, wy + Math.round(b * 4) - 4); pose(POSE, wy, b); for (let i = 0; i < 3; i++) px(POSE - 6 + i * 5 + Math.round(Math.sin(u * 20 + i) * 2), wy - 1, 2, 1, WEISS); }
      else {
        // Stiefel fliegt im Bogen aus dem Wasser und landet auf dem Steg
        const sx = lerp(POSE, DX + 34, flug), sy = lerp(wy, wy - 14, flug) - Math.sin(flug * Math.PI) * 60;
        schnur(t, sx, sy - 8);
        icon('stiefel', sx, sy, 2);
        if (u < 1.5) for (let i = 0; i < 5; i++) px(POSE - 8 + i * 4, wy - 4 - Math.round((u - 1.2) * 40 * (1 + i % 2)), 2, 2, '#bbdefb');
        if (flug >= 1){ const w = tw('Petri!') + 6; px(DX + 20, wy - 82, w, 11, WEISS); px(DX + 24, wy - 71, 3, 2, WEISS); text('Petri!', DX + 23, wy - 80, 1, SCHWARZ); }
      }
      for (let z = .1; z < 1.2; z += .15) if (introKreuzt(z)) pieps(180 + z * 260, 0, .05, .03, 0, 'triangle');
      if (introKreuzt(1.2)) pieps(900, 0, .1, .05, 300);
      if (introKreuzt(1.8)) snd.kick();
    },
    neu(){
      Z = { punkte: 0, faenge: 0, fehl: 0, zeit: DAUER, b: .08, ev: null, ph: 'spiel', pt: 0, fang: null, beutel: [], tick: 99 };
      Z.ev = { typ: 'ruhe', t: 0, D: 1.2, A: .08, b0: .08 };
    },
    tipp(){
      if (Z.ph === 'fang'){ if (Z.pt > .35) Z.pt = 99; return; }
      if (Z.ph === 'fehl') return;
      if (Z.ph !== 'spiel') return;
      const ev = Z.ev;
      if (ev.typ === 'biss' && Z.b >= GUT && Z.b >= ev.A - TOL) fang(Z.b >= ev.A - PERFEKT);
      else if (ev.typ === 'biss') fehl(ev.t / ev.D < ev.pk ? 'frueh' : 'spaet');
      else fehl(ev.typ === 'schein' ? 'schein' : 'leer');
    },
    update(dt){
      Z.zeit -= dt;
      if (Z.zeit <= 0){ Z.zeit = 0; Z.ph = 'aus'; S.msg = null; ende(); return; }
      const sek = Math.ceil(Z.zeit);
      if (sek <= 5 && sek < Z.tick){ Z.tick = sek; pieps(990, 0, .05, .04); }
      if (Z.ph === 'fang'){
        Z.pt += dt;
        if (Z.pt > 1.25){ Z.ph = 'spiel'; Z.ev = { typ: 'ruhe', t: 0, D: .5, A: .08, b0: 0 }; }
        return;
      }
      if (Z.ph === 'fehl'){
        Z.pt += dt;
        if (Z.pt > 1.2){ Z.ph = 'spiel'; S.msg = null; Z.ev = { typ: 'ruhe', t: 0, D: .6, A: .08, b0: 0 }; }
        return;
      }
      Z.ev.t += dt;
      Z.b = biegung();
      if (Z.ev.t >= Z.ev.D) naechster();
    },
    zeichne(){
      const wy = WY();
      szene(wy);
      dangl(DX, wy - 6, Z.ph === 'fang' ? { mund: 'froh', hupf: Math.floor(S.t * 8) % 2 } : Z.ph === 'fehl' ? { mund: 'froh' } : {});
      const echt = Z.ph === 'spiel' && Z.ev && Z.ev.typ === 'biss';
      const zitter = echt && Z.b > .5 ? Math.round(Math.sin(S.t * 70)) : 0;
      const t = rute(clamp(Z.b, 0, 1), wy + zitter);
      const pb = Z.ph === 'spiel' ? Z.b : 0;
      if (echt && pb > .55){
        // Echter Biss: die Pose ist untergegangen, nur Ringe
        schnur(t, POSE, wy + 2);
        const r = 3 + Math.floor(S.t * 12) % 4; px(POSE - r, wy, r * 2 + 1, 1, WEISS); px(POSE - 1, wy + 1, 3, 1, '#0d4a80');
      } else {
        const wack = Z.ph === 'spiel' && Z.ev && Z.ev.typ === 'schein' && pb > .4 ? Math.round(Math.sin(S.t * 40)) : 0;
        schnur(t, POSE + wack, wy - 4 + Math.round(pb * 1.5));
        pose(POSE + wack, wy, pb * .35);
        if (pb > .3) for (let i = 0; i < 3; i++) px(POSE - 6 + i * 5 + Math.round(Math.sin(S.t * 20 + i) * 2), wy - 1, 2, 1, WEISS);
      }
      const sek = Math.ceil(Z.zeit);
      kopfzeile('Fang', pad3(Z.punkte), Math.floor(sek / 60) + ':' + String(sek % 60).padStart(2, '0'));
      px(0, 19, W, 13, 'rgba(0,0,0,.6)');
      text('Krumm', 4, 22, 1, WEISS);
      const gx = 40, gw = 136;
      px(gx, 22, gw, 7, '#333'); px(gx + Math.round(gw * GUT), 22, Math.round(gw * (1 - GUT)), 7, '#6b5a00');
      px(gx + 1, 23, Math.round((gw - 2) * clamp(Z.ph === 'spiel' ? Z.b : 0, 0, 1)), 5, '#c9a227');
      px(gx + Math.round(gw * GUT), 21, 1, 9, WEISS);
      if (Z.ph === 'spiel' && Z.punkte === 0 && Z.fehl < 3){
        px(10, H - 66, W - 20, 33, SCHWARZ);
        text('Tippen, wenn die Rute am', W / 2, H - 62, 1, GELB, 'c'); text('krummsten ist und die', W / 2, H - 53, 1, GELB, 'c'); text('Pose untergeht!', W / 2, H - 44, 1, GELB, 'c');
      }
      if (Z.ph === 'fang' && Z.fang){
        const f = Z.fang, ziel = H * .37;
        if (Z.pt < .25){ const u = Z.pt / .25; icon(f.bild, lerp(POSE, W / 2, u), lerp(wy, ziel, u) - Math.sin(u * Math.PI) * 20, 1); }
        else {
          const lab = umbruch(f.name, 24), sz = umbruch(f.satz, 26);
          const h = 56 + lab.length * 9 + 4 + sz.length * 9 + 4, y = Math.round(ziel - h / 2);
          px(6, y, W - 12, h, SCHWARZ); px(8, y + 2, W - 16, h - 4, f.wert > 1 ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
          text(f.kopf, W / 2, y + 6, 2, SCHWARZ, 'c');
          icon(f.bild, W / 2, y + 36, 2);
          lab.forEach((l, i) => text(l, W / 2, y + 56 + i * 9, 1, SCHWARZ, 'c'));
          sz.forEach((l, i) => text(l, W / 2, y + 60 + lab.length * 9 + i * 9, 1, '#8e1b1b', 'c'));
          if (f.wert > 1) text('x3', W - 14, y + 6, 1, '#d32f2f', 'r');
        }
      }
      if (Z.ph === 'fehl' && S.msg && Z.pt < 1.15) kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();
