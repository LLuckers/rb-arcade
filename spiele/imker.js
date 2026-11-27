/* RB ARCADE – Der Polizzen-Imker (Klaus). Geschäft links mit Brille, Party rechts ohne. Biene passt immer. */
(() => {
  const SPR = {
    gutL: ['Unterschrieben!', 'Versichert!', 'Abgelegt!', 'Polizze fix!', 'Abgeschlossen!'],
    gutR: ['Prost!', 'Party!', 'Ein Tanzerl!', 'Hoch die Krüge!', 'Juhu!'],
    biene: ['Biene! Doppelt!', 'Für Biene immer!', 'Herzerl! Doppelt!'],
    falschL: ['Brille auf beim Feiern? Fad.', 'Das ist kein Vertrag, Klaus.', 'Party im Büro. Der Chef schaut.',
              'Mit Brille tanzt es sich schlecht.', 'Das Bier will keine Polizze.'],
    falschR: ['Ohne Brille unterschrieben. Ups.', 'Der Kunde ist kein Tanzpartner.', 'Vertrag im Bier ertränkt.',
              'Schadensmeldung auf der Tanzfläche.', 'Den Aktenkoffer abgefeiert.'],
    spaet: ['Eingeschlafen. Wie früher.', 'Wieder eingenickt. Biene weckt ihn.', 'Schnarcht. Der Kunde wartet.',
            'Eingeschlafen. Mitten im Termin.', 'Eingeschlafen. Die Party geht weiter.'],
  };
  const DINGE = {
    L: ['Vertrag', 'Aktenkoffer', 'Kunde', 'Schadensmeldung', 'Polizze'],
    R: ['Bier', 'Discokugel', 'Schnapserl', 'Tanzfläche', 'Musik'],
  };
  let Z;
  const MX = 90, KY = () => H - 34, CW = 94, CH = 42, OBEN = 44, ZIEL = () => H - 128;

  function symbol(name, x, y){
    switch (name){
      case 'Vertrag': px(x + 3, y, 10, 12, WEISS); px(x + 3, y, 10, 12, '#e0e0e0'); for (let i = 0; i < 4; i++) px(x + 5, y + 2 + i * 2, 6, 1, '#757575'); px(x + 5, y + 10, 5, 1, '#1565c0'); break;
      case 'Aktenkoffer': px(x + 6, y + 1, 4, 2, '#4e342e'); px(x + 1, y + 3, 14, 9, '#795548'); px(x + 1, y + 6, 14, 1, '#4e342e'); px(x + 7, y + 6, 2, 2, GELB); break;
      case 'Kunde': px(x + 4, y, 8, 7, HAUT); px(x + 4, y, 8, 2, '#5d4037'); px(x + 6, y + 3, 1, 1, SCHWARZ); px(x + 9, y + 3, 1, 1, SCHWARZ); px(x + 3, y + 7, 10, 5, '#37474f'); px(x + 7, y + 7, 2, 5, '#c62828'); break;
      case 'Schadensmeldung': px(x + 3, y, 10, 12, '#e0e0e0'); px(x + 7, y + 2, 2, 5, '#d32f2f'); px(x + 7, y + 8, 2, 2, '#d32f2f'); break;
      case 'Polizze': px(x + 3, y, 10, 12, '#e0e0e0'); for (let i = 0; i < 3; i++) px(x + 5, y + 2 + i * 2, 6, 1, '#757575'); px(x + 8, y + 8, 4, 3, '#d32f2f'); break;
      case 'Bier': px(x + 3, y + 3, 8, 9, GELB); px(x + 3, y + 1, 8, 3, WEISS); px(x + 11, y + 5, 3, 1, '#bdbdbd'); px(x + 13, y + 5, 1, 5, '#bdbdbd'); px(x + 11, y + 9, 3, 1, '#bdbdbd'); break;
      case 'Discokugel': px(x + 7, y, 1, 2, '#bdbdbd'); px(x + 4, y + 2, 8, 10, '#9e9e9e'); px(x + 3, y + 4, 10, 6, '#9e9e9e');
        for (let i = 0; i < 5; i++) px(x + 4 + (i * 3) % 8, y + 3 + i * 2, 2, 1, (Math.floor(S.t * 6) + i) % 2 ? WEISS : '#e1f5fe'); break;
      case 'Schnapserl': px(x + 5, y + 4, 6, 8, '#b3e5fc'); px(x + 6, y + 7, 4, 4, '#ffe082'); px(x + 5, y + 11, 6, 1, '#81d4fa'); break;
      case 'Tanzfläche': for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) px(x + i * 4, y + j * 4, 4, 4, ['#e91e63', '#ffeb3b', '#03a9f4', '#8bc34a'][(i + j + Math.floor(S.t * 4)) % 4]); break;
      case 'Musik': px(x + 9, y, 2, 9, SCHWARZ); px(x + 9, y, 5, 2, SCHWARZ); px(x + 5, y + 8, 5, 4, SCHWARZ); break;
      case 'Biene': px(x + 3, y + 4, 11, 7, GELB); px(x + 6, y + 4, 2, 7, SCHWARZ); px(x + 10, y + 4, 2, 7, SCHWARZ); px(x + 13, y + 6, 2, 2, SCHWARZ);
        px(x + 5, y + 1 - Math.floor(S.t * 12) % 2, 4, 3, '#e1f5fe'); px(x + 9, y + 1 - Math.floor(S.t * 12) % 2, 4, 3, '#e1f5fe'); break;
    }
  }
  function herz(x, y, c){ px(x + 1, y, 2, 1, c); px(x + 4, y, 2, 1, c); px(x, y + 1, 7, 2, c); px(x + 1, y + 3, 5, 1, c); px(x + 2, y + 4, 3, 1, c); px(x + 3, y + 5, 1, 1, c); }
  function karte(d, x, y, sc){
    if (sc !== 1){ g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc); karte(d, 0, 0, 1); g.restore(); return; }
    const w = CW, h = CH;
    px(x - w / 2 - 1, y - 1, w + 2, h + 2, SCHWARZ);
    px(x - w / 2, y, w, h, d.biene ? '#f8bbd0' : '#fff8e1');
    g.save(); g.translate(Math.round(x) - 16, Math.round(y) + 3); g.scale(2, 2); symbol(d.name, 0, 0); g.restore();
    text(d.name, x, y + 31, 1, SCHWARZ, 'c');
    if (d.biene){ herz(x - w / 2 + 5, y + 5, '#d32f2f'); herz(x + w / 2 - 12, y + 5, '#d32f2f'); }
  }
  function szene(){
    px(0, 0, MX, H, '#37474f'); px(MX, 0, MX, H, '#311b92');
    for (let y = 78; y < H - 60; y += 34){ px(4, y, MX - 8, 2, '#263238'); for (let x = 6; x < MX - 8; x += 7) px(x, y - 10, 5, 10, ['#90a4ae', '#cfd8dc', '#b0bec5'][(x + y) % 3]); }
    for (let i = 0; i < 7; i++){
      const an = (Math.floor(S.t * 3) + i) % 3 === 0;
      px(MX + 6 + (i * 23) % 80, 50 + (i * 47) % (H - 120), 3, 3, an ? ['#e91e63', '#ffeb3b', '#00e5ff'][i % 3] : '#4527a0');
    }
    px(0, KY() - 2, W, H - KY() + 2, '#263238'); px(MX, KY() - 2, MX, H - KY() + 2, '#1a1040');
    for (let x = MX; x < W; x += 10) px(x, KY() - 2, 10, 4, ['#e91e63', '#ffeb3b', '#03a9f4'][(x / 10 + Math.floor(S.t * 3)) % 3 | 0]);
    px(MX - 1, 19, 2, H, SCHWARZ);
    text('Geschäft', MX / 2, 24, 1, WEISS, 'c'); text('Brille auf', MX / 2, 34, 1, '#90caf9', 'c');
    text('Party', MX + MX / 2, 24, 1, WEISS, 'c'); text('Brille ab', MX + MX / 2, 34, 1, '#f48fb1', 'c');
    /* Ablage links, Kübel rechts */
    px(8, KY() - 22, 28, 4, '#8d6e63'); px(8, KY() - 26, 2, 4, '#8d6e63'); px(34, KY() - 26, 2, 4, '#8d6e63');
    px(146, KY() - 24, 22, 3, '#d32f2f'); px(148, KY() - 21, 18, 18, '#8e24aa');
  }
  function klaus(brille, schlaf, wechsel, x = MX, hand = true){
    const y = KY();
    const party = !brille && !schlaf;
    g.save(); g.translate(x, y); g.scale(2, 2);
    figur(0, 0, { blick: 'vorn', arme: party ? 'hoch' : wechsel > 0 ? 'breit' : '', mund: party ? 'froh' : schlaf ? 'traurig' : '',
      kopf: schlaf ? 2 : 0, hupf: party ? Math.floor(S.t * 6) % 2 : 0,
      hemd: party ? '#ffb300' : WEISS, aermel: party ? '#e91e63' : '#37474f', haar: '#4e342e' });
    const k = schlaf ? 2 : 0;
    if (brille){
      px(-4, -23 + k, 3, 3, SCHWARZ); px(-3, -22 + k, 1, 1, '#90caf9');
      px(1, -23 + k, 3, 3, SCHWARZ); px(2, -22 + k, 1, 1, '#90caf9');
      px(-1, -23 + k, 2, 1, SCHWARZ);
    }
    if (!party){ px(-1, -17, 2, 6, '#c62828'); px(-5, -18, 2, 8, '#37474f'); px(3, -18, 2, 8, '#37474f'); }
    else if (hand){ px(5, -28, 3, 2, SCHWARZ); px(5, -27, 1, 1, '#90caf9'); }
    g.restore();
  }
  function neuesDing(){
    Z.n++;
    const biene = Z.n > 4 && Z.n - Z.letzteBiene > 6 && Math.random() < .14;
    let d;
    if (biene){ d = { name: 'Biene', seite: '', biene: true }; Z.letzteBiene = Z.n; }
    else {
      const seite = Math.random() < .5 ? 'L' : 'R';
      let name; do name = wahl(DINGE[seite]); while (name === Z.letzterName);
      d = { name, seite, biene: false };
    }
    Z.letzterName = d.name;
    Z.ding = d; Z.p = 0; Z.ph = 'fall';
    Z.dur = Math.max(.42, 2.5 * Math.pow(.945, Z.n - 1));
  }
  function pause(kopf, zeile, dauer){ Z.ph = 'pause'; Z.rt = dauer; S.msg = { kopf, zeilen: umbruch(zeile, 26) }; }
  function entscheide(seite){
    if (Z.ph === 'pause'){ if (Z.rt < .8) Z.rt = Math.min(Z.rt, .05); return; }
    if (Z.ph !== 'fall' || !seite) return;
    const d = Z.ding;
    Z.brille = seite === 'L'; Z.wechsel = .15;
    if (d.biene || d.seite === seite){
      Z.punkte += d.biene ? 2 : 1; Z.richtig++;
      Z.ph = 'flug'; Z.flugT = 0; Z.ziel = seite; Z.fy = lerp(OBEN, ZIEL(), Z.p);
      Z.float = { s: wahl(d.biene ? SPR.biene : seite === 'L' ? SPR.gutL : SPR.gutR), t: .9, seite, herz: d.biene };
      if (d.biene){ konfetti(seite === 'L' ? 30 : 150, KY() - 30, 18); pieps(660, 0, .08, .05); pieps(880, .09, .12, .05); }
      else if (seite === 'L'){ pieps(520, 0, .05, .04); pieps(780, .05, .06, .04); }
      else { pieps(440, 0, .05, .04, 880); pieps(990, .06, .05, .04); }
    } else {
      Z.leben--; S.beben = .3; snd.fehler();
      pause('Falsch!', wahl(seite === 'L' ? SPR.falschL : SPR.falschR), 1.4);
    }
  }

  registriere({
    id: 'imker', name: 'Der Polizzen- Imker', titel: ['Polizzen-', 'Imker'],
    hilfe: ['Tippe links für Geschäft,', 'rechts für Party.', 'Biene passt immer.', 'Zu spät = eingeschlafen.'],
    figur: { blick: 'vorn', hemd: WEISS, aermel: '#37474f', haar: '#4e342e' },
    deko: (x, y) => {
      px(x + 10, y + 22, 14, 9, '#795548'); px(x + 10, y + 25, 14, 1, '#4e342e'); px(x + 15, y + 20, 4, 2, '#4e342e');
      px(x + 60, y + 21, 8, 10, GELB); px(x + 60, y + 19, 8, 3, WEISS); px(x + 68, y + 23, 3, 1, '#bdbdbd'); px(x + 70, y + 23, 1, 5, '#bdbdbd');
    },
    info: { key: 'rbarcade-imker-best', titel: 'Feierabend',
      raenge: [[32, 'Polizzen-Imker', 'Brille auf, Brille ab. Ein Profi.'], [22, 'Außendienst', 'Tagsüber Vertrag, nachts Polonaise.'],
               [14, 'Sachbearbeiter', 'Ordentlich abgelegt. Meistens.'], [8, 'Praktikant', 'Das Bier hat er unterschrieben.'],
               [3, 'Schadensfall', 'Wir melden das der Versicherung.'], [0, 'Totalschaden', 'Kein Selbstbehalt, keine Party.']],
      wort: n => n === 1 ? 'richtige Entscheidung' : 'richtige Entscheidungen',
      teil: n => `Der Polizzen-Imker: ${n} ${n === 1 ? 'richtige Entscheidung' : 'richtige Entscheidungen'}, Brille auf, Brille ab` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => { szene(); klaus(true, false, 0); },
    introDauer: 2.6,
    intro(u){
      /* Mit Brille und Koffer herein, Biene fliegt vorbei, Brille fliegt weg, Discokugel an. */
      szene();
      const y = KY(), party = u >= 1.35, x = u < .8 ? lerp(-16, MX, u / .8) : MX;
      const biene = (bx, bz) => { g.save(); g.translate(Math.round(bx) - 16, Math.round(bz) - 12); g.scale(2, 2); symbol('Biene', 0, 0); g.restore(); };
      if (party) for (let i = 0; i < 5; i++)
        px(MX + 4 + i * 17, 100, 12, y - 102, ['rgba(233,30,99,.28)', 'rgba(255,235,59,.24)', 'rgba(0,229,255,.24)'][(i + Math.floor(u * 6)) % 3]);
      klaus(!party, false, 0, x, false);
      if (!party){ px(x + 10, y - 26, 14, 10, '#795548'); px(x + 10, y - 22, 14, 1, '#4e342e'); px(x + 14, y - 28, 6, 2, '#4e342e'); }
      else { px(MX + 16, y - 12, 14, 10, '#795548'); px(MX + 16, y - 8, 14, 1, '#4e342e'); }
      if (u >= .7 && !party){
        const q = (u - .7) / .65, bx = lerp(W + 10, x + 2, q), bz = lerp(110, y - 46, q) + Math.sin(q * 12) * 8;
        biene(bx, bz);
      } else if (party){
        const a = (u - 1.35) * 5, bx = MX + Math.cos(a) * 30, bz = y - 62 + Math.sin(a) * 8;
        biene(bx, bz); herz(bx - 3, bz - 22, '#ff1744');
      }
      if (party && u < 2.4){
        const q = (u - 1.35) / 1.05, gx = lerp(MX, 14, q), gy = y - 46 - Math.sin(q * Math.PI) * 50 + q * 40;
        px(gx - 8, gy, 6, 6, SCHWARZ); px(gx - 6, gy + 2, 2, 2, '#90caf9'); px(gx + 2, gy, 6, 6, SCHWARZ); px(gx + 4, gy + 2, 2, 2, '#90caf9'); px(gx - 2, gy, 4, 2, SCHWARZ);
      }
      if (party){
        const dy = lerp(19, 98, Math.min(1, (u - 1.35) / .3));
        px(MX + 45, 19, 1, dy - 19, '#bdbdbd');
        g.save(); g.translate(MX + 29, dy); g.scale(2, 2); symbol('Discokugel', 0, 0); g.restore();
        if (Math.floor(u * 8) % 2) text('Party!', MX + 45, dy + 30, 1, GELB, 'c');
      }
      if (introKreuzt(.2) || introKreuzt(.5)) pieps(160, 0, .05, .04);
      if (introKreuzt(.75)) pieps(230, 0, .55, .02, 260, 'sawtooth');
      if (introKreuzt(1.35)){ pieps(660, 0, .08, .05); pieps(880, .09, .12, .05); [523, 659, 784, 1047].forEach((f, i) => pieps(f, .25 + i * .09, .08, .04)); }
    },
    neu(){
      Z = { punkte: 0, richtig: 0, leben: 3, n: 0, ding: null, ph: 'fall', p: 0, dur: 2.5, rt: 0, brille: true, wechsel: 0,
            flugT: 0, ziel: 'L', fy: 0, float: null, letzteBiene: 0, letzterName: '', schlaf: false, spaete: 0, warte: 0 };
      neuesDing();
    },
    tipp(p){ entscheide(p ? (p.x < MX ? 'L' : 'R') : ''); },
    taste(k, unten){
      if (!unten) return;
      if (k === 'ArrowLeft' || k === 'a') entscheide('L');
      else if (k === 'ArrowRight' || k === 'd') entscheide('R');
      else if ((k === ' ' || k === 'Enter') && Z.ph === 'pause') entscheide('');
    },
    update(dt){
      if (Z.wechsel > 0) Z.wechsel -= dt;
      if (Z.schlaf){ const z = Math.floor(S.t * 3) % 3, x = MX, y = KY(); text('Z', x + 18, y - 40 - z * 4, 1, WEISS); if (z) text('Z', x + 26, y - 52 - z * 3, 2, WEISS); }
      if (Z.float){ Z.float.t -= dt; if (Z.float.t <= 0) Z.float = null; }
      if (Z.ph === 'fall'){
        Z.p += dt / Z.dur;
        if (Z.p >= 1){
          Z.p = 1; Z.leben--; Z.schlaf = true; S.beben = .2; snd.fehler(); pieps(220, .2, .3, .04, 110, 'triangle');
          pause('Zu spät!', Z.spaete++ ? wahl(SPR.spaet) : SPR.spaet[0], 1.5);
        }
      } else if (Z.ph === 'flug'){
        Z.flugT += dt / .22;
        if (Z.flugT >= 1){ Z.ph = 'warte'; Z.warte = .12; }
      } else if (Z.ph === 'warte'){
        Z.warte -= dt; if (Z.warte <= 0) neuesDing();
      } else if (Z.ph === 'pause'){
        Z.rt -= dt;
        if (Z.rt <= 0){
          S.msg = null; Z.schlaf = false;
          if (Z.leben <= 0){ ende(); return; }
          neuesDing();
        }
      }
    },
    zeichne(){
      szene();
      if (Z.n <= 3 && Z.ph === 'fall' && Math.floor(S.t * 3) % 2){
        text('Hier tippen', MX / 2, 48, 1, GELB, 'c'); text('Hier tippen', MX + MX / 2, 48, 1, GELB, 'c');
      }
      klaus(Z.brille, Z.schlaf, Z.wechsel);
      const d = Z.ding;
      if (d && (Z.ph === 'fall' || Z.ph === 'pause')){
        const y = lerp(OBEN, ZIEL(), Z.p);
        if (Z.ph === 'fall' && Z.p > .7 && Math.floor(S.t * 10) % 2) px(MX - CW / 2 - 3, y - 3, CW + 6, CH + 6, '#d32f2f');
        karte(d, MX, y, 1);
      } else if (d && Z.ph === 'flug'){
        const q = Math.min(1, Z.flugT), tx = Z.ziel === 'L' ? 22 : 157;
        karte(d, lerp(MX, tx, q), lerp(Z.fy, KY() - 30, q), lerp(1, .3, q));
      }
      if (Z.float){
        const f = Z.float, fx = f.seite === 'L' ? MX / 2 : MX + MX / 2, fy = 70 - (.9 - f.t) * 20;
        text(f.s, fx + 1, fy + 1, 1, SCHWARZ, 'c'); text(f.s, fx, fy, 1, f.herz ? '#ff80ab' : GELB, 'c');
        if (f.herz) herz(fx - 3, fy - 10, '#ff1744');
      }
      kopfzeile('Richtig', pad3(Z.punkte), Z.leben);
      if (S.msg && Z.ph === 'pause' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();
