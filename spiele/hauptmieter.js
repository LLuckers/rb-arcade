/* RB ARCADE – Der Hauptmieter (Kay). Bier ausliefern auf dem Rennrad, siehe ENTWICKLER.md */
(() => {
  /* Sprüche für den Kasten: höchstens 52 Zeichen */
  const SPR = {
    lief: ['Wie bestellt.', 'Trinkgeld: ein Schulterklopfen.', 'Als Hauptmieter darf er das.', 'Prost! Der Schaum ist noch drauf.',
           'Zustellung ohne Unterschrift.', 'Noch kalt. Profi halt.', 'Lieferzeit: unter einer Polka.'],
    krug: ['Die Kaution ist weg.', 'Putzplan? Macht der Untermieter.', 'Scherben bringen Glück. Angeblich.',
           'Das zahlt die WG-Kasse.', 'Der Asphalt hat auch Durst.', 'Steht so nicht im Mietvertrag.'],
    leer: ['Kein Krug mehr. Der Durst bleibt.', 'Zurück in die WG. Die ist eh gemütlich.', 'Die Kaution reicht nicht mehr.',
           'Der Untermieter kehrt die Scherben.', 'Tablett leer, Mietvertrag unbefristet.'],
    wind: ['Gegenwind!', 'Föhnsturm!', 'Böe von vorn!'],
  };
  const GRUPPE = { Wegi: 'Wegi stösst mit der Ferse an.', Tobi: 'Tobi trinkt aus. Wer sonst.', Schüdi: 'Schüdi tanzt vor Freude. Das Knie zwickt.',
    Bicka: 'Bicka lacht über den eigenen Witz.', Gery: 'Gery hätte lieber ein Craft-Bier.', Klaus: 'Klaus lässt es gleich versichern.',
    Bensch: 'Bensch stellt es ordentlich ab.', Dronca: 'Dronca trinkt es langsam. Sehr langsam.', Lux: 'Lux nickt. Mehr sagt er nicht.',
    Dangl: 'Dangl hat schon einen Spitznamen für dich.', Schmölli: 'Schmölli bleibt bis zum Schluss.', Koch: 'Koch trinkt es mit Vollgas.' };
  const KX = 62, RY = () => H - 56, SLOT = [-24, -8, 8, 24];
  let Z;

  function linie(x0, y0, x1, y1, c, d = 1){
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) px(lerp(x0, x1, i / n), lerp(y0, y1, i / n), d, d, c);
  }
  function meldung(kopf, zeile, gut){ S.msg = { kopf, zeilen: umbruch(zeile, 26), gut }; Z.msgT = S.t; }

  function tempo(){ return Math.min(125, 38 + Z.zeit * 1.35) * (Z.wind > 0 ? .82 : 1); }

  function krugWeg(seite){
    const i = seite > 0 ? Z.slots.lastIndexOf(true) : Z.slots.indexOf(true);
    if (i < 0) return;
    Z.slots[i] = false; Z.kruege--;
    Z.flug.push({ x: KX - 4 + SLOT[i] / 2.2, y: RY() - 42 - Z.hub, vx: seite * rnd(25, 50), vy: -rnd(40, 70) });
    Z.a = seite * .4; Z.w = 0; Z.ruhe = .9; S.beben = .3; snd.fehler();
    if (Z.kruege <= 0){
      Z.ph = 'aus'; Z.rt = 2.8; meldung('Leer!', wahl(SPR.leer), false);
    } else meldung('Klirr!', wahl(SPR.krug), false);
  }

  function stoss(st){ Z.w += (Math.random() < .5 ? -1 : 1) * st * (1 + Z.zeit * .035); Z.w = clamp(Z.w, -3.2, 3.2); }

  function kippen(seite){
    if (Z.ph === 'aus'){ if (Z.rt < 1.8) Z.rt = .01; return; }
    Z.w = clamp(Z.w + seite * .75, -3.2, 3.2); Z.halt = seite; Z.tipps++;
    pieps(seite < 0 ? 523 : 659, 0, .03, .025);
  }

  function spawne(){
    const vorn = Z.weg + W + 30;
    while (Z.lochWeg < vorn){
      Z.loecher.push({ x: Z.lochWeg, art: Math.random() < .55 ? 'loch' : 'welle', hit: false });
      Z.lochWeg += rnd(70, 150) * Math.max(.45, 1 - Z.zeit * .009);
    }
    while (Z.gastWeg < vorn){
      Z.gastNr++;
      let name = '';
      if (Z.gastNr % 3 === 0){ const frei = Object.keys(GRUPPE).filter(n => n !== Z.letzterName); name = wahl(frei); Z.letzterName = name; }
      const look = name ? aussehen(name) : { haar: wahl(HAARE), hemd: wahl(HEMDEN), aermel: wahl(HEMDEN) };
      Z.gaeste.push({ x: Z.gastWeg, name, look, done: false, ok: false });
      Z.gastWeg += rnd(210, 260);
    }
  }

  /* Tablett mit Krügen, schräg. cx/cy = Mitte der Auflage, b = halbe Breite, k = Krugbreite */
  function tablett(cx, cy, ang, b, k, slots, rutsch){
    const t = Math.tan(ang);
    for (let i = -b; i <= b; i++) px(cx + i, cy + Math.round(i * t), 1, Math.max(2, Math.round(k / 4)), '#cfcfcf');
    px(cx - b, cy - Math.round(b * t) - 1, 1, 2, '#9e9e9e'); px(cx + b, cy + Math.round(b * t) - 1, 1, 2, '#9e9e9e');
    const f = b / 24;
    SLOT.forEach((o, i) => {
      if (!slots[i]) return;
      const sx = Math.round(o * f + rutsch), sy = cy + Math.round(sx * t), kh = Math.round(k * 1.3);
      px(cx + sx - k / 2, sy - kh, k, kh, '#ffb300'); px(cx + sx - k / 2, sy - kh, k, Math.max(1, Math.round(k / 3)), WEISS);
      if (k > 4) px(cx + sx + k / 2, sy - kh + 3, 2, kh - 5, '#e0e0e0');
    });
  }

  function anzeige(){
    const cx = W / 2, cy = 46, ang = clamp(Z.a, -1.2, 1.2) * .55;
    px(cx - 44, 21, 88, 46, 'rgba(0,0,0,.45)');
    tablett(cx, cy, ang, 32, 9, Z.slots, Z.a * 4);
    px(cx - 2, cy + 3, 4, 6, '#cfcfcf');
    const bx = 22, bw = W - 44, by = 58;
    px(bx, by, bw, 7, '#c62828');
    px(bx + bw * .125, by, bw * .75, 7, '#f9a825');
    px(bx + bw * .3, by, bw * .4, 7, '#43a047');
    const mx = Math.round(cx + clamp(Z.a, -1, 1) * bw / 2);
    px(mx - 2, by - 3, 5, 13, SCHWARZ); px(mx - 1, by - 2, 3, 11, WEISS);
  }

  function landschaft(weg, z){
    const ry = RY();
    const HIM = ['#6fbbe8', '#86c7ee', '#9fd4f3', '#b8e0f7', '#d0ecfa'];
    const bh = Math.ceil((ry - 19) / HIM.length);
    HIM.forEach((c, i) => px(0, i * bh, W, bh + 1, c));
    px(140, 74, 18, 18, '#fff3a0'); px(142, 72, 14, 22, '#fff3a0'); px(138, 76, 22, 14, '#fff3a0');
    const wolkenRaum = Math.max(30, ry - 190);
    for (let i = 0; i < 5; i++){
      const x = Math.round(((i * 97 - weg * .06) % (W + 70) + W + 70) % (W + 70)) - 40, y = 84 + (i * 41) % wolkenRaum;
      px(x, y + 4, 34, 6, WEISS); px(x + 6, y, 16, 6, WEISS); px(x + 18, y + 2, 10, 4, WEISS); px(x + 2, y + 9, 30, 1, '#dbeefa');
    }
    const off0 = weg * .05;
    for (let x = 0; x < W; x += 2){
      const u = x + off0, h = Math.round(38 + Math.sin(u * .021) * 22 + Math.abs(Math.sin(u * .057)) * 16);
      px(x, ry - 30 - h, 2, h, '#8fa9c4');
      if (h > 58) px(x, ry - 30 - h, 2, Math.min(6, h - 58), '#f4f8fb');
    }
    const off1 = weg * .15;
    for (let x = 0; x < W; x += 3){
      const h = Math.round(22 + Math.sin((x + off1) * .03) * 9 + Math.sin((x + off1) * .071) * 5);
      px(x, ry - 24 - h, 3, h + 10, '#6aa36a');
    }
    const off2 = weg * .45, k0 = Math.floor(off2 / 64);
    for (let k = k0; k < k0 + 5; k++){
      const x = Math.round(k * 64 - off2), art = ((k * 7919) % 5 + 5) % 5, by = ry - 14;
      if (art === 0 || art === 3){
        px(x + 10, by - 9, 3, 9, '#6d4c41'); px(x + 4, by - 23, 15, 15, '#2e7d32'); px(x + 6, by - 26, 11, 4, '#388e3c');
      } else if (art === 1){
        px(x + 2, by - 22, 34, 22, '#f5e6c8'); for (let r = 0; r < 6; r++) px(x + r * 3, by - 28 + r, 40 - r * 6, 1, '#b23a2a');
        px(x, by - 23, 38, 2, '#b23a2a');
        px(x + 7, by - 17, 6, 6, '#64b5f6'); px(x + 24, by - 17, 6, 6, '#64b5f6'); px(x + 16, by - 10, 6, 10, '#6d4c41');
        px(x + 11, by - 32, 16, 9, SCHWARZ); text('WG', x + 19, by - 31, 1, GELB, 'c');
      } else if (art === 2){
        px(x + 4, by - 18, 28, 18, '#cfd8dc'); px(x + 2, by - 20, 32, 3, '#546e7a');
        px(x + 8, by - 13, 5, 5, '#ffe082'); px(x + 22, by - 13, 5, 5, '#ffe082');
      } else {
        px(x + 14, by - 22, 2, 22, '#555'); px(x + 8, by - 30, 14, 9, WEISS); text('P', x + 15, by - 29, 1, '#1565c0', 'c');
      }
    }
    px(0, ry - 14, W, 8, '#bdbdbd');
    for (let x = -((weg * 1) % 16); x < W; x += 16) px(x, ry - 14, 1, 8, '#9e9e9e');
    px(0, ry - 6, W, 15, '#4f4f4f'); px(0, ry - 6, W, 1, '#3a3a3a');
    for (let x = -((weg) % 24); x < W; x += 24) px(x, ry + 3, 10, 1, '#e0e0e0');
    px(0, ry + 9, W, H - ry - 9, '#6aa84f');
    for (let x = -((weg) % 20); x < W; x += 20){ px(x + 3, ry + 14, 1, 2, '#4e8a3a'); px(x + 11, ry + 22, 1, 2, '#4e8a3a'); }
    if (z){
      for (const l of z.loecher){
        const x = Math.round(l.x - weg);
        if (x < -20 || x > W + 20) continue;
        if (l.art === 'loch'){ px(x - 5, ry - 1, 10, 3, '#262626'); px(x - 3, ry - 2, 6, 1, '#262626'); }
        else { px(x - 7, ry - 2, 14, 2, '#6a6a6a'); px(x - 4, ry - 4, 8, 2, '#6a6a6a'); }
      }
      for (const s of z.scherben){ const x = Math.round(s.x - weg); if (x > -6 && x < W + 6){ px(x, ry + s.y, 2, 1, s.c); px(x + 3, ry + s.y + 1, 1, 1, WEISS); } }
    }
  }

  function gast(q){
    const x = Math.round(q.x - Z.weg), y = RY() - 8;
    if (x < -14 || x > W + 14) return;
    const o = Object.assign({ blick: 'vorn', mund: 'froh' }, q.look);
    if (!q.done) o.arme = 'hoch';
    else if (!q.ok) o.mund = 'traurig';
    figur(x, y, o);
    if (q.done && q.ok){ px(x + 6, y - 19, 4, 6, '#ffb300'); px(x + 6, y - 20, 4, 1, WEISS); }
    if (q.name){ const w = tw(q.name) + 4; px(x - w / 2, y + 1, w, 9, GELB); text(q.name, x, y + 2, 1, SCHWARZ, 'c'); }
    if (!q.done && x < W && x > KX + 20){ px(x - 14, y - 41, 28, 11, WEISS); px(x - 2, y - 30, 3, 2, WEISS); text('Bier!', x, y - 39, 1, SCHWARZ, 'c'); }
  }

  function kay(z, daumen){
    const ry = RY() - (z ? Math.round(z.hub) : 0), weg = z ? z.weg : S.t * 50;
    const ang = z ? clamp(z.a, -1.2, 1.2) * .5 : Math.sin(S.t * 2) * .15;
    const RAD = [[-12, -7], [13, -7]];
    RAD.forEach(([dx, dy]) => {
      const cx = KX + dx, cy = ry + dy;
      for (let i = 0; i < 20; i++){ const w = i * Math.PI / 10; px(cx + Math.cos(w) * 7 - .5, cy + Math.sin(w) * 7 - .5, 2, 2, '#222'); }
      const r = weg * .14;
      for (let s = 0; s < 3; s++){ const w = r + s * 2.09; linie(cx, cy, cx + Math.cos(w) * 6, cy + Math.sin(w) * 6, '#9e9e9e'); }
      px(cx - 1, cy - 1, 2, 2, '#555');
    });
    const R = [KX - 12, ry - 7], BB = [KX - 1, ry - 6], SA = [KX - 4, ry - 17], HD = [KX + 9, ry - 18], F = [KX + 13, ry - 7];
    const ROT = '#e53935';
    linie(...R, ...BB, ROT); linie(...R, ...SA, ROT); linie(...SA, ...BB, ROT); linie(...SA, ...HD, ROT); linie(...HD, ...BB, ROT); linie(...HD, ...F, ROT);
    px(KX - 7, ry - 19, 7, 2, SCHWARZ); px(KX + 9, ry - 21, 5, 2, '#333'); px(KX + 13, ry - 21, 2, 5, '#333');
    const c = weg * .12;
    px(BB[0] + Math.cos(c) * 4 - 1, BB[1] + Math.sin(c) * 4, 3, 1, '#222'); px(BB[0] - Math.cos(c) * 4 - 1, BB[1] - Math.sin(c) * 4, 3, 1, '#222');
    const fx = KX - 2, fy = ry - 7;
    figur(fx, fy, { blick: 'seite', bein: 1 + Math.floor(c / Math.PI) % 2, hemd: WEISS, aermel: WEISS, haar: '#2b2b2b' });
    if (daumen){ linie(fx + 1, fy - 17, fx + 7, fy - 23, WEISS, 2); px(fx + 6, fy - 26, 3, 3, HAUT); px(fx + 7, fy - 29, 1, 3, HAUT); }
    else { linie(fx + 1, fy - 17, KX + 9, ry - 21, WEISS, 2); px(KX + 9, ry - 22, 2, 2, HAUT); }
    px(fx + 1, fy - 18, 3, 2, SCHWARZ);
    px(fx - 4, fy - 27, 9, 3, '#1e88e5'); px(fx - 5, fy - 25, 2, 1, '#1e88e5');
    px(fx - 4, fy - 34, 2, 16, WEISS); px(fx - 4, fy - 36, 2, 2, HAUT);
    tablett(fx - 3, fy - 37, ang, 11, 3, z ? z.slots : [true, true, true, true], z ? z.a * 1.5 : 0);
    if (z) for (const m of z.flug){ px(m.x - 2, m.y - 3, 4, 5, '#ffb300'); px(m.x - 2, m.y - 3, 4, 1, WEISS); }
  }

  registriere({
    id: 'hauptmieter', name: 'Der Hauptmieter', titel: ['Haupt-', 'mieter'],
    hilfe: ['Kay liefert Bier per Rad.', 'Halte das Tablett gerade!', 'Links tippen = links,', 'rechts tippen = rechts.'],
    figur: { blick: 'vorn', hemd: WEISS, aermel: WEISS, haar: '#2b2b2b', mund: 'froh' },
    deko: (x, y) => {
      px(x + 47, y + 13, 14, 2, '#cfcfcf'); px(x + 48, y + 7, 4, 6, '#ffb300'); px(x + 55, y + 7, 4, 6, '#ffb300');
      px(x + 48, y + 6, 4, 1, WEISS); px(x + 55, y + 6, 4, 1, WEISS); px(x + 49, y + 15, 2, 6, WEISS);
    },
    info: { key: 'rbarcade-hauptmieter-best', titel: 'Scherben',
      raenge: [[18, 'Der Hauptmieter', 'Die WG gehört jetzt dir. Fast.'], [13, 'Oberkellner', 'Tablett ruhig, Puls auch.'],
               [8, 'Aushilfe', 'Kommt an. Meistens mit Schaum.'], [4, 'Zwischenmieter', 'Bleibt nicht lang, liefert kurz.'],
               [1, 'Mitbewohner', 'Einmal geliefert, dann Couch.'], [0, 'Untermieter', 'Putzplan statt Bier. Pech.']],
      wort: n => n === 1 ? 'Lieferung mit Schaum' : 'Lieferungen mit Schaum',
      teil: n => `Der Hauptmieter: ${n} ${n === 1 ? 'Bier' : 'Biere'} am Rennrad ausgeliefert` },
    punkte: () => Z.lief, dbg: () => Z,
    hintergrund: () => { landschaft(S.t * 40, null); kay(null); },
    introDauer: 2.5,
    intro(u){
      /* Kay radelt herein, Schlagloch, das Tablett wackelt fast über die Kante, er fängt es ab: Daumen hoch */
      const weg = u * 60, LOCH = 1.0, FANG = 1.85;
      const t = u - LOCH, wackel = t > 0 && u < FANG;
      const a = wackel ? Math.sin(t * 11) * Math.min(.98, .55 + t * .6) : u >= FANG ? Math.sin((u - FANG) * 14) * .2 * Math.max(0, 1 - (u - FANG) * 3) : Math.sin(u * 3) * .08;
      const hub = t > 0 && t < .4 ? Math.round(Math.sin(t / .4 * Math.PI) * 3) : 0;
      /* doppelt so gross, damit man das Wackeln sieht: Bodenlinie bleibt unten */
      g.save(); g.translate(0, H); g.scale(2, 2); g.translate(0, -H);
      landschaft(weg, { loecher: [{ x: KX + 13 + LOCH * 60, art: 'loch' }], scherben: [] });
      const dx = Math.round(lerp(-100, 0, 1 - Math.pow(1 - clamp(u / .8, 0, 1), 3)));
      g.translate(dx, 0);
      kay({ hub: -hub, weg, a, slots: [true, true, true, true], flug: [] }, u >= FANG);
      g.restore();
      const ty = H - 2 * (H - (RY() - 44)), kx = 2 * KX;
      if (wackel && Math.floor(u * 8) % 2){ text('!', kx - 44, ty - 22, 3, '#ff1744', 'c'); text('!', kx + 34, ty - 16, 3, '#ff1744', 'c'); }
      if (u >= FANG + .1){ px(10, ty + 4, 76, 20, WEISS); px(86, ty + 10, 5, 4, WEISS); text('Passt!', 48, ty + 7, 2, SCHWARZ, 'c'); }
      if (introKreuzt(LOCH)){ pieps(90, 0, .1, .07, 50, 'triangle'); S.beben = .2; }
      for (const z of [1.15, 1.4, 1.62]) if (introKreuzt(z)) pieps(2200, 0, .04, .03, 1800);
      if (introKreuzt(FANG)) snd.klingel();
    },
    neu(){
      Z = { lief: 0, kruege: 4, slots: [true, true, true, true], zeit: 0, weg: 0, a: .05, w: 0, halt: 0, drang: Math.random() < .5 ? -1 : 1, drangT: 2.5,
        wind: 0, windT: 22, windTxt: '', ruhe: 0, hub: 0, hubV: 0, loecher: [], lochWeg: 170, gaeste: [], gastWeg: 150, gastNr: 0, letzterName: '',
        flug: [], scherben: [], ph: 'fahrt', rt: 0, msgT: -9, tipps: 0 };
    },
    tipp(p){ if (!p) return; kippen(p.x < W / 2 ? -1 : 1); },
    los(){ if (Z) Z.halt = 0; },
    taste(k, unten){
      const s = k === 'ArrowLeft' || k === 'a' || k === 'A' ? -1 : k === 'ArrowRight' || k === 'd' || k === 'D' ? 1 : 0;
      if (unten){ if (s) kippen(s); else if ((k === ' ' || k === 'Enter') && Z.ph === 'aus') kippen(1); }
      else if (s && Z.halt === s) Z.halt = 0;
    },
    update(dt){
      const v = Z.ph === 'aus' ? Math.max(0, tempo() * Math.min(1, Z.rt / 2)) : tempo();
      Z.weg += v * dt;
      for (const m of Z.flug){ m.vy += 320 * dt; m.x += m.vx * dt; m.y += m.vy * dt; }
      Z.flug = Z.flug.filter(m => {
        if (m.y < RY() + 2) return true;
        konfetti(m.x, RY(), 14);
        [2600, 1900, 3100, 1500].forEach((f, i) => pieps(f, i * .03, .05, .035, f * .5));
        for (let i = 0; i < 6; i++) Z.scherben.push({ x: m.x + Z.weg + rnd(-8, 8), y: Math.round(rnd(-2, 6)), c: wahl(['#ffb300', '#e0e0e0', '#bfe9ff']) });
        return false;
      });
      Z.scherben = Z.scherben.filter(s => s.x - Z.weg > -20);
      Z.hubV -= Z.hub * 90 * dt; Z.hubV *= 1 - 6 * dt; Z.hub = Math.max(0, Z.hub + Z.hubV * dt);
      if (Z.ph === 'aus'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; ende(); }
        return;
      }
      Z.zeit += dt;
      spawne();
      /* Neigung: Drang in eine Richtung, Wind, und je schiefer, desto schneller kippt es weiter */
      Z.drangT -= dt;
      if (Z.drangT <= 0){ Z.drang = -Z.drang; Z.drangT = rnd(1.8, 3.6); }
      Z.windT -= dt;
      if (Z.wind > 0){ Z.wind -= dt; }
      else if (Z.windT <= 0){ Z.wind = rnd(3, 4.5); Z.windT = rnd(8, 12); Z.windTxt = wahl(SPR.wind); pieps(180, 0, .5, .03, 90, 'sawtooth'); }
      if (Z.ruhe > 0) Z.ruhe -= dt;
      else {
        let m = (.4 + Z.zeit * .028) * Z.drang + Z.a * 2;
        if (Z.wind > 0) m -= .45 + Z.zeit * .006;
        Z.w += m * dt;
      }
      if (Z.halt) Z.w += Z.halt * 3 * dt;
      Z.w = clamp(Z.w * (1 - 1.1 * dt), -3.2, 3.2);
      Z.a += Z.w * dt;
      /* Schlaglöcher und Bodenwellen am Vorderrad */
      for (const l of Z.loecher){
        if (l.hit || l.x - Z.weg > KX + 13) continue;
        l.hit = true;
        if (l.art === 'loch'){ stoss(rnd(.7, 1.1)); S.beben = .15; Z.hubV = -30; pieps(90, 0, .08, .06, 50, 'triangle'); }
        else { stoss(rnd(.35, .6)); Z.hubV = 60; pieps(200, 0, .1, .04, 320, 'triangle'); }
      }
      Z.loecher = Z.loecher.filter(l => l.x - Z.weg > -30);
      if (Math.abs(Z.a) >= 1) krugWeg(Math.sign(Z.a));
      if (Z.ph === 'aus') return;
      for (const q of Z.gaeste){
        if (q.done || q.x - Z.weg > KX) continue;
        q.done = true; q.ok = Z.kruege > 0;
        if (q.ok){
          Z.lief++; snd.klingel(); konfetti(q.x - Z.weg, RY() - 30, 12);
          meldung('Geliefert!', q.name && Math.random() < .7 ? GRUPPE[q.name] : wahl(SPR.lief), true);
        }
      }
      Z.gaeste = Z.gaeste.filter(q => q.x - Z.weg > -30);
    },
    zeichne(){
      landschaft(Z.weg, Z);
      for (const q of Z.gaeste) gast(q);
      kay(Z);
      if (Z.wind > 0){
        for (let i = 0; i < 9; i++){ const x = W - ((S.t * 260 + i * 47) % (W + 40)), y = 74 + (i * 29) % Math.max(40, RY() - 90); px(x, y, 14, 1, 'rgba(255,255,255,.8)'); }
        px(W / 2 - 40, 70, 80, 11, SCHWARZ); text(Z.windTxt, W / 2, 72, 1, Math.floor(S.t * 6) % 2 ? WEISS : GELB, 'c');
      }
      anzeige();
      kopfzeile('Geliefert', pad3(Z.lief), '');
      for (let i = 0; i < 4; i++){ const x = W - 11 - i * 9; px(x, 5, 6, 9, i < Z.kruege ? '#ffb300' : '#444'); px(x, 5, 6, 2, i < Z.kruege ? WEISS : '#555'); px(x + 6, 7, 1, 5, i < Z.kruege ? '#e0e0e0' : '#444'); }
      if (Z.zeit < 5 && Z.ph === 'fahrt'){
        const y = Math.round(H * .5);
        px(4, y, W - 8, 25, SCHWARZ);
        text('< Links tippen: links', W / 2, y + 3, 1, GELB, 'c');
        text('Rechts tippen: rechts >', W / 2, y + 14, 1, GELB, 'c');
      }
      if (S.msg && (Z.ph === 'aus' || S.t - Z.msgT < 1.3)) kasten(S.msg.kopf, S.msg.zeilen, S.msg.gut ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
