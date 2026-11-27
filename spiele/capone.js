/* RB ARCADE – Der Slow-Capone (Dronca): Warten ist die Kunst. Siehe ENTWICKLER.md */
(() => {
  const SPR = {
    perfekt: ['Genau richtig spät.', 'Genau richtig spät. Respekt.', 'Genau richtig spät. Kein Muskel gezuckt.', 'Genau richtig spät. Der Hut sitzt.'],
    gut: ['Fast. Der Boss nickt.', 'Solide gewartet.', 'Knapp, aber mit Stil.', 'Ruhig und ordentlich.', 'Gut. Noch ein bisschen lässiger.'],
    ok: ['Geht so. Der Boss runzelt die Stirn.', 'Etwas zappelig.', 'Mit mehr Ruhe bitte.', 'Der Koffer hat gewackelt.'],
    eilig: ['Viel zu eilig. Das fällt auf.', 'Das war Hektik.', 'Zu schnell. Ganz schlechter Stil.', 'So eilig wartet kein Profi.'],
    lang: ['Zu lang gewartet. Sogar für dich.', 'Fast eingenickt unter der Laterne.', 'Zu spät. Der Hut ist schon kalt.', 'Lässig, aber zu lässig.'],
    frueh: ['Verdächtig früh.', 'Verdächtig früh. Die Laterne war noch aus.', 'Verdächtig früh. Wer hetzt, fällt auf.', 'Verdächtig früh. Ganz schlechter Stil.'],
    weg: ['Der Koffer ist weg.', 'Der Koffer ist weg. Zu lange gewartet.', 'Der Koffer ist weg. Hat sich auch Zeit gelassen.', 'Der Koffer ist weg. Kay hat ihn weggeräumt.'],
    ende: ['Razzia. Alle anderen waren zu schnell.', 'Razzia. Der Hut bleibt trotzdem auf.', 'Razzia. Morgen wird wieder gewartet.', 'Razzia. Ganz in Ruhe abgeführt.'],
  };
  const LX = 128, GY = () => H - 66;
  let Z;
  const komma = d => (d >= 0 ? '+' : '-') + Math.abs(d).toFixed(2).replace('.', ',') + ' s';
  // Punkte: unter 0,12 s = 3, unter 0,3 s = 2, darunter 1. Ab Runde 2 sinkt die Grenze,
  // ab der ein Versuch verloren geht, von 0,6 s auf 0,22 s (der Boss wird ungeduldig).
  const grenze = () => Math.max(.22, .6 - Math.max(0, Z.runde - 1) * .06);
  function runde(){
    Z.ziel = Z.punkte >= 12 ? wahl([2, 3, 4]) : 3;
    Z.ph = 'dunkel'; Z.pt = S.t; Z.warte = rnd(.9, 1.9); Z.d = null;
    if (!Z.kay && Z.runde >= 1 && Math.random() < .3){ const r = Math.random() < .5; Z.kay = { x: r ? -12 : W + 12, v: (r ? 1 : -1) * rnd(22, 32) }; }
  }
  function pause(kopf, zeile, gut, dauer){ Z.ph = 'pause'; Z.rt = dauer; Z.pt = S.t; Z.gut = gut; S.msg = { kopf, zeilen: umbruch(zeile, 26) }; }
  function verlust(kopf, zeile){
    Z.leben--; S.beben = .3; snd.fehler();
    if (navigator.vibrate) try { navigator.vibrate(70); } catch(e){}
    if (Z.leben > 0) pause(kopf, zeile, false, 1.9);
    else pause('Razzia!', zeile.length <= 26 ? zeile + ' ' + wahl(SPR.ende) : zeile, false, 2.6);
  }
  function werte(el){
    const d = el - Z.ziel, a = Math.abs(d), L = grenze();
    Z.d = d; Z.runde++;
    if (a < .12){ Z.punkte += 3; konfetti(W / 2, H * .3, 26); snd.tor(); pause(komma(d), wahl(SPR.perfekt), true, 1.4); }
    else if (a < Math.min(.3, L)){ Z.punkte += 2; konfetti(W / 2, H * .3, 10); pieps(784, 0, .06, .04); pieps(1047, .07, .12, .04); pause(komma(d), wahl(SPR.gut), true, 1.2); }
    else if (a < L){ Z.punkte += 1; pieps(523, 0, .1, .04); pause(komma(d), wahl(SPR.ok), true, 1.2); }
    else verlust(komma(d), wahl(d < 0 ? SPR.eilig : SPR.lang));
  }
  function capone(x, y, sc, o){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc);
    figur(0, 0, { blick: 'vorn', hemd: '#2f2f3a', aermel: '#2f2f3a', haar: '#1a1a1a', mund: o.mund || '', kopf: o.kopf || 0, bein: o.bein || 0 });
    const k = o.kopf || 0;
    px(-7, -26 + k, 14, 1, '#3a3a44'); px(-4, -29 + k, 8, 3, '#3a3a44'); px(-3, -30 + k, 2, 1, '#3a3a44'); px(1, -30 + k, 2, 1, '#3a3a44'); px(-4, -27 + k, 8, 1, '#111');   // Hut
    px(-1, -18, 2, 4, WEISS); px(-1, -17, 1, 3, '#8b0000');                                              // Hemd, Krawatte
    if (!o.ohneKoffer){ px(5, -11, 11, 8, '#6d4c2f'); px(5, -11, 11, 1, '#8d6e4f'); px(5, -13, 4, 2, '#3e2723'); px(10, -8, 2, 1, GELB); }
    g.restore();
  }
  function nacht(an){
    for (let y = 19, i = 0; y < H; y += 10, i++) px(0, y, W, 10, i < 4 ? '#0d1022' : i < 8 ? '#111530' : '#151a3a');
    for (let i = 0; i < 18; i++) px((i * 61 + 7) % W, 24 + (i * 29) % 70, 1, 1, i % 3 ? '#9fa8da' : WEISS);
    px(20, 30, 8, 8, '#e8e4c9'); px(18, 32, 2, 4, '#e8e4c9'); px(22, 29, 4, 1, '#e8e4c9');
    const gy = GY();
    // Häuserzeile
    [[0, 70, '#1c1f33'], [36, 96, '#1a1d30'], [74, 60, '#1e2238'], [118, 104, '#191c2e'], [152, 78, '#1d2036']].forEach(([x, h, c], i) => {
      px(x, gy - h, 40, h, c);
      for (let r = 0; r < Math.floor(h / 16); r++) for (let s = 0; s < 3; s++) if ((r * 3 + s + i) % 4 === 1) px(x + 5 + s * 12, gy - h + 6 + r * 16, 6, 7, '#4a4520');
    });
    // Gehsteig und Straße
    px(0, gy, W, 10, '#3a3a44'); px(0, gy + 10, W, 2, '#55555f'); px(0, gy + 12, W, H - gy - 12, '#24242c');
    for (let x = 6; x < W; x += 30) px(x, gy + 30, 14, 2, '#5a5a62');
    // Laterne
    px(LX - 1, gy - 118, 3, 120, '#2b2b2b'); px(LX - 4, gy - 2, 9, 4, '#2b2b2b');
    px(LX - 6, gy - 124, 13, 3, '#2b2b2b'); px(LX - 4, gy - 121, 9, 7, an ? '#ffe082' : '#3b3b3b'); px(LX - 3, gy - 114, 7, 1, '#2b2b2b');
    if (an){
      g.fillStyle = 'rgba(255,224,130,.13)';
      for (let i = 0; i < 12; i++){ const yy = gy - 114 + i * 10, w = 10 + i * 6; g.fillRect(LX - w / 2, yy, w, 10); }
      px(LX - 40, gy + 1, 80, 9, 'rgba(255,224,130,.18)');
    }
  }
  registriere({
    id: 'capone', name: 'Der Slow-Capone', titel: ['Der Slow-', 'Capone'],
    hilfe: ['Laterne geht an: Warten!', 'Tippe genau 3 Sekunden', 'nach dem Signal.', 'Zu früh ist verdächtig.'],
    figur: { blick: 'vorn', hemd: '#2f2f3a', aermel: '#2f2f3a', haar: '#1a1a1a' },
    deko: (x, y) => { px(x + 52, y + 21, 10, 8, '#6d4c2f'); px(x + 55, y + 19, 4, 2, '#3e2723'); px(x + 56, y + 24, 2, 1, GELB);
      px(x + 16, y + 6, 2, 26, '#555'); px(x + 13, y + 4, 8, 3, '#555'); px(x + 14, y + 7, 6, 4, '#ffe082'); },
    info: { key: 'rbarcade-capone-best', titel: 'Razzia',
      raenge: [[36, 'Slow-Capone', 'Niemand wartet so gut wie du.'], [26, 'Rechte Hand', 'Ruhig, pünktlich spät, mit Hut.'],
               [18, 'Laufbursche', 'Wartet schon recht ordentlich.'], [10, 'Schnellschuss', 'Immer ein bisschen zu eilig.'],
               [1, 'Auffällig', 'Zu hektisch für diese Branche.'], [0, 'Verhaftet', 'Keine Sekunde Geduld.']],
      wort: n => n === 1 ? 'Punkt' : 'Punkte',
      teil: n => `Der Slow-Capone: ${n} ${n === 1 ? 'Punkt' : 'Punkte'} fürs perfekte Warten` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => { nacht(true); capone(LX - 22, GY() + 6, 2, {}); },
    // Intro: Die Laterne geht an. Lange passiert nichts. Dann schlendert er sehr gemächlich
    // mit Hut und Koffer ins Licht und bleibt zufrieden stehen.
    introDauer: 2.6,
    intro(u){
      const AN = .35, LOS = 1.15, DA = 2.45, gy = GY();
      nacht(u >= AN);
      const p = clamp((u - LOS) / (DA - LOS), 0, 1), x = Math.round(lerp(W + 18, LX + 16, 1 - (1 - p) * (1 - p)));
      const geht = u >= LOS && u < DA, schritt = geht ? 1 + Math.floor(u * 3.5) % 2 : 0;
      if (u >= LOS) capone(x, gy + 6 - (schritt === 1 ? 1 : 0), 2, { bein: schritt, mund: u >= DA ? 'froh' : '' });
      // die lange Pause: nur die Grillen
      if (u >= AN + .2 && u < LOS) text('.'.repeat(1 + Math.floor((u - AN - .2) / .2) % 3), LX - 30, gy - 40, 2, '#9fa8da', 'c');
      if (introKreuzt(AN)){ pieps(1320, 0, .05, .05); pieps(660, .05, .25, .03, 0, 'triangle'); }
      for (const t of [.7, .78, .95, 1.03]) if (introKreuzt(t)) pieps(3400, 0, .025, .012, 0, 'square');
      for (let t = LOS + .14; t < DA; t += 2 / 7) if (introKreuzt(t)) pieps(110, 0, .04, .03, 0, 'triangle');
      if (introKreuzt(DA)) pieps(523, 0, .1, .04);
    },
    neu(){ Z = { punkte: 0, leben: 3, runde: 0, ph: 'dunkel', pt: 0, warte: 2, ziel: 3, d: null, rt: 0, gut: false, kay: null, an: 0 }; runde(); },
    tipp(p){
      if (p && p.x > W - 30 && p.y > H - 28) return;
      if (Z.ph === 'pause'){ if (S.t - Z.pt > .7 && Z.leben > 0) Z.rt = Math.min(Z.rt, .05); return; }
      if (Z.ph === 'dunkel'){
        if (S.t - Z.pt < .35) return;
        Z.runde++; verlust('Zu früh!', wahl(SPR.frueh)); return;
      }
      if (Z.ph === 'licht'){ pieps(1200, 0, .03, .04); werte(S.t - Z.an); }
    },
    update(dt){
      if (Z.kay){ Z.kay.x += Z.kay.v * dt; if (Z.kay.x < -20 || Z.kay.x > W + 20) Z.kay = null; }
      if (Z.ph === 'dunkel'){
        if (S.t - Z.pt >= Z.warte){ Z.ph = 'licht'; Z.an = S.t; pieps(1320, 0, .05, .05); pieps(660, .05, .25, .03, 0, 'triangle'); }
      } else if (Z.ph === 'licht'){
        if (S.t - Z.an > Z.ziel + 1.5){ Z.runde++; Z.d = null; verlust('Weg!', wahl(SPR.weg)); }
      } else if (Z.ph === 'pause'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; if (Z.leben <= 0){ ende(); return; } runde(); }
      }
    },
    zeichne(){
      const an = Z.ph === 'licht' || (Z.ph === 'pause' && Z.d !== null);
      nacht(an);
      const gy = GY();
      if (Z.kay) kellnerKay(Z.kay.x, gy + 3);
      const weg = Z.ph === 'pause' && !Z.gut && S.msg && S.msg.kopf === 'Weg!';
      capone(LX - 22, gy + 6, 2, { mund: Z.ph === 'pause' ? (Z.gut ? 'froh' : 'traurig') : '', ohneKoffer: weg });
      kopfzeile('Punkte', pad3(Z.punkte), Z.leben);
      // Ansage der Wartezeit
      if (Z.ph === 'dunkel'){
        const neu = Z.ziel !== 3;
        px(10, 24, W - 20, 15, neu ? GELB : 'rgba(0,0,0,.6)');
        text(`Warte ${Z.ziel} Sekunden`, W / 2, 28, 1, neu ? SCHWARZ : WEISS, 'c');
      }
      // Hilfsbalken in den ersten zwei Runden
      if (Z.runde < 2 && (Z.ph === 'licht' || Z.ph === 'dunkel')){
        const bx = 14, bw = W - 48, by = H - 44, max = Z.ziel + 1.5, el = Z.ph === 'licht' ? Math.min(max, S.t - Z.an) : 0;
        px(bx - 1, by - 1, bw + 2, 9, SCHWARZ); px(bx, by, bw, 7, '#333');
        px(bx, by, Math.round(bw * el / max), 7, el < Z.ziel - .3 ? '#90a4ae' : el <= Z.ziel + .3 ? GELB : '#e57373');
        const mx = bx + Math.round(bw * Z.ziel / max); px(mx - 1, by - 4, 2, 15, WEISS);
        text(Z.ziel + 's', mx, by - 12, 1, WEISS, 'c');
      }
      if (Z.runde < 2 && Z.ph !== 'pause'){
        px(10, H - 26, W - 40, 15, SCHWARZ);
        text(Z.ph === 'licht' ? 'Warten ... dann tippen' : 'Warte auf die Laterne', (W - 30) / 2 + 5, H - 22, 1, GELB, 'c');
      }
      if (S.msg && Z.ph === 'pause' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, Z.gut && Z.d !== null && Math.abs(Z.d) < .12 ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
