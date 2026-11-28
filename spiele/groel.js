/* RB ARCADE – Insert Coin, Erben!: der Musik-Bonus zum Titelsong (titel.mp3). Kein Spiel in der Liste, sondern über "Musik" am Start.
   Konzert:   Rausch&Bart auf der Bühne, tippen = jubeln, verlieren kann man nicht.
   Challenge: Im Takt kommt ein Krug nach dem anderen in den Ring. Wer zu oft danebenliegt, dem dreht der Wirt die Musik ab.
   Die Schläge (SCHLAEGE) sind aus der Tondatei gemessen; der Song wird von 129,9 auf 131,1 bpm leicht schneller und
   bremst am Schluss, deshalb kein festes Raster. ZEITEN sagt, wann welche Textzeile beginnt; eingestellt wird das
   einmal mit ...#takt in der Adresse (mittippen). Ohne ZEITEN läuft alles, nur ohne Text. */
(() => {
  const SCHLAEGE = [0.06,0.52,0.98,1.45,1.91,2.38,2.84,3.3,3.76,4.23,4.69,5.15,5.62,6.08,6.54,7,7.47,7.93,8.39,8.86,9.32,9.78,10.24,10.71,11.16,11.62,12.08,12.54,12.99,13.46,13.92,14.38,14.84,15.3,15.76,16.22,16.69,17.15,17.61,18.07,18.54,19,19.47,19.93,20.39,20.85,21.31,21.77,22.23,22.69,23.14,23.6,24.06,24.52,24.98,25.44,25.9,26.36,26.82,27.28,27.74,28.2,28.66,29.12,29.59,30.05,30.51,30.96,31.42,31.89,32.35,32.81,33.27,33.73,34.19,34.65,35.11,35.57,36.03,36.49,36.96,37.42,37.88,38.34,38.8,39.26,39.71,40.17,40.63,41.09,41.55,42.01,42.47,42.93,43.39,43.85,44.31,44.77,45.23,45.68,46.15,46.61,47.07,47.53,47.99,48.45,48.91,49.37,49.83,50.29,50.75,51.22,51.68,52.14,52.6,53.06,53.52,53.98,54.44,54.9,55.36,55.82,56.28,56.74,57.2,57.66,58.12,58.58,59.04,59.49,59.95,60.4,60.86,61.32,61.78,62.23,62.7,63.15,63.61,64.07,64.53,65,65.46,65.92,66.39,66.85,67.31,67.77,68.23,68.69,69.15,69.61,70.07,70.53,70.99,71.45,71.91,72.37,72.83,73.29,73.75,74.2,74.66,75.12,75.58,76.04,76.5,76.96,77.42,77.88,78.34,78.8,79.26,79.72,80.18,80.64,81.1,81.56,82.02,82.47,82.93,83.39,83.85,84.3,84.76,85.22,85.68,86.14,86.59,87.05,87.51,87.97,88.43,88.89,89.35,89.8,90.26,90.72,91.18,91.64,92.1,92.56,93.02,93.48,93.94,94.4,94.86,95.33,95.79,96.25,96.71,97.17,97.63,98.09,98.55,99,99.46,99.92,100.38,100.84,101.3,101.76,102.22,102.67,103.13,103.58,104.04,104.49,104.95,105.41,105.86,106.32,106.77,107.23,107.69,108.14,108.6,109.06,109.52,109.99,110.45,110.91,111.38,111.83,112.29,112.75,113.21,113.67,114.13,114.59,115.05,115.51,115.97,116.42,116.88,117.34,117.8,118.25,118.71,119.17,119.63,120.09,120.55,121,121.46,121.92,122.38,122.83,123.29,123.75,124.2,124.66,125.12,125.58,126.03,126.49,126.95,127.41,127.87,128.33,128.79,129.25,129.71,130.17,130.63,131.09,131.55,132.01,132.47,132.93,133.39,133.85,134.3,134.76,135.22,135.68,136.13,136.59,137.04,137.5,137.95,138.41,138.87,139.32,139.78,140.24,140.7,141.16,141.61,142.07,142.53,142.99,143.45,143.91,144.37,144.83,145.28,145.75,146.2,146.66,147.12,147.58,148.04,148.5,148.96,149.41,149.87,150.32,150.78,151.24,151.7,152.15,152.61,153.07,153.52,153.98,154.44,154.89,155.35,155.81,156.27,156.73,157.19,157.65,158.11,158.57,159.03,159.49,159.94,160.4,160.86,161.32,161.77,162.22,162.67,163.12,163.58,164.04,164.5,164.95,165.41,165.87,166.33,166.79,167.25,167.72,168.18,168.65,169.11,169.57,170.03,170.49,170.95,171.4,171.86,172.32,172.77,173.23,173.69,174.15,174.61,175.06,175.52,175.98,176.44,176.89,177.35,177.81,178.27,178.73,179.19,179.66,180.12,180.59,181.06,181.53,182,182.48,182.96,183.44,183.91,184.39,184.87];
  const BPM = 130.7, PHASE = SCHLAEGE[0], SCHLAG = 60 / BPM;
  /* Nummer des letzten Schlags bis t (mit Bruchteil bis zum nächsten), vor und nach der Liste mit SCHLAG weitergezählt */
  function schlagNr(t){
    const n = SCHLAEGE.length;
    if (t < SCHLAEGE[0]) return (t - SCHLAEGE[0]) / SCHLAG;
    if (t >= SCHLAEGE[n - 1]) return n - 1 + (t - SCHLAEGE[n - 1]) / SCHLAG;
    let a = 0, b = n - 1;
    while (b - a > 1){ const m = (a + b) >> 1; if (SCHLAEGE[m] <= t) a = m; else b = m; }
    return a + (t - SCHLAEGE[a]) / (SCHLAEGE[a + 1] - SCHLAEGE[a]);
  }
  const schlagZeit = k => k < 0 ? SCHLAEGE[0] + k * SCHLAG : k < SCHLAEGE.length ? SCHLAEGE[k] : SCHLAEGE[SCHLAEGE.length - 1] + (k - SCHLAEGE.length + 1) * SCHLAG;
  // Der Text, wie er im Song wirklich gesungen wird: [Beginn in Sekunden, Text, Art, Beginn jedes Wortes].
  // Art: z = Zeile vom Sänger, e = Echo (alle grölen mit). Gemessen per Spracherkennung und gegen das Taktraster geprüft.
  const LIED = [
    [5.54, "Münze rein, ihr Erben!", 'z', [5.54, 6.58, 7.16, 7.50]],
    [9.60, "Alle Mann an die Knöpfe!", 'z', [9.60, 9.78, 10.22, 10.48, 10.80]],
    [24.84, "Seit Zwanzig-elf ein Wappen, ein Bart,", 'z', [24.84, 25.88, 26.84, 27.34, 27.96, 28.20]],
    [28.78, "drei Sterne drauf, von alter Art.", 'z', [28.78, 29.56, 30.08, 30.58, 31.12, 31.76]],
    [32.54, "Am Platz verlieren wir mit Stil,", 'z', [32.54, 33.28, 33.52, 34.72, 35.14, 35.64]],
    [36.42, "jetzt kriegt ein jeder sein eigenes Spiel.", 'z', [36.42, 36.94, 37.30, 37.56, 38.00, 38.40, 39.36]],
    [39.76, "Der Automat blinkt, der Krug ist voll,", 'z', [39.76, 40.22, 41.04, 41.76, 41.98, 42.60, 43.02]],
    [43.74, "Player One, wer sonst? Das wär ja toll!", 'z', [43.74, 44.26, 44.56, 44.84, 45.38, 45.78, 46.30, 46.76]],
    [47.82, "Insert Coin! Hey! Rauschebarts Erben!", 'z', [47.82, 48.48, 48.95, 49.50, 50.54]],
    [51.44, "Wir leben, wir leben vor dem Sterben!", 'z', [51.44, 52.00, 52.82, 53.14, 53.46, 53.80, 54.06]],
    [55.02, "Ein Leben weg? Egal, wir haben drei!", 'z', [55.02, 55.36, 55.80, 56.74, 57.02, 57.22, 57.64]],
    [58.44, "Nach Game over kommt die Runde zwei!", 'z', [58.44, 59.06, 59.70, 61.48, 62.06, 62.40, 63.16]],
    [70.10, "Der eine trifft mit der Ferse nie,", 'z', [70.10, 70.58, 71.12, 71.88, 72.18, 72.50, 73.10]],
    [73.56, "der Trainer tanzt auf kaputtem Knie,", 'z', [73.56, 74.20, 74.84, 75.48, 75.84, 76.76]],
    [77.40, "der Torjäger trägt uns Jahr für Jahr,", 'z', [77.40, 77.90, 78.80, 79.34, 79.78, 80.18, 80.48]],
    [80.86, "und einer grüßt, doch keiner weiß, wer er war.", 'z', [80.86, 81.22, 81.54, 82.24, 82.50, 82.90, 83.38, 84.04, 84.26]],
    [84.48, "Der Automat blinkt, der Krug ist voll,", 'z', [84.48, 84.78, 85.26, 85.90, 86.14, 86.70, 87.14]],
    [87.88, "Player One, wer sonst? Das wär ja toll!", 'z', [87.88, 88.40, 88.66, 89.44, 89.58, 89.90, 90.40, 90.86]],
    [92.04, "Insert Coin! Hey! Rauschebarts Erben!", 'z', [92.04, 92.74, 93.15, 93.54, 94.50]],
    [95.54, "Wir leben, wir leben vor dem Sterben!", 'z', [95.54, 96.10, 96.96, 97.22, 97.58, 97.92, 98.16]],
    [99.12, "Ein Leben weg? Egal, wir haben drei!", 'z', [99.12, 99.50, 99.94, 100.66, 101.08, 101.36, 101.72]],
    [102.48, "Nach Game over kommt die Runde zwei!", 'z', [102.48, 103.16, 103.78, 105.46, 106.14, 106.44, 107.22]],
    [120.42, "Beim Frühstück klingelt das Telefon,", 'z', [120.42, 121.42, 121.94, 122.66, 123.36]],
    [125.04, "der Highscore wackelt, wir zittern schon.", 'z', [125.04, 125.18, 125.60, 126.82, 127.00, 127.42]],
    [128.62, "Das Ladekabel geht reihum,", 'z', [128.62, 128.88, 130.58, 131.08]],
    [132.34, "um vier Uhr früh fällt der Rekord um.", 'z', [132.34, 132.46, 132.76, 133.02, 133.48, 133.84, 134.18, 134.78]],
    [135.74, "Achtzehnfünfundsechzig, Level eins,", 'z', [135.74, 137.12, 138.06]],
    [138.92, "der alte Rauschbart holte seins.", 'z', [138.92, 139.38, 140.22, 141.16, 141.94]],
    [142.66, "Drei Leben?", 'z', [142.66, 143.06]],
    [143.42, "(Weg!)", 'e', [143.42]],
    [143.78, "Ein Training?", 'z', [143.78, 144.02]],
    [144.38, "(Abgesagt!)", 'e', [144.38]],
    [145.46, "Die Münze?", 'z', [145.46, 145.82]],
    [146.30, "(Rein!)", 'e', [146.30]],
    [146.66, "Dann spielen wir die ganze Nacht!", 'z', [146.66, 146.86, 147.06, 147.56, 147.86, 148.78]],
    [150.70, "Insert Coin! Hey! Rauschebarts Erben!", 'z', [150.70, 151.32, 151.74, 152.34, 153.06]],
    [153.98, "Wir leben, wir leben vor dem Sterben!", 'z', [153.98, 154.72, 155.66, 155.90, 156.24, 156.58, 156.76]],
    [157.72, "Ein Leben weg? Egal, wir haben drei!", 'z', [157.72, 158.16, 158.56, 159.58, 159.80, 160.00, 160.38]],
    [161.16, "Nach Game over kommt die Runde zwei!", 'z', [161.16, 161.80, 162.42, 164.10, 164.80, 165.10, 165.84]],
    [168.92, "Game over.", 'z', [168.92, 169.52]],
    [171.84, "(Noch eine Runde!)", 'e', [171.84, 172.02, 172.36]],
    [181.00, "Game over.", 'z', [181.00, 181.62]],
    [182.82, "(Noch eine Runde!)", 'e', [182.82, 183.00, 183.34]],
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
    konzert: ['Rausch&Bart verbeugen sich.', 'Insert Coin für die Zugabe.', 'Das Publikum tobt. Alle sechs.'],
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
  const dauer = () => tsong && tsong.duration > 1 ? tsong.duration : 185.2;
  const puls = t => { const f = schlagNr(t); return t <= 0 ? 0 : 1 - (f - Math.floor(f)); };     // 1 auf dem Schlag, fällt bis zum nächsten auf 0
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
      if (!T || now < 1) text('Insert Coin!', W / 2, y, 2, GELB, 'c');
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
      const x = 12 + i * 26 + (r ? 0 : 13), y = H - 30 + r * 26, gst = GAESTE[(i + r * 3) % 6], auf = jubel > 0 || (laut && (i + r) % 3 === Math.floor(schlagNr(now) / 2) % 3);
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
    text('Insert Coin,', W / 2, 23, 2, GELB, 'c'); text('Erben!', W / 2, 39, 2, GELB, 'c'); text('Der Song von Rausch&Bart', W / 2, 57, 1, WEISS, 'c');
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
    for (let k = 1; schlagZeit(k) < dauer() - 2.5; k += 2){ const t = schlagZeit(k); if (t > 3.2) ziele.push({ t, ok: false, weg: false }); }     // Schlag 1 und 3 jedes Takts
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
  const aufAchtel = t => { const h = Math.round(schlagNr(t) * 2) / 2, k = Math.floor(h); return Math.max(0, h === k ? schlagZeit(k) : (schlagZeit(k) + schlagZeit(k + 1)) / 2); };     // rastet auf den Takt ein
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
    id: 'groel', name: 'Insert Coin, Erben!', bonus: true, ohneTitel: true, titel: ['Insert Coin,', 'Erben!'], hilfe: [],
    figur: { blick: 'vorn', arme: 'hoch', mund: 'froh' },
    info: { key: 'rbarcade-groel-punkte', titel: 'Applaus', raenge: [[0, 'Publikum', 'Danke fürs Kommen.']], wort: () => 'Punkte', teil: n => 'Insert Coin, Erben! mit Rausch&Bart' },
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
