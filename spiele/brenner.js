/* RB ARCADE – Der Dauerbrenner (Bicka). Ofen im grünen Bereich halten, während er über die eigenen Witze lacht. */
(() => {
  const SPR = {
    aus: ['Ofen aus. Bicka lacht trotzdem.', 'Kalt. Aber der Witz war gut, sagt er.', 'Die Glut ist weg. Der Witz bleibt.',
          'Aus. Er heizt morgen um vier wieder an.', 'Ofen kalt, Hotelgäste frieren.', 'Ausgegangen. Er erzählt den Witz nochmal.'],
    anlauf: ['Kennst den?', 'Pass auf, der is guat!', 'Kommt a Kachel zum Arzt...', 'Sagt der Ofen zum Kamin...',
             'Den hab i selber erfunden!', 'Wartet, der is lustig!', 'Was is braun und heizt?'],
    tag: { 24: '24 Stunden. Er arbeitet weiter.', 48: '48 Stunden. Kaffee Nummer 31.', 72: '72 Stunden. Schlafen tun andere.',
           96: '96 Stunden. Die Gäste fragen schon.' },
    tagSonst: 'Noch ein Tag. Er arbeitet weiter.',
  };
  /* Stellschrauben */
  const K = { acc: 1.4, vHeiz: .56, vKuehl: .44, zb0: .32, zbMin: .10, zbRate: .0036, amp0: .08, ampRate: .006, ampMax: .3,
              om0: .28, omRate: .007, omMax: .95, drain: .44, erhol: .12, stossV: .55, stossT: .075 };
  let Z;
  /* Thermometer: oben TT, unten TB() (Temperatur 1 oben, 0 unten) */
  const TX = 148, TWD = 12, TT = 48, TB = () => H - 82;
  const OX = 10, OW = 84, OT = 58, BODEN = () => H - 40;
  const tempY = t => lerp(TB(), TT, t);

  function wand(){
    px(0, 0, W, H, '#4e342e');
    for (let y = 20; y < BODEN(); y += 12) for (let x = (y / 12) % 2 ? -10 : 0; x < W; x += 20) px(x, y, 19, 11, (x + y) % 3 ? '#5d4037' : '#573b33');
    px(0, BODEN(), W, H - BODEN(), '#3e2723');
    for (let x = 0; x < W; x += 24) px(x, BODEN() + 6, 22, 2, '#4e342e');
  }
  /* Kachelofen. temp 0..1, glut 0..1 */
  function ofen(temp, glut, wack){
    const x = OX + wack, y = OT, h = BODEN() - OT;
    px(x - 3, y - 6, OW + 6, 7, '#6d4c41');
    px(x - 3, y - 7, OW + 6, 1, '#8d6e63');
    px(x, y, OW, h, '#2e6b4f');
    for (let ty = y; ty < y + h - 6; ty += 14) for (let tx = x; tx < x + OW; tx += 14){
      const th = Math.min(12, y + h - 5 - ty);
      px(tx + 1, ty + 1, 12, th, '#3f8d68'); px(tx + 1, ty + 1, 12, 2, '#5bb08a'); if (th > 9) px(tx + 4, ty + 5, 6, 4, '#357a5a');
    }
    const glueh = clamp((temp - .72) / .28, 0, 1);
    if (glueh > 0) px(x, y, OW, h, `rgba(255,${Math.round(90 - glueh * 60)},0,${(glueh * .45).toFixed(2)})`);
    /* Feuerfenster */
    const fx = x + 20, fw = OW - 40, fy = BODEN() - 66, fh = 40;
    px(fx - 3, fy - 3, fw + 6, fh + 6, '#212121'); px(fx - 3, fy - 3, fw + 6, 1, '#9e9e9e');
    px(fx, fy, fw, fh, '#140a05');
    if (glut > 0){
      const n = 7, hoch = clamp(temp, .05, 1) * (fh - 6) * clamp(glut * 2, .25, 1);
      for (let i = 0; i < n; i++){
        const fl = Math.sin(S.t * 13 + i * 2.1) * .5 + .5, fhh = Math.max(2, hoch * (.55 + fl * .45) * (i % 2 ? .8 : 1));
        const bx = fx + 2 + i * (fw - 4) / n, bw = Math.ceil((fw - 4) / n);
        px(bx, fy + fh - fhh, bw, fhh, temp > .85 ? '#ffeb3b' : '#e65100');
        px(bx + 1, fy + fh - fhh * .65, bw - 2, fhh * .65, temp > .85 ? WEISS : '#ff9800');
        px(bx + 2, fy + fh - fhh * .3, Math.max(1, bw - 4), fhh * .3, '#ffeb3b');
      }
    }
    px(fx, fy + fh - 4, fw, 4, glut > 0 ? '#bf360c' : '#424242');
    for (let i = 0; i < fw; i += 5) px(fx + i, fy + 2, 1, fh - 4, 'rgba(0,0,0,.45)');
    px(x - 2, BODEN() - 4, OW + 4, 4, '#6d4c41');
    /* Ofenrohr */
    px(x + OW / 2 - 4, 19, 8, y - 25, '#424242'); px(x + OW / 2 - 4, 19, 2, y - 25, '#616161');
  }
  function thermo(temp, zm, zb, gefahr){
    const tb = TB();
    px(TX - 2, TT - 4, TWD + 4, tb - TT + 8, '#212121');
    px(TX, TT - 2, TWD, tb - TT + 4, '#eeeeee');
    const z1 = tempY(Math.min(1, zm + zb / 2)), z0 = tempY(Math.max(0, zm - zb / 2));
    px(TX, z1, TWD, z0 - z1, gefahr && Math.floor(S.t * 8) % 2 ? '#a5d6a7' : '#43a047');
    px(TX - 5, z1, 3, 1, '#43a047'); px(TX + TWD + 2, z1, 3, 1, '#43a047');
    px(TX - 5, z0, 3, 1, '#43a047'); px(TX + TWD + 2, z0, 3, 1, '#43a047');
    for (let i = 1; i < 10; i++) px(TX, tempY(i / 10), 3, 1, '#9e9e9e');
    const y = tempY(temp);
    px(TX + 4, y, TWD - 8, tb - y + 4, '#d32f2f');
    px(TX - 4, y - 1, TWD + 8, 2, SCHWARZ);
    px(TX - 3, tb + 2, TWD + 6, 12, '#212121'); px(TX - 1, tb + 3, TWD + 2, 9, '#d32f2f'); px(TX + 1, tb + 4, 3, 3, '#ef9a9a');
    text('HEISS', TX + TWD / 2, TT - 13, 1, '#ff8a65', 'c');
    text('KALT', TX + TWD / 2, tb + 17, 1, '#90caf9', 'c');
  }
  function bicka(x, y, lacht, erzaehlt){
    const hupf = lacht ? Math.floor(S.t * 14) % 2 : 0;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2);
    figur(0, 0, { blick: 'vorn', arme: lacht ? 'hoch' : erzaehlt ? 'breit' : '', mund: lacht || erzaehlt ? 'froh' : '',
      hupf, hemd: '#8d4a1f', aermel: '#8d4a1f', haar: '#3b2a1a' });
    px(-4, -16 - hupf, 8, 6, '#5d3a1a'); /* Schürze */
    if (lacht){ px(-2, -20 - hupf, 4, 2, SCHWARZ); px(-1, -19 - hupf, 2, 1, '#d32f2f'); } /* offener Mund */
    g.restore();
  }
  function blase(x, y, zeilen, gross){
    const sc = gross ? 2 : 1, w = Math.max(...zeilen.map(z => tw(z, sc))) + 8, h = zeilen.length * 9 * sc + 5;
    const bx = clamp(x - w / 2, 2, W - w - 2);
    px(bx, y - h, w, h, WEISS); px(bx + 1, y - h - 1, w - 2, 1, WEISS); px(bx + 1, y, w - 2, 1, WEISS);
    px(x - 2, y + 1, 4, 3, WEISS); px(x - 1, y + 4, 2, 2, WEISS);
    zeilen.forEach((z, i) => text(z, bx + w / 2, y - h + 3 + i * 9 * sc, sc, SCHWARZ, 'c'));
  }
  const uhr = h => String((6 + h) % 24).padStart(2, '0') + ':00';

  registriere({
    id: 'brenner', name: 'Der Dauerbrenner', titel: ['Dauer-', 'brenner'],
    hilfe: ['Halten heizt, Loslassen', 'kühlt. Bleib im Grünen.', 'Achtung, wenn Bicka', 'über seine Witze lacht!'],
    figur: { blick: 'vorn', mund: 'froh', hemd: '#8d4a1f', aermel: '#8d4a1f', haar: '#3b2a1a' },
    deko: (x, y) => {
      px(x + 58, y + 10, 18, 24, '#2e6b4f'); px(x + 59, y + 11, 7, 7, '#3f8d68'); px(x + 68, y + 11, 7, 7, '#3f8d68');
      px(x + 62, y + 22, 10, 8, '#140a05'); px(x + 63, y + 25, 8, 5, '#e65100'); px(x + 65, y + 27, 4, 3, '#ffeb3b');
      px(x + 65, y + 2, 4, 8, '#424242');
    },
    info: { key: 'rbarcade-brenner-best', titel: 'Ofen aus',
      raenge: [[72, 'Dauerbrenner', '72 Stunden durch. Und lacht noch immer.'], [48, 'Nachtschicht', 'Zwei Tage am Stück. Kaffee hilft.'],
               [24, 'Tagwerk', '24 Stunden. Für ihn ein Montag.'], [12, 'Halbtagskraft', 'Halber Tag. Bicka nennt das Pause.'],
               [4, 'Zündler', 'Angeheizt, aber nicht durchgezogen.'], [0, 'Kalter Ofen', 'Der Ofen war kälter als das Bier.']],
      wort: n => n === 1 ? 'Stunde durchgeheizt' : 'Stunden durchgeheizt',
      teil: n => `Der Dauerbrenner: ${n} ${n === 1 ? 'Stunde' : 'Stunden'} durchgeheizt, Bicka lacht noch` },
    punkte: () => Math.floor(Z.zeit), dbg: () => Z,
    hintergrund: () => { wand(); ofen(.55, 1, 0); bicka(120, BODEN(), false, false); thermo(.55, .5, .3, false); },
    introDauer: 2.4,
    intro(u){
      /* Er legt nach, die Flamme schießt hoch, das Thermometer springt, er lacht. */
      wand();
      const by = BODEN(), knall = u >= .9, tt = u - 1.2, lacht = u >= 1.3;
      const temp = u < .9 ? .3 : u < 1.2 ? lerp(.3, .97, (u - .9) / .3) : .8 + .17 * Math.cos(tt * 9) * Math.exp(-tt * 1.6);
      ofen(temp, 1, knall && u < 1.4 ? Math.round(Math.sin(u * 60)) : 0);
      thermo(temp, .5, .32, temp > .66);
      bicka(120, by, lacht, !lacht);
      if (u < .9){
        const q = clamp((u - .3) / .6, 0, 1), sx = lerp(106, OX + 42, q), sy = lerp(by - 34, by - 50, q) - Math.sin(q * Math.PI) * 18;
        px(sx - 8, sy, 16, 6, '#795548'); px(sx - 8, sy, 16, 1, '#a1887f'); px(sx + 7, sy, 2, 6, '#d7ccc8');
      }
      if (knall && u < 1.5){
        const h = Math.min(1, (u - .9) / .12) * (1 - Math.max(0, (u - 1.2) / .3)) * 46, fy = by - 69;
        px(OX + 30, fy - h, 24, h, '#e65100'); px(OX + 33, fy - h * .85, 18, h * .85, '#ff9800'); px(OX + 37, fy - h * .6, 10, h * .6, '#ffeb3b');
      }
      if (lacht) blase(116, by - 56, ['HAHA!'], true);
      if (introKreuzt(.9)){ pieps(110, 0, .4, .07, 700, 'sawtooth'); S.beben = .25; }
      if (introKreuzt(1.3)) [392, 349, 311, 277, 247].forEach((f, i) => pieps(f, i * .13, .1, .05, f * .8));
    },
    neu(){
      Z = { K, zeit: 0, temp: .5, v: 0, glut: 1, halt: false, zm: .5, zb: .32, phase: rnd(0, 6.28), ph: 'spiel', rt: 0,
            lachIn: rnd(5, 8), lachT: 0, anlaufT: 0, anlauf: '', tagT: 0, tagText: '', tage: 0, gehalten: false, stoss: 0, schritt: 0 };
    },
    tipp(){ if (Z.ph === 'spiel'){ Z.halt = true; Z.gehalten = true; } else if (Z.ph === 'aus' && Z.rt < 1) Z.rt = Math.min(Z.rt, .05); },
    los(){ Z.halt = false; },
    update(dt){
      if (Z.ph === 'aus'){
        Z.temp = Math.max(0, Z.temp - dt * .4); Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; ende(); }
        return;
      }
      Z.zeit += dt;
      const t = Z.zeit;
      /* Grüner Bereich: wandert schneller und wird schmaler */
      Z.zb = Math.max(K.zbMin, K.zb0 - t * K.zbRate);
      const amp = Math.min(K.ampMax, K.amp0 + t * K.ampRate), om = Math.min(K.omMax, K.om0 + t * K.omRate);
      Z.phase += dt * om;
      const ruhe = Math.min(1, t / 3);
      Z.zm = clamp(.5 + ruhe * (amp * Math.sin(Z.phase) + amp * .4 * Math.sin(Z.phase * 2.3 + 1)), Z.zb / 2 + .04, 1 - Z.zb / 2 - .04);
      /* Heizen mit Trägheit */
      const ziel = Z.halt ? K.vHeiz : -K.vKuehl;
      Z.v += clamp(ziel - Z.v, -K.acc * dt, K.acc * dt);
      Z.temp += Z.v * dt;
      if (Z.temp < 0){ Z.temp = 0; Z.v = Math.max(0, Z.v); }
      if (Z.temp > 1){ Z.temp = 1; Z.v = Math.min(0, Z.v); }
      /* Glut */
      const drin = Math.abs(Z.temp - Z.zm) <= Z.zb / 2;
      if (drin) Z.glut = Math.min(1, Z.glut + dt * K.erhol);
      else { Z.glut -= dt * K.drain; if (S.t - Z.schritt > .25){ Z.schritt = S.t; pieps(Z.temp > Z.zm ? 660 : 180, 0, .05, .03); } }
      /* Witz */
      Z.lachIn -= dt;
      if (Z.lachIn < .9 && !Z.anlauf){ Z.anlauf = wahl(SPR.anlauf); Z.anlaufT = .9; pieps(520, 0, .06, .03); pieps(600, .08, .06, .03); }
      if (Z.anlaufT > 0) Z.anlaufT -= dt;
      if (Z.lachIn <= 0){
        Z.lachIn = rnd(5, 9); Z.lachT = 1.3; Z.anlauf = ''; S.beben = .35;
        const r = Z.temp > .8 ? -1 : Z.temp < .2 ? 1 : wahl([-1, 1]);
        Z.stoss = r; Z.v += r * K.stossV; Z.temp = clamp(Z.temp + r * K.stossT, 0, 1);
        [392, 349, 311, 277].forEach((f, i) => pieps(f, i * .13, .1, .05, f * .8));
      }
      if (Z.lachT > 0) Z.lachT -= dt;
      /* Volle Tage */
      const tag = Math.floor(t / 24);
      if (tag > Z.tage){ Z.tage = tag; Z.tagT = 2.6; Z.tagText = SPR.tag[tag * 24] || SPR.tagSonst; snd.tor(); konfetti(90, 60, 24); }
      if (Z.tagT > 0) Z.tagT -= dt;
      if (Z.glut <= 0){
        Z.glut = 0; Z.ph = 'aus'; Z.rt = 2; Z.halt = false; Z.lachT = 0; Z.anlauf = ''; Z.tagT = 0;
        S.msg = { kopf: 'Ofen aus!', zeilen: umbruch(wahl(SPR.aus), 26) }; S.beben = .3; snd.fehler();
      }
    },
    zeichne(){
      wand();
      const zuHeiss = Z.temp > Z.zm + Z.zb / 2, zuKalt = Z.temp < Z.zm - Z.zb / 2;
      const wack = Z.ph === 'spiel' && zuHeiss && Z.temp > .8 ? Math.round(Math.sin(S.t * 50)) : 0;
      ofen(Z.temp, Z.glut, wack);
      if (zuKalt && Z.ph === 'spiel') px(OX, OT, OW, BODEN() - OT, 'rgba(100,160,255,.18)');
      thermo(Z.temp, Z.zm, Z.zb, Z.ph === 'spiel' && (zuHeiss || zuKalt));
      const bx = 120, by = BODEN();
      bicka(bx, by, Z.lachT > 0, Z.anlaufT > 0);
      if (Z.ph === 'spiel' && Math.floor(S.t * 6) % 2 && (zuHeiss || zuKalt))
        text(zuHeiss ? 'Zu heiss!' : 'Zu kalt!', OX + OW / 2, BODEN() - 88, 1, zuHeiss ? '#ff8a65' : '#90caf9', 'c');
      /* Glut-Anzeige */
      px(0, 19, W, 13, 'rgba(0,0,0,.55)');
      text('Glut', 4, 22, 1, WEISS);
      px(32, 22, 142, 7, '#212121');
      const gw = Math.round(140 * Z.glut), krit = Z.glut < .3 && Math.floor(S.t * 8) % 2;
      px(33, 23, gw, 5, krit ? '#ffeb3b' : '#ff6f00'); px(33, 23, gw, 1, '#ffb74d');
      kopfzeile('Stunden', pad3(Math.floor(Z.zeit)), uhr(Math.floor(Z.zeit)));
      /* Sprechblasen */
      if (Z.lachT > 0) blase(bx - 4, by - 56, ['HAHA!'], true);
      else if (Z.anlaufT > 0) blase(bx - 4, by - 56, umbruch(Z.anlauf, 14), false);
      if (Z.tagT > 0){
        const z = umbruch(Z.tagText, 22);
        px(8, 38, W - 16, 10 + z.length * 9, SCHWARZ); px(9, 39, W - 18, 8 + z.length * 9, GELB);
        z.forEach((l, i) => text(l, W / 2, 43 + i * 9, 1, SCHWARZ, 'c'));
      }
      if (Z.ph === 'spiel' && (Z.zeit < 5 || !Z.gehalten)){
        px(6, H - 25, 138, 16, SCHWARZ);
        text(Z.halt ? 'Loslassen = kühlen' : 'Halten = einheizen', 75, H - 20, 1, GELB, 'c');
      }
      if (S.msg && Z.ph === 'aus' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();
