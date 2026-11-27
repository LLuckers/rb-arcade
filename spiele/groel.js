/* RB ARCADE – Noch a Runde (Mitgröl-Spiel zum Titelsong). Siehe entwurf/ENTWICKLER.md
   Der Song (titel.mp3) läuft, zu jedem Zeilenanfang kommt ein Krug in den Ring. Echos (alle grölen) zählen doppelt.
   ZEITEN sagt, wann welche Zeile beginnt. Eingestellt wird das mit ...#takt in der Adresse (einmal mittippen). */
(() => {
  // [Text, Art]: z = Zeile vom Sänger, e = Echo (alle grölen mit)
  const R = [['Noch a Runde!', 'z'], ['(Noch a Runde!)', 'e'], ['Nur a Sekunde!', 'z'], ['(Nur a Sekunde!)', 'e'],
    ["Game over? Schnell a Ausred' g'funden!", 'z'], ['Und dann: noch a Runde!', 'z']];
  const ZEILEN = [
    ['Münze rein! Daumen raus!', 'z'],
    ['Am Platz hat keiner je trainiert,', 'z'], ['am Handy wird jetzt durchmarschiert.', 'z'],
    ['Ein Daumen reicht, mehr brauchst du nicht,', 'z'], ['die Kondition fällt nicht ins Gewicht.', 'z'],
    ...R,
    ['Die Ferse zuckt, der Ball fliegt fort,', 'z'], ['der Tormann kam grad noch vor Ort.', 'z'],
    ['Am Telefon hat kaner Zeit,', 'z'], ['fürs Foto steht nie wer bereit.', 'z'],
    ...R,
    ['Der Bestwert wackelt, einer flucht,', 'z'], ['das Ladekabel wird gesucht.', 'z'],
    ['Der Wirt sperrt zu, das Licht geht aus,', 'z'], ['wir spielen weiter vor dem Haus.', 'z'],
    ['Drei Leben?', 'z'], ['(Weg!)', 'e'], ['Drei Zusagen?', 'z'], ['(Weg!)', 'e'],
    ['Ein Training im Jahr?', 'z'], ['(Abgesagt!)', 'e'], ['Aber da...', 'z'], ['(Aber da!)', 'e'], ['Da san ma alle da!', 'z'],
    ...R, ...R,
    ['Game over.', 'z'], ['Noch a Runde?', 'z'],
  ];
  /* Beginn jeder Zeile in Sekunden, gleiche Reihenfolge wie ZEILEN. null = die Zeile kommt im Song nicht vor. */
  const ZEITEN = null;

  const SPR = {
    gut: ['Prost!', 'Sauber!', 'Sitzt!', 'Jawohl!'], ok: ['Passt.', 'Geht.', 'Knapp.'],
    alle: ['Alle!', 'Gegrölt!', 'Lauter!'],
    aus: ['Der Wirt dreht die Musik ab.', 'Die Band packt ein. Wegen dir.', 'Sogar die Tuba schweigt.'],
    fertig: ['Der Wirt verlangt eine Zugabe.', 'Die Band verbeugt sich. Du auch.', 'Rausch&Bart bedanken sich.'],
  };
  const GAESTE = [[WEISS, '#3b2a1a'], ['#8d4a1f', '#1a1a1a'], ['#6b8e23', '#8d5524'], ['#263f8a', '#3b2a1a'], ['#2f2f3a', '#1a1a1a'], ['#6d4c41', '#3e2723']];
  const RX = 30, LY = 94, LH = 42, TEMPO = 62, FENSTER = .3, GENAU = .11;
  const TY = () => H - 62;
  let Z;
  const uhr = { b: 0, n: 0 };

  function jetzt(){            // Songzeit, zwischen den groben Meldungen des Players geglättet
    if (!tsong) return 0;
    const c = tsong.currentTime, n = performance.now() / 1000;
    if (tsong.paused){ uhr.b = c; uhr.n = n; return c; }
    let t = uhr.b + (n - uhr.n);
    if (Math.abs(t - c) > .15){ uhr.b = c; uhr.n = n; t = c; }
    return t;
  }
  function zeiten(){
    if (ZEITEN) return ZEITEN;
    try { const a = JSON.parse(lies('rbarcade-takt', 'null')); return Array.isArray(a) && a.length === ZEILEN.length ? a : null; } catch(e){ return null; }
  }
  const kurz = (s, n) => s.length > n ? s.slice(0, n - 3) + '...' : s;
  const fb = (s, c) => { Z.fb = { s, c, t: S.t }; };
  function songVonVorn(){ S.song = true; uhr.b = 0; uhr.n = performance.now() / 1000; if (tsong){ try { tsong.currentTime = 0; } catch(e){} titelAn(); } }

  /* ---------- Zeichnen ---------- */
  function krug(x, y, gross){        // y = Boden des Krugs
    const w = gross ? 14 : 11, h = gross ? 20 : 16; x = Math.round(x - w / 2);
    px(x, y - h, w, h, '#ffc107'); px(x + 2, y - h + 6, 2, h - 9, '#ffe082'); px(x, y - h, w, 4, WEISS); px(x + 1, y - h - 2, w - 3, 2, WEISS);
    px(x + w, y - h + 5, 3, h - 10, '#e0e0e0');
  }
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
  function tafel(i, T){
    px(0, 31, W, 55, '#120c08'); px(0, 86, W, 2, '#5d4037');
    if (i < 0) text('Gleich geht es los ...', W / 2, 48, 1, WEISS, 'c');
    else {
      const s = ZEILEN[i][0], c = ZEILEN[i][1] === 'e' ? '#64b5f6' : GELB;
      if (tw(s, 2) <= W - 8) text(s, W / 2, 43, 2, c, 'c');
      else { const z = umbruch(s, 28).slice(0, 2); z.forEach((l, j) => text(l, W / 2, (z.length > 1 ? 40 : 46) + j * 10, 1, c, 'c')); }
    }
    let n = i + 1; while (n < ZEILEN.length && T && T[n] == null) n++;
    if (n < ZEILEN.length) text(kurz('gleich: ' + ZEILEN[n][0], 29), W / 2, 72, 1, ZEILEN[n][1] === 'e' ? '#64b5f6' : '#9a9a9a', 'c');
  }
  function knopfK(x, y, w, s, voll){ px(x, y, w, 22, voll ? GELB : WEISS); px(x, y + 20, w, 2, voll ? '#b89b00' : '#aaa'); text(s, x + w / 2, y + 7, 1, SCHWARZ, 'c'); }
  const zeit = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

  /* ---------- Spiel ---------- */
  function neuSpiel(T){
    Z = { ph: 'spiel', T, punkte: 0, serie: 0, stimmung: .7, akt: -1, zi: 0, jubel: 0, fb: null, t0: S.t, rt: 0, now: 0,
      ziele: T.map((t, i) => t == null ? null : { t, i, echo: ZEILEN[i][1] === 'e', ok: false, weg: false }).filter(Boolean) };
    Z.ende = Z.ziele.length ? Z.ziele[Z.ziele.length - 1].t : 0;
    songVonVorn();
  }
  function schluss(kopf, zeile, aus){
    Z.ph = aus ? 'aus' : 'fertig'; Z.rt = 2.4; S.song = false;
    S.msg = { kopf, zeilen: umbruch(zeile, 26) };
    if (aus){ S.beben = .3; snd.fehler(); } else { konfetti(W / 2, 120, 40); snd.tor(); }
  }
  function tippSpiel(){
    const now = jetzt();
    if (tsong && tsong.paused && !tsong.ended) titelAn();
    let best = null, bd = 9;
    for (const z of Z.ziele) if (!z.ok && !z.weg){ const d = Math.abs(z.t - now); if (d < bd){ bd = d; best = z; } }
    if (!best || bd > FENSTER){
      if (now > .5){ Z.stimmung -= .05; Z.serie = 0; fb('Daneben!', '#ff8a80'); pieps(150, 0, .06, .03); }
      return;
    }
    best.ok = true; Z.serie++;
    const genau = bd <= GENAU;
    Z.punkte += best.echo ? 2 : 1;
    Z.stimmung = Math.min(1, Z.stimmung + (genau ? .08 : .05));
    Z.jubel = best.echo ? .7 : .35;
    fb(best.echo ? wahl(SPR.alle) : genau ? wahl(SPR.gut) : wahl(SPR.ok), best.echo ? '#64b5f6' : genau ? GELB : WEISS);
    if (best.echo){ konfetti(RX, LY + 14, 12); pieps(1568, 0, .05, .03); pieps(2093, .05, .08, .03); }
    else pieps(genau ? 1320 : 990, 0, .04, .03);
  }
  function updSpiel(dt){
    const now = Z.now = jetzt(), T = Z.T;
    Z.jubel -= dt;
    while (Z.zi < ZEILEN.length && (T[Z.zi] == null || T[Z.zi] <= now + .08)){ if (T[Z.zi] != null) Z.akt = Z.zi; Z.zi++; }
    for (const z of Z.ziele) if (!z.ok && !z.weg && now > z.t + FENSTER){ z.weg = true; Z.serie = 0; Z.stimmung -= .1; fb('Verschlafen!', '#ff8a80'); }
    if (Z.stimmung <= 0){ Z.stimmung = 0; schluss('Abgedreht!', wahl(SPR.aus), true); }
    else if ((tsong && tsong.ended) || now > Z.ende + 3) schluss('Zugabe!', wahl(SPR.fertig), false);
  }
  function zeichneSpiel(){
    stube();
    const now = Z.now;
    tafel(Z.akt, Z.T);
    const nah = Z.ziele.some(z => !z.ok && !z.weg && Math.abs(z.t - now) <= FENSTER);
    bahn(nah && Z.ph === 'spiel');
    if (Z.ph === 'spiel') for (const z of Z.ziele){
      if (z.ok || z.weg) continue;
      const x = RX + (z.t - now) * TEMPO;
      if (x > W + 12) break;
      krug(x, LY + LH - 6, z.echo);
      if (z.echo) text('Alle!', clamp(x, 16, W - 16), LY + 5, 1, '#64b5f6', 'c');
    }
    const f = Z.fb;
    if (f && S.t - f.t < .6) text(f.s, W / 2, LY + LH + 12 - (S.t - f.t) * 14, 2, f.c, 'c');
    if (Z.serie >= 4 && Z.ph === 'spiel') text('Serie x' + Z.serie, W / 2, LY + LH + 32, 1, GELB, 'c');
    tisch(Z.jubel);
    kopfzeile('Punkte', pad3(Z.punkte), '');
    balken(Z.stimmung);
    if (Z.ph === 'spiel' && now < 6 && Z.punkte === 0){ px(8, H - 44, W - 46, 14, SCHWARZ); text('Krug im Ring = tippen', (W - 30) / 2, H - 40, 1, GELB, 'c'); }
    if (Z.ph === 'spiel' && now === 0 && S.t - Z.t0 > 2.5){ px(14, 150, W - 28, 14, SCHWARZ); text('Tippen startet den Song', W / 2, 154, 1, GELB, 'c'); }
    if (S.msg && Z.ph !== 'spiel') kasten(S.msg.kopf, S.msg.zeilen, Z.ph === 'aus' ? '#ffcdd2' : WEISS);
  }

  /* ---------- Nur zuhören (solange noch keine Zeiten eingestellt sind) ---------- */
  function zeichneZettel(){
    stube();
    const now = jetzt(), d = tsong && tsong.duration > 1 ? tsong.duration : 185;
    px(0, 31, W, 110, '#f5efe0'); px(0, 31, W, 2, '#c9b98a'); px(0, 139, W, 2, '#c9b98a');
    g.save(); g.beginPath(); g.rect(0, 34, W, 104); g.clip();
    const texte = ZEILEN.filter(z => z[1] === 'z').map(z => z[0]), off = 60 - (now / d) * (texte.length * 13 + 60);
    texte.forEach((s, i) => { const y = 60 + off + i * 13; if (y > 20 && y < 150) text(kurz(s, 29), W / 2, y, 1, '#3e2723', 'c'); });
    g.restore();
    for (let i = 0; i < 7; i++){ const h = 2 + Math.round(Math.abs(Math.sin(S.t * (5 + i * .9) + i * 1.7)) * 9); px(W / 2 - 20 + i * 6, 162 - h, 4, h, i % 2 ? WEISS : GELB); }
    tisch(Math.floor(S.t / 2) % 2 ? .1 : 0);
    kopfzeile('Noch a Runde', '', zeit(now));
    px(22, H - 44, W - 74, 14, SCHWARZ); text('Tippen = jubeln', (W - 30) / 2, H - 40, 1, GELB, 'c');
  }

  /* ---------- Einstellen: einmal mittippen, wann jede Zeile beginnt ---------- */
  const TK_Y = () => H - 96;
  function taktFertig(){
    while (Z.zeiten.length < ZEILEN.length) Z.zeiten.push(null);
    Z.code = JSON.stringify(Z.zeiten.map(t => t == null ? null : Math.round(t * 100) / 100));
    schreib('rbarcade-takt', Z.code); Z.ph = 'taktEnde'; S.song = false; Z.kopiert = -9;
  }
  function kopiere(){ try { navigator.clipboard.writeText(Z.code).then(() => { Z.kopiert = S.t; }).catch(() => {}); } catch(e){} }
  function teile(){ try { if (navigator.share) navigator.share({ text: Z.code }).catch(() => {}); else kopiere(); } catch(e){ kopiere(); } }
  function tippTakt(p){
    if (tsong && tsong.paused && !tsong.ended) titelAn();
    const y = TK_Y();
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
    kopfzeile('Einstellen', String(Math.min(i + 1, ZEILEN.length)).padStart(2, '0') + '/' + ZEILEN.length, '');
    text(zeit(now), W - 4, 6, 1, WEISS, 'r');
    text('Hör zu und tippe genau dann,', W / 2, 28, 1, WEISS, 'c'); text('wenn diese Zeile BEGINNT:', W / 2, 38, 1, WEISS, 'c');
    if (i > 0) text(kurz(ZEILEN[i - 1][0], 29), W / 2, 60, 1, '#5c6370', 'c');
    const hell = S.t - (Z.blink || -9) < .12;
    px(4, 74, W - 8, 46, hell ? WEISS : GELB); px(6, 76, W - 12, 42, SCHWARZ);
    const s = ZEILEN[i][0], c = ZEILEN[i][1] === 'e' ? '#64b5f6' : GELB;
    if (tw(s, 2) <= W - 16) text(s, W / 2, 90, 2, c, 'c');
    else { const z = umbruch(s, 27).slice(0, 2); z.forEach((l, j) => text(l, W / 2, (z.length > 1 ? 86 : 92) + j * 11, 1, c, 'c')); }
    if (ZEILEN[i][1] === 'e') text('(das Echo: alle grölen)', W / 2, 126, 1, '#64b5f6', 'c');
    for (let k = 1; k <= 3 && i + k < ZEILEN.length; k++) text(kurz(ZEILEN[i + k][0], 29), W / 2, 130 + k * 11, 1, '#5c6370', 'c');
    const y = TK_Y();
    knopfK(6, y, 80, 'Zurück', false); knopfK(94, y, 80, 'Kommt nicht', false);
    text('Überall sonst tippen = jetzt', W / 2, y - 14, 1, '#9a9a9a', 'c');
    if (now === 0 && S.t - Z.t0 > 2.5) text('Tippen startet den Song', W / 2, y - 28, 1, GELB, 'c');
  }
  function zeichneTaktEnde(){
    px(0, 0, W, H, '#10141c');
    kopfzeile('Einstellen', 'fertig', '');
    const n = Z.zeiten.filter(t => t != null).length;
    text('Geschafft!', W / 2, 40, 2, GELB, 'c');
    text(n + ' von ' + ZEILEN.length + ' Zeilen gesetzt.', W / 2, 64, 1, WEISS, 'c');
    text('Auf diesem Gerät ist das', W / 2, 82, 1, WEISS, 'c'); text('Spiel jetzt schon spielbar.', W / 2, 92, 1, WEISS, 'c');
    text('Für alle: Code an Claude', W / 2, 110, 1, WEISS, 'c'); text('schicken.', W / 2, 120, 1, WEISS, 'c');
    knopfK(14, 140, W - 28, 'Code kopieren', true); knopfK(14, 168, W - 28, 'Code teilen', false);
    knopfK(14, 196, W - 28, 'Probe spielen', false); knopfK(14, 224, W - 28, 'Noch einmal einstellen', false);
    if (S.t - Z.kopiert < 2) text('Kopiert!', W / 2, 252, 1, GELB, 'c');
  }
  function losTaktEnde(p){     // beim Loslassen, weil Kopieren und Teilen sonst am Handy nicht erlaubt sind
    if (!p || S.t - Z.endeT < .4) return;
    if (p.y >= 140 && p.y < 164) kopiere();
    else if (p.y >= 168 && p.y < 192) teile();
    else if (p.y >= 196 && p.y < 220){ const T = zeiten(); if (T) neuSpiel(T); }
    else if (p.y >= 224 && p.y < 248) neuTakt();
  }
  function neuTakt(){ Z = { ph: 'takt', zeiten: [], t0: S.t, blink: -9 }; songVonVorn(); }

  registriere({
    id: 'groel', name: 'Noch a Runde', kachel: 'Mitgröl- Spiel', titel: ['Noch a', 'Runde'],
    hilfe: ['Der Song läuft mit.', 'Tippe, wenn ein Krug im', 'Ring ist. Bei ALLE! grölen', 'alle: das zählt doppelt.'],
    figur: { blick: 'vorn', arme: 'hoch', mund: 'froh' },
    deko: (x, y) => { px(x + 56, y + 15, 7, 11, '#ffc107'); px(x + 56, y + 13, 7, 3, WEISS); px(x + 63, y + 18, 2, 5, '#e0e0e0'); },
    info: { key: 'rbarcade-groel-best', titel: 'Applaus',
      raenge: [[52, 'Frontmann', 'Rausch&Bart suchen noch einen Sänger.'], [40, 'Vorsänger', 'Der Stammtisch singt dir nach.'],
               [26, 'Stammtisch-Tenor', 'Laut war es. Richtig meistens auch.'], [12, 'Mitsummer', 'Den Refrain kannst du schon.'],
               [1, 'Playback', 'Die Lippen bewegt, mehr nicht.'], [0, 'Stummschaltung', 'Kein Ton, kein Krug, kein Takt.']],
      wort: n => n === 1 ? 'Punkt beim Mitgrölen' : 'Punkte beim Mitgrölen',
      teil: n => `Noch a Runde: ${n} Punkte beim Mitgrölen mit Rausch&Bart` },
    punkte: () => Z.punkte || 0, dbg: () => Z, zeilen: ZEILEN,
    hintergrund: () => { stube(); bahn(false); krug(RX + 60, LY + LH - 6, false); krug(RX + 118, LY + LH - 6, true); tisch(.1); },
    // Intro: Ein Krug rutscht in den Ring, der ganze Tisch reißt die Krüge hoch.
    introDauer: 2.2,
    intro(u){
      const TREFF = 1.3;
      stube();
      px(0, 31, W, 55, '#120c08'); px(0, 86, W, 2, '#5d4037');
      if (u > .2) text('Noch a Runde!', W / 2, 43, 2, GELB, 'c');
      if (u > .9) text('(Noch a Runde!)', W / 2, 66, 1, '#64b5f6', 'c');
      bahn(Math.abs(u - TREFF) < .25);
      if (u < TREFF) krug(RX + (TREFF - u) * 110, LY + LH - 6, true);
      if (u >= TREFF && u < TREFF + .6) text('Prost!', W / 2, LY + LH + 12 - (u - TREFF) * 14, 2, GELB, 'c');
      tisch(u >= TREFF ? .5 : 0);
      if (introKreuzt(TREFF)){ konfetti(RX, LY + 14, 16); pieps(1568, 0, .05, .04); pieps(2093, .05, .1, .04); }
      for (const t of [.3, .6, .9]) if (introKreuzt(t)) pieps(660, 0, .04, .03, 0, 'triangle');
    },
    neu(){
      if (!tsong){ Z = { ph: 'ohne', punkte: 0, t0: S.t }; return; }
      if (location.hash === '#takt'){ neuTakt(); return; }
      const T = zeiten();
      if (T) neuSpiel(T); else { Z = { ph: 'zettel', punkte: 0, t0: S.t }; songVonVorn(); }
    },
    tipp(p){
      if (p && p.x > W - 30 && p.y > H - 28) return;
      if (Z.ph === 'spiel') tippSpiel();
      else if (Z.ph === 'takt') tippTakt(p);
      else if (Z.ph === 'zettel'){ if (tsong && tsong.paused && !tsong.ended) titelAn(); konfetti(p ? p.x : W / 2, p ? p.y : 150, 8); pieps(880, 0, .04, .03); }
      else if (Z.ph === 'ohne'){ S.mode = 'menue'; S.mt = S.t - 5; }
      else if ((Z.ph === 'aus' || Z.ph === 'fertig') && Z.rt < 1.6) Z.rt = Math.min(Z.rt, .05);
    },
    los(p){ if (Z && Z.ph === 'taktEnde') losTaktEnde(p); },
    update(dt){
      if (Z.ph === 'spiel') updSpiel(dt);
      else if (Z.ph === 'aus' || Z.ph === 'fertig'){ Z.jubel -= dt; Z.rt -= dt; if (Z.rt <= 0){ S.msg = null; ende(); } }
      else if (Z.ph === 'takt'){ if (tsong && tsong.ended){ taktFertig(); Z.endeT = S.t; } else if (Z.ph === 'takt') Z.endeT = S.t; }
      else if (Z.ph === 'zettel'){ if (tsong && tsong.ended){ S.song = false; S.mode = 'menue'; S.mt = S.t - 5; S.teile = []; } }
    },
    zeichne(){
      if (Z.ph === 'takt') zeichneTakt();
      else if (Z.ph === 'taktEnde') zeichneTaktEnde();
      else if (Z.ph === 'zettel') zeichneZettel();
      else if (Z.ph === 'ohne'){ stube(); tisch(0); kasten('Kein Song', ['Die Datei titel.mp3 fehlt.'], WEISS); }
      else zeichneSpiel();
    },
  });
})();
