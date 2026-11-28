/* RB ARCADE – Noch a Runde: der Musik-Bonus zum Titelsong (titel.mp3). Kein Spiel in der Liste, sondern über "Musik" am Start.
   Konzert:   Rausch&Bart auf der Bühne, tippen = jubeln, verlieren kann man nicht.
   Challenge: Im Takt kommt ein Krug nach dem anderen in den Ring. Wer zu oft danebenliegt, dem dreht der Wirt die Musik ab.
   Der Takt (BPM, PHASE) ist aus der Tondatei gemessen. ZEITEN sagt, wann welche Textzeile beginnt; eingestellt wird das
   einmal mit ...#takt in der Adresse (mittippen). Ohne ZEITEN läuft alles, nur ohne Text. */
(() => {
  const BPM = 134.01, PHASE = .24, SCHLAG = 60 / BPM;        // Schlag k liegt bei PHASE + k * SCHLAG
  // Der Text, wie er im Song wirklich gesungen wird: [Beginn in Sekunden, Text, Art, Beginn jedes Wortes].
  // Art: z = Zeile vom Sänger, e = Echo (alle grölen mit). Gemessen per Spracherkennung und gegen das Taktraster geprüft.
  const LIED = [
    [5.88, "Münze rein! Daumen raus!", 'z', [5.88, 6.54, 10.26, 10.92]],
    [18.04, "Am Platz hat keiner je trainiert,", 'z', [18.04, 18.16, 18.56, 19.00, 19.78, 20.40]],
    [21.64, "am Handy wird jetzt durchmarschiert.", 'z', [21.64, 21.74, 22.56, 23.02, 23.54]],
    [25.15, "Ein Daumen reicht, mehr brauchst du nicht,", 'z', [25.15, 25.30, 25.94, 26.98, 27.08, 27.66, 27.86]],
    [28.33, "die Kondition fällt nicht ins Gewicht.", 'z', [28.33, 28.48, 29.28, 29.72, 30.48, 31.12]],
    [32.12, "Noch a Runde!", 'z', [32.12, 32.36, 32.58]],
    [33.72, "(Noch a Runde!)", 'e', [33.72, 34.12, 34.30]],
    [35.14, "Nur a Sekunde!", 'z', [35.14, 35.52, 35.82]],
    [37.14, "(Nur a Sekunde!)", 'e', [37.14, 37.44, 37.62]],
    [39.20, "Game over? Schnell a Ausred' g'funden!", 'z', [39.20, 39.60, 40.96, 41.10, 41.32, 42.02]],
    [42.70, "Und dann: noch a Runde!", 'z', [42.70, 43.36, 45.78, 46.36, 46.66]],
    [53.80, "Die Ferse zuckt, der Ball fliegt fort,", 'z', [53.80, 53.94, 54.48, 55.62, 55.76, 55.96, 56.48]],
    [57.40, "der Tormann kam grad noch vor Ort.", 'z', [57.40, 57.52, 58.42, 58.86, 59.28, 59.82, 60.12]],
    [61.02, "Am Telefon hat kaner Zeit,", 'z', [61.02, 61.14, 62.46, 62.90, 63.48]],
    [64.44, "fürs Foto steht nie wer bereit.", 'z', [64.44, 64.72, 65.26, 65.88, 66.54, 66.92]],
    [68.04, "Noch a Runde!", 'z', [68.04, 68.18, 68.50]],
    [69.46, "(Noch a Runde!)", 'e', [69.46, 69.96, 70.10]],
    [70.96, "Nur a Sekunde!", 'z', [70.96, 71.40, 71.60]],
    [72.98, "(Nur a Sekunde!)", 'e', [72.98, 73.30, 73.42]],
    [75.00, "Game over? Schnell a Ausred' g'funden!", 'z', [75.00, 75.40, 76.80, 76.90, 77.12, 77.82]],
    [78.52, "Und dann: noch a Runde!", 'z', [78.52, 79.16, 81.66, 82.22, 82.48]],
    [96.76, "Der Bestwert wackelt, einer flucht,", 'z', [96.76, 96.90, 97.56, 98.84, 99.32]],
    [100.42, "das Ladekabel wird gesucht.", 'z', [100.42, 100.58, 102.08, 102.70]],
    [104.02, "Der Wirt sperrt zu, das Licht geht aus,", 'z', [104.02, 104.10, 104.32, 104.86, 105.78, 105.96, 106.12, 106.68]],
    [107.52, "wir spielen weiter vor dem Haus.", 'z', [107.52, 107.64, 108.30, 109.18, 109.76, 110.20]],
    [110.76, "Drei Leben?", 'z', [110.76, 111.22]],
    [112.28, "(Weg!)", 'e', [112.28]],
    [112.70, "Drei Zusagen?", 'z', [112.70, 112.82]],
    [113.94, "(Weg!)", 'e', [113.94]],
    [114.68, "Ein Training im Jahr?", 'z', [114.68, 114.90, 115.30, 115.62]],
    [116.96, "(Abgesagt!)", 'e', [116.96]],
    [118.00, "Aber da...", 'z', [118.00, 118.26]],
    [119.08, "(Aber da!)", 'e', [119.08, 119.32]],
    [119.88, "(Aber da!)", 'e', [119.88, 120.12]],
    [120.72, "(Aber da!)", 'e', [120.72, 120.96]],
    [121.64, "Da san ma alle da!", 'z', [121.64, 121.79, 121.94, 122.44, 123.60]],
    [125.28, "Noch a Runde!", 'z', [125.28, 125.50, 125.74]],
    [126.94, "(Noch a Runde!)", 'e', [126.94, 127.22, 127.40]],
    [128.24, "Nur a Sekunde!", 'z', [128.24, 128.60, 128.92]],
    [130.36, "(Nur a Sekunde!)", 'e', [130.36, 130.56, 130.74]],
    [132.34, "Game over? Schnell a Ausred' g'funden!", 'z', [132.34, 132.74, 133.88, 134.24, 134.46, 135.16]],
    [135.86, "Und dann: noch a Runde!", 'z', [135.86, 136.42, 138.80, 139.52, 139.76]],
    [143.00, "Game over!", 'z', [143.00, 143.70]],
    [146.70, "Noch a Runde!", 'z', [146.70, 147.02, 147.30]],
    [156.40, "Game over.", 'z', [156.40, 157.02]],
    [158.56, "Noch a Runde?", 'z', [158.56, 158.68, 158.80]],
  ];
  const ZEILEN = LIED.map(l => [l[1], l[2]]);
  /* Beginn jeder Zeile in Sekunden, gleiche Reihenfolge wie ZEILEN. null = die Zeile kommt im Song nicht vor. */
  const ZEITEN = LIED.map(l => l[0]);
  /* Beginn jedes Wortes je Zeile (so viele Einträge wie Wörter), oder null: dann fallen die Wörter gleichmäßig herein. */
  const WOERTER = LIED.map(l => l[3]);

  const SPR = {
    gut: ['Prost!', 'Sauber!', 'Sitzt!', 'Jawohl!'], ok: ['Passt.', 'Geht.', 'Knapp.'],
    aus: ['Der Wirt dreht die Musik ab.', 'Die Band packt ein. Wegen dir.', 'Sogar die Tuba schweigt.'],
    fertig: ['Der Wirt verlangt eine Zugabe.', 'Die Band verbeugt sich. Du auch.', 'Rausch&Bart bedanken sich.'],
    konzert: ['Rausch&Bart verbeugen sich.', 'Die Band will noch a Runde.', 'Das Publikum tobt. Alle sechs.'],
  };
  const GAESTE = [[WEISS, '#3b2a1a'], ['#8d4a1f', '#1a1a1a'], ['#6b8e23', '#8d5524'], ['#263f8a', '#3b2a1a'], ['#2f2f3a', '#1a1a1a'], ['#6d4c41', '#3e2723']];
  const RX = 30, LY = 94, LH = 42, TEMPO = 62, FENSTER = .22, GENAU = .09;
  const TY = () => H - 62, SB = () => Math.round(H * .6);
  let Z = { ph: 'wahl', t0: 0 };
  const uhr = { b: 0, n: 0 };

  function jetzt(){            // Songzeit, zwischen den groben Meldungen des Players geglättet
    if (!tsong) return 0;
    const c = tsong.currentTime, n = performance.now() / 1000;
    if (tsong.paused){ uhr.b = c; uhr.n = n; return c; }
    let t = uhr.b + (n - uhr.n);
    if (Math.abs(t - c) > .15){ uhr.b = c; uhr.n = n; t = c; }
    return t;
  }
  const dauer = () => tsong && tsong.duration > 1 ? tsong.duration : 159.6;
  const puls = t => { const f = (t - PHASE) / SCHLAG; return t <= 0 ? 0 : 1 - (f - Math.floor(f)); };     // 1 auf dem Schlag, fällt bis zum nächsten auf 0
  function zeiten(){
    if (ZEITEN) return ZEITEN;
    try { const a = JSON.parse(lies('rbarcade-takt', 'null')); return Array.isArray(a) && a.length === ZEILEN.length ? a : null; } catch(e){ return null; }
  }
  const fb = (s, c) => { Z.fb = { s, c, t: S.t }; };
  function songVonVorn(){ S.song = true; uhr.b = 0; uhr.n = performance.now() / 1000; if (tsong){ try { tsong.currentTime = 0; } catch(e){} titelAn(); } }
  const bestwert = () => parseInt(lies('rbarcade-groel-proz', '0'), 10) || 0;

  /* ---------- Gemeinsames Zeichnen ---------- */
  function kopf(rechts, gross){
    px(0, 0, W, 18, SCHWARZ); px(0, 18, W, 1, GELB);
    text('< Zurück', 4, 6, 1, WEISS);
    if (rechts) text(rechts, W - 4, gross ? 2 : 6, gross ? 2 : 1, GELB, 'r');
  }
  function knopfK(x, y, w, s, voll){ px(x, y, w, 22, voll ? GELB : WEISS); px(x, y + 20, w, 2, voll ? '#b89b00' : '#aaa'); text(s, x + w / 2, y + 7, 1, SCHWARZ, 'c'); }
  const zeit = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function krug(x, y, gross){        // y = Boden des Krugs
    const w = gross ? 14 : 11, h = gross ? 20 : 16; x = Math.round(x - w / 2);
    px(x, y - h, w, h, '#ffc107'); px(x + 2, y - h + 6, 2, h - 9, '#ffe082'); px(x, y - h, w, 4, WEISS); px(x + 1, y - h - 2, w - 3, 2, WEISS);
    px(x + w, y - h + 5, 3, h - 10, '#e0e0e0');
  }
  /* Der Text: Jede Zeile kommt Wort für Wort hereingefallen, das Echo wackelt im Takt. Nichts wird abgeschnitten. */
  function textZeile(now, T){
    g.save(); g.beginPath(); g.rect(0, 20, W, 67); g.clip();
    let i = -1;
    if (T) for (let k = 0; k < ZEILEN.length; k++) if (T[k] != null && T[k] <= now + .2) i = k;
    if (i < 0 || !T){
      // ohne Zeiten oder vor dem ersten Einsatz: der Titel federt im Takt
      const p = puls(now), y = 46 - Math.round(p * p * 4);
      if (!T || now < 1) text('Noch a Runde!', W / 2, y, 2, GELB, 'c');
      g.restore(); return;
    }
    let ende = T[i] + 6; for (let k = i + 1; k < ZEILEN.length; k++) if (T[k] != null){ ende = Math.min(ende, T[k]); break; }
    if (now > ende + 1.2){ g.restore(); return; }
    const s = ZEILEN[i][0], echo = ZEILEN[i][1] === 'e', sc = tw(s, 2) <= W - 8 ? 2 : 1;
    const reihen = sc === 2 ? [norm(s)] : umbruch(s, 28).slice(0, 3), farbe = echo ? '#64b5f6' : GELB;
    const n = reihen.join(' ').split(' ').length, schritt = Math.min(.16, Math.max(.05, (ende - T[i]) * .5 / n));
    const zh = sc === 2 ? 18 : 11, y0 = 58 - Math.round(reihen.length * zh / 2) + (echo ? 4 : 0);
    if (echo) text('Alle!', W / 2, 23, 1, WEISS, 'c');
    let w = 0;
    reihen.forEach((r, j) => {
      let x = W / 2 - tw(r, sc) / 2;
      for (const wort of r.split(' ')){
        const wz = WOERTER && T === ZEITEN && WOERTER[i] && WOERTER[i].length === n ? WOERTER[i][w] - .17 : T[i] + w * schritt - .17;
        const u = (now - wz) / .24;
        if (u > 0){
          const dy = u < 1 ? -Math.round((1 - fall(u)) * 22) : 0, wack = echo ? Math.round((puls(now) - .5) * 2) : 0;
          text(wort, x + wack, y0 + j * zh + dy, sc, u > .7 && u < 1.5 ? WEISS : farbe);     // landet genau, wenn das Wort gesungen wird, und blitzt kurz auf
        }
        x += (wort.length + 1) * 6 * sc; w++;
      }
    });
    g.restore();
  }

  /* ---------- Wirtshaus (Challenge) ---------- */
  function stube(){
    px(0, 0, W, H, '#2a1c14');
    for (let y = 19; y < H; y += 14) px(0, y, W, 1, '#1e130d');
    const by = H - 118;
    px(26, by, 128, 15, SCHWARZ); px(26, by, 128, 1, GELB); px(26, by + 14, 128, 1, GELB); text('Rausch&Bart live', W / 2, by + 4, 1, GELB, 'c');
  }
  function tisch(jubel){
    const ty = TY();
    GAESTE.forEach((gst, i) => {
      const x = 18 + i * 29, auf = jubel > 0;
      figur(x, ty + 8, { blick: 'vorn', hemd: gst[0], aermel: gst[0], haar: gst[1], arme: auf ? 'hoch' : '', mund: auf ? 'froh' : '', hupf: auf ? Math.floor(S.t * 10 + i) % 2 * 2 : 0 });
      if (auf){ px(x + 4, ty - 27, 5, 8, '#ffc107'); px(x + 4, ty - 29, 5, 3, WEISS); }
    });
    px(0, ty, W, 5, '#8d6e63'); px(0, ty + 5, W, H - ty - 5, '#5d4037');
    if (jubel <= 0) GAESTE.forEach((gst, i) => { const x = 25 + i * 29; px(x, ty - 8, 5, 8, '#ffc107'); px(x, ty - 10, 5, 3, WEISS); });
  }
  function bahn(nah){
    px(0, LY, W, LH, 'rgba(0,0,0,.5)'); px(0, LY, W, 1, 'rgba(255,255,255,.4)'); px(0, LY + LH - 1, W, 1, 'rgba(255,255,255,.4)');
    const c = nah ? WEISS : GELB, x = RX - 13, y = LY + 3, w = 26, h = LH - 6;
    px(x, y, w, 2, c); px(x, y + h - 2, w, 2, c); px(x, y, 2, h, c); px(x + w - 2, y, 2, h, c);
  }
  function balken(v){
    text('Stimmung', 4, 22, 1, WEISS);
    px(55, 21, 121, 8, SCHWARZ);
    px(56, 22, Math.round(119 * clamp(v, 0, 1)), 6, v > .5 ? '#66bb6a' : v > .25 ? GELB : (Math.floor(S.t * 6) % 2 ? '#e53935' : '#ff8a80'));
  }

  /* ---------- Bühne (Konzert) ---------- */
  function musiker(x, y, o, zier){
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(2, 2);
    const oo = Object.assign({ blick: 'vorn', hemd: '#212121', aermel: '#212121' }, o);
    figur(0, 0, oo);
    const h = oo.hupf || 0;
    px(-4, -17 - h, 8, 5, oo.bart || '#4e342e');           // der Rauschebart
    if (zier) zier(h);
    g.restore();
  }
  function buehne(now, jubel){
    const p = puls(now), sb = SB(), hupf = p > .7 ? 1 : 0, laut = now > 0;
    px(0, 0, W, H, '#120a1e');
    [[28, GELB], [90, WEISS], [152, GELB]].forEach(([x, c], i) => {
      g.globalAlpha = .1 + (laut ? .12 * (i % 2 ? p : 1 - p) : 0);
      g.fillStyle = c; g.beginPath(); g.moveTo(x - 4, 88); g.lineTo(x + 4, 88); g.lineTo(x + 30, sb + 4); g.lineTo(x - 30, sb + 4); g.fill();
    });
    g.globalAlpha = 1;
    px(28, 92, 124, 15, SCHWARZ); px(28, 92, 124, 1, GELB); px(28, 106, 124, 1, GELB); text('Rausch&Bart', W / 2, 96, 1, GELB, 'c');
    px(0, sb, W, 8, '#5d4037'); px(0, sb + 8, W, 14, '#3e2723'); px(0, sb, W, 1, '#8d6e63');
    // Akkordeon, Sänger, Gitarre, Tuba
    const zug = laut ? Math.round(p * 2) : 0;
    musiker(26, sb, { haar: '#6d4c41', hupf, mund: 'froh' }, h => { px(-6 - zug, -13 - h, 12 + zug * 2, 7, '#b71c1c'); for (let k = -4; k <= 4; k += 2) px(k, -13 - h, 1, 7, WEISS); });
    musiker(68, sb, { haar: '#1a1a1a', hupf: laut ? 1 - hupf : 0, arme: jubel > 0 || p > .85 ? 'hoch' : '', mund: 'froh', bart: '#2b2b2b' });
    px(78, sb - 50, 2, 50, '#9e9e9e'); px(76, sb - 54, 6, 5, '#424242');                                   // Mikrofon
    musiker(112, sb, { haar: '#8d5524', hupf, bart: '#8d5524' }, h => { px(-5, -12 - h, 8, 6, '#a0522d'); px(-3, -10 - h, 3, 2, '#3e2723'); px(3, -11 - h, 9, 2, '#5d4037'); });
    musiker(154, sb, { haar: '#3b2a1a', hupf: laut ? 1 - hupf : 0 }, h => { px(-2, -14 - h, 6, 9, '#ffc107'); px(2, -22 - h, 6, 9, '#ffc107'); px(1, -24 - h, 8, 2, '#ffe082'); });
    // Publikum von hinten, zwei Reihen
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++){
      const x = 12 + i * 26 + (r ? 0 : 13), y = H - 30 + r * 26, gst = GAESTE[(i + r * 3) % 6], auf = jubel > 0 || (laut && (i + r) % 3 === Math.floor((now - PHASE) / SCHLAG / 2) % 3);
      if (x > W - 4) continue;
      figur(x, y, { blick: 'hinten', hemd: gst[0], aermel: gst[0], haar: gst[1], arme: auf ? 'hoch' : '', hupf: jubel > 0 ? Math.floor(S.t * 10 + i) % 2 * 2 : auf ? 1 : 0 });
      if (jubel > 0 && (i + r) % 3 === 0){ px(x + 5, y - 33, 2, 4, WEISS); px(x + 4, y - 36, 4, 3, '#fff59d'); }
    }
  }

  /* ---------- Auswahl ---------- */
  function zurWahl(){ Z = { ph: 'wahl', t0: S.t }; S.song = false; S.msg = null; }
  function zeichneWahl(){
    stube();
    px(0, 0, W, 18, SCHWARZ); px(0, 18, W, 1, GELB); text('< Start', 4, 6, 1, WEISS);
    text('Noch a Runde', W / 2, 30, 2, GELB, 'c'); text('Der Song von Rausch&Bart', W / 2, 50, 1, WEISS, 'c');
    px(12, 68, W - 24, 52, GELB); px(15, 71, W - 30, 46, SCHWARZ);
    text('Konzert', W / 2, 78, 2, GELB, 'c'); text('Zuschauen und jubeln', W / 2, 100, 1, WEISS, 'c');
    px(12, 128, W - 24, 52, WEISS); px(15, 131, W - 30, 46, SCHWARZ);
    text('Challenge', W / 2, 138, 2, WEISS, 'c');
    const b = bestwert();
    text(b ? 'Im Takt bleiben. Best ' + b + ' %' : 'Krüge im Takt erwischen', W / 2, 160, 1, '#bdbdbd', 'c');
    if (location.hash === '#takt') knopfK(30, 188, W - 60, 'Text einstellen', false);
    tisch(0);
  }
  function losWahl(p){
    if (!p || S.t - Z.t0 < .3) return;
    if (p.x < 60 && p.y < 20){ zumStart(); return; }
    if (p.y >= 68 && p.y < 120) neuKonzert();
    else if (p.y >= 128 && p.y < 180) neuChallenge();
    else if (location.hash === '#takt' && p.y >= 188 && p.y < 212) neuTakt();
  }

  /* ---------- Konzert ---------- */
  function neuKonzert(){ Z = { ph: 'konzert', T: zeiten(), jubel: 0, n: 0, t0: S.t, now: 0 }; songVonVorn(); snd.start(); }
  function ergebnis(e){ Z = { ph: 'ende', erg: e, t0: S.t }; S.song = false; }
  function zeichneKonzert(){
    buehne(Z.now, Z.jubel);
    textZeile(Z.now, Z.T);
    kopf(Z.n ? 'Jubel ' + pad3(Z.n) : '', false);
    if (Z.now < 5 && Z.n === 0 && Math.floor(S.t * 2.5) % 2){ px(40, SB() + 26, 100, 14, SCHWARZ); text('Tippen = jubeln', W / 2, SB() + 30, 1, GELB, 'c'); }
  }

  /* ---------- Challenge ---------- */
  function neuChallenge(){
    const ziele = [];
    for (let k = 1; PHASE + k * SCHLAG < dauer() - 2.5; k += 2){ const t = PHASE + k * SCHLAG; if (t > 3.2) ziele.push({ t, ok: false, weg: false }); }
    Z = { ph: 'challenge', T: zeiten(), ziele, treffer: 0, serie: 0, stimmung: .6, jubel: 0, fb: null, t0: S.t, now: 0 };
    songVonVorn(); snd.start();
  }
  function challengeEnde(aus){
    const proz = Math.round(100 * Z.treffer / Math.max(1, Z.ziele.length)), alt = bestwert();
    if (proz > alt) schreib('rbarcade-groel-proz', String(proz));
    if (aus){ S.beben = .3; snd.fehler(); } else { konfetti(W / 2, 120, 40); snd.tor(); }
    ergebnis({ art: aus ? 'aus' : 'fertig', treffer: Z.treffer, gesamt: Z.ziele.length, proz, rekord: proz > alt && proz > 0, spruch: wahl(aus ? SPR.aus : SPR.fertig) });
  }
  function tippChallenge(){
    const now = jetzt();
    if (tsong && tsong.paused && !tsong.ended) titelAn();
    let best = null, bd = 9;
    for (const z of Z.ziele) if (!z.ok && !z.weg){ const d = Math.abs(z.t - now); if (d < bd){ bd = d; best = z; } if (z.t > now + 1) break; }
    if (!best || bd > FENSTER){
      if (now > 2.6){ Z.stimmung -= .05; Z.serie = 0; fb('Daneben!', '#ff8a80'); pieps(110, 0, .1, .06, 80, 'sawtooth'); }
      return;
    }
    best.ok = true; Z.serie++; Z.treffer++;
    const genau = bd <= GENAU;
    Z.stimmung = Math.min(1, Z.stimmung + (genau ? .05 : .035));
    Z.jubel = .3;
    fb(genau ? wahl(SPR.gut) : wahl(SPR.ok), genau ? GELB : WEISS);
    pieps(genau ? 1320 : 990, 0, .03, .025);
    if (Z.serie > 0 && Z.serie % 16 === 0){ konfetti(RX, LY + 14, 14); pieps(1568, 0, .05, .03); pieps(2093, .05, .08, .03); }
  }
  function updChallenge(dt){
    const now = Z.now = jetzt();
    Z.jubel -= dt;
    for (const z of Z.ziele){
      if (z.t > now) break;
      if (!z.ok && !z.weg && now > z.t + FENSTER){ z.weg = true; Z.serie = 0; Z.stimmung -= .09; fb('Verschlafen!', '#ff8a80'); pieps(160, 0, .14, .06, 90, 'sawtooth'); }
    }
    if (Z.stimmung <= 0) challengeEnde(true);
    else if ((tsong && tsong.ended) || now > dauer() - .3) challengeEnde(false);
  }
  function zeichneChallenge(){
    stube();
    const now = Z.now;
    textZeile(now, Z.T);
    bahn(Z.ziele.some(z => !z.ok && !z.weg && Math.abs(z.t - now) <= FENSTER));
    for (const z of Z.ziele){
      if (z.ok || z.weg) continue;
      const x = RX + (z.t - now) * TEMPO;
      if (x > W + 12) break;
      krug(x, LY + LH - 6, false);
    }
    const f = Z.fb;
    if (f && S.t - f.t < .5) text(f.s, W / 2, LY + LH + 12 - (S.t - f.t) * 14, 2, f.c, 'c');
    if (Z.serie >= 8) text('Serie x' + Z.serie, W / 2, LY + LH + 32, 1, GELB, 'c');
    tisch(Z.jubel);
    kopf(pad3(Z.treffer), true);
    balken(Z.stimmung);
    if (now < 7 && Z.treffer === 0 && Math.floor(S.t * 2.5) % 2){ px(22, H - 44, W - 44, 14, SCHWARZ); text('Krug im Ring = tippen', W / 2, H - 40, 1, GELB, 'c'); }
    if (now === 0 && S.t - Z.t0 > 2.5){ px(14, 150, W - 28, 14, SCHWARZ); text('Tippen startet den Song', W / 2, 154, 1, GELB, 'c'); }
  }

  /* ---------- Schlussbild ---------- */
  function zeichneEnde(){
    const e = Z.erg;
    if (e.art === 'konzert') buehne(0, .5); else { stube(); tisch(e.art === 'fertig' ? .5 : 0); }
    px(10, 40, W - 20, 124, SCHWARZ); px(12, 42, W - 24, 120, e.art === 'aus' ? '#ffcdd2' : WEISS);
    text(e.art === 'aus' ? 'Abgedreht!' : 'Zugabe!', W / 2, 50, 2, SCHWARZ, 'c');
    umbruch(e.spruch, 27).forEach((l, i) => text(l, W / 2, 72 + i * 10, 1, SCHWARZ, 'c'));
    if (e.art === 'konzert') text(e.n + ' Mal gejubelt', W / 2, 108, 1, SCHWARZ, 'c');
    else {
      text(e.proz + ' %', W / 2, 100, 3, SCHWARZ, 'c');
      text(e.treffer + ' von ' + e.gesamt + ' Krügen', W / 2, 128, 1, SCHWARZ, 'c');
      text(e.rekord ? 'Neuer Bestwert!' : 'Bestwert ' + bestwert() + ' %', W / 2, 142, 1, e.rekord ? '#c62828' : SCHWARZ, 'c');
    }
    knopfK(14, 174, W - 28, 'Nochmal', true); knopfK(14, 202, W - 28, 'Zurück', false);
  }
  function losEnde(p){
    if (!p || S.t - Z.t0 < .5) return;
    const k = Z.erg.art === 'konzert';
    if (p.y >= 174 && p.y < 198){ if (k) neuKonzert(); else neuChallenge(); }
    else if (p.y >= 202 && p.y < 226) zurWahl();
  }

  /* ---------- Einstellen: einmal mittippen, wann jede Zeile beginnt ---------- */
  const TK_Y = () => H - 96;
  const aufAchtel = t => Math.max(0, PHASE + Math.round((t - PHASE) / (SCHLAG / 2)) * (SCHLAG / 2));     // rastet auf den Takt ein
  function neuTakt(){ Z = { ph: 'takt', zeiten: [], t0: S.t, blink: -9 }; songVonVorn(); }
  function taktFertig(){
    while (Z.zeiten.length < ZEILEN.length) Z.zeiten.push(null);
    const code = JSON.stringify(Z.zeiten.map(t => t == null ? null : Math.round(aufAchtel(t) * 100) / 100));
    schreib('rbarcade-takt', code);
    Z = { ph: 'taktEnde', code, n: Z.zeiten.filter(t => t != null).length, t0: S.t, kopiert: -9 }; S.song = false;
  }
  function kopiere(){ try { navigator.clipboard.writeText(Z.code).then(() => { Z.kopiert = S.t; }).catch(() => {}); } catch(e){} }
  function teile(){ try { if (navigator.share) navigator.share({ text: Z.code }).catch(() => {}); else kopiere(); } catch(e){ kopiere(); } }
  function tippTakt(p){
    if (tsong && tsong.paused && !tsong.ended) titelAn();
    const y = TK_Y();
    if (p && p.x < 60 && p.y < 20){ zurWahl(); return; }
    if (p && p.y >= y && p.y < y + 24){
      if (p.x < 88){       // Zurück: letzte Zeile noch einmal, Song ein Stück zurück
        if (Z.zeiten.length){ Z.zeiten.pop(); let v = 0; for (const t of Z.zeiten) if (t != null) v = t; if (tsong){ try { tsong.currentTime = Math.max(0, v - 2.5); } catch(e){} } uhr.b = Math.max(0, v - 2.5); uhr.n = performance.now() / 1000; }
      } else { Z.zeiten.push(null); if (Z.zeiten.length >= ZEILEN.length) taktFertig(); }
      return;
    }
    if (p && p.y > y + 24) return;
    Z.zeiten.push(jetzt()); Z.blink = S.t; pieps(1320, 0, .03, .03);
    if (Z.zeiten.length >= ZEILEN.length) taktFertig();
  }
  function zeichneTakt(){
    px(0, 0, W, H, '#10141c');
    const i = Z.zeiten.length, now = jetzt();
    kopf(String(Math.min(i + 1, ZEILEN.length)).padStart(2, '0') + '/' + ZEILEN.length + '  ' + zeit(now), false);
    text('Hör zu und tippe genau dann,', W / 2, 28, 1, WEISS, 'c'); text('wenn diese Zeile BEGINNT:', W / 2, 38, 1, WEISS, 'c');
    if (i > 0) umbruch(ZEILEN[i - 1][0], 28).slice(0, 1).forEach(l => text(l, W / 2, 60, 1, '#5c6370', 'c'));
    const hell = S.t - Z.blink < .12;
    px(4, 74, W - 8, 46, hell ? WEISS : GELB); px(6, 76, W - 12, 42, SCHWARZ);
    const s = ZEILEN[i][0], c = ZEILEN[i][1] === 'e' ? '#64b5f6' : GELB;
    if (tw(s, 2) <= W - 16) text(s, W / 2, 90, 2, c, 'c');
    else { const z = umbruch(s, 27).slice(0, 2); z.forEach((l, j) => text(l, W / 2, (z.length > 1 ? 86 : 92) + j * 11, 1, c, 'c')); }
    if (ZEILEN[i][1] === 'e') text('(das Echo: alle grölen)', W / 2, 126, 1, '#64b5f6', 'c');
    for (let k = 1; k <= 3 && i + k < ZEILEN.length; k++) text(umbruch(ZEILEN[i + k][0], 28)[0], W / 2, 130 + k * 11, 1, '#5c6370', 'c');
    const y = TK_Y();
    knopfK(6, y, 80, 'Zeile zurück', false); knopfK(94, y, 80, 'Kommt nicht', false);
    text('Überall sonst tippen = jetzt', W / 2, y - 14, 1, '#9a9a9a', 'c');
    if (now === 0 && S.t - Z.t0 > 2.5) text('Tippen startet den Song', W / 2, y - 28, 1, GELB, 'c');
  }
  function zeichneTaktEnde(){
    px(0, 0, W, H, '#10141c');
    px(0, 0, W, 18, SCHWARZ); px(0, 18, W, 1, GELB); text('Einstellen fertig', 4, 6, 1, WEISS);
    text('Geschafft!', W / 2, 40, 2, GELB, 'c');
    text(Z.n + ' von ' + ZEILEN.length + ' Zeilen gesetzt.', W / 2, 64, 1, WEISS, 'c');
    text('Auf diesem Gerät läuft der', W / 2, 82, 1, WEISS, 'c'); text('Text jetzt schon mit.', W / 2, 92, 1, WEISS, 'c');
    text('Für alle: Code an Claude', W / 2, 110, 1, WEISS, 'c'); text('schicken.', W / 2, 120, 1, WEISS, 'c');
    knopfK(14, 140, W - 28, 'Code kopieren', true); knopfK(14, 168, W - 28, 'Code teilen', false);
    knopfK(14, 196, W - 28, 'Konzert ansehen', false); knopfK(14, 224, W - 28, 'Noch einmal einstellen', false);
    if (S.t - Z.kopiert < 2) text('Kopiert!', W / 2, 252, 1, GELB, 'c');
  }
  function losTaktEnde(p){     // beim Loslassen, weil Kopieren und Teilen sonst am Handy nicht erlaubt sind
    if (!p || S.t - Z.t0 < .5) return;
    if (p.y >= 140 && p.y < 164) kopiere();
    else if (p.y >= 168 && p.y < 192) teile();
    else if (p.y >= 196 && p.y < 220) neuKonzert();
    else if (p.y >= 224 && p.y < 248) neuTakt();
  }

  registriere({
    id: 'groel', name: 'Noch a Runde', bonus: true, ohneTitel: true, titel: ['Noch a', 'Runde'], hilfe: [],
    figur: { blick: 'vorn', arme: 'hoch', mund: 'froh' },
    info: { key: 'rbarcade-groel-punkte', titel: 'Applaus', raenge: [[0, 'Publikum', 'Danke fürs Kommen.']], wort: () => 'Punkte', teil: n => 'Noch a Runde mit Rausch&Bart' },
    punkte: () => Z.treffer || 0, dbg: () => Z, zeilen: ZEILEN, takt: { BPM, PHASE },
    neu(){ if (!tsong) Z = { ph: 'ohne', t0: S.t }; else zurWahl(); },
    tipp(p){
      const zurueck = p && p.x < 60 && p.y < 20;
      if (Z.ph === 'konzert'){
        if (zurueck){ zurWahl(); return; }
        if (tsong && tsong.paused && !tsong.ended) titelAn();
        Z.jubel = .5; Z.n++; konfetti(p ? p.x : W / 2, p ? Math.min(p.y, H - 60) : 150, 10); pieps(880, 0, .04, .03, 1320); pieps(1320, .05, .05, .025, 1760);
      }
      else if (Z.ph === 'challenge'){ if (zurueck) zurWahl(); else tippChallenge(); }
      else if (Z.ph === 'takt') tippTakt(p);
      else if (Z.ph === 'ohne'){ zumStart(); }
    },
    los(p){
      if (Z.ph === 'wahl') losWahl(p);
      else if (Z.ph === 'ende') losEnde(p);
      else if (Z.ph === 'taktEnde') losTaktEnde(p);
    },
    taste(k, unten){
      if (!unten) return;
      if (k === 'Escape' || k === 'Backspace'){ if (Z.ph === 'wahl') zumStart(); else zurWahl(); return; }
      if (k !== ' ' && k !== 'Enter') return;
      if (Z.ph === 'wahl') neuKonzert(); else if (Z.ph === 'ende') zurWahl(); else this.tipp(null);
    },
    update(dt){
      if (Z.ph === 'challenge') updChallenge(dt);
      else if (Z.ph === 'konzert'){
        Z.now = jetzt(); Z.jubel -= dt;
        if ((tsong && tsong.ended) || Z.now > dauer() - .3) ergebnis({ art: 'konzert', n: Z.n, spruch: wahl(SPR.konzert) });
      }
      else if (Z.ph === 'takt'){ if (tsong && tsong.ended) taktFertig(); }
    },
    zeichne(){
      if (Z.ph === 'wahl') zeichneWahl();
      else if (Z.ph === 'konzert') zeichneKonzert();
      else if (Z.ph === 'challenge') zeichneChallenge();
      else if (Z.ph === 'ende') zeichneEnde();
      else if (Z.ph === 'takt') zeichneTakt();
      else if (Z.ph === 'taktEnde') zeichneTaktEnde();
      else { stube(); tisch(0); kasten('Kein Song', ['Die Datei titel.mp3 fehlt.'], WEISS); }
    },
  });
})();
