/* RB ARCADE – Alles zu Tobi (Die Lebensversicherung). Referenzbeispiel für weitere Spiele, siehe ENTWICKLER.md */
(() => {
  const SPR = {
    tor: ['Tobi macht ihn. Wer sonst.', 'Plan A funktioniert.', 'Ball zu Tobi, Tor. Taktik aufgegangen.', 'Tobi trifft im Schlaf.', 'So einfach ist Fussball.'],
    fehl: ['Der steht nur zur Zierde da.', 'Plan B wäre auch Tobi gewesen.', 'Der Ball ist weg. Für immer.', 'Falscher Mann, richtige Idee.'],
    wer: {
      'Wegi': ['Wegi nimmt die Ferse. Daneben.', 'Wegi probiert es elegant. Leider.'],
      'Schüdi': ['Der Coach stoppt ihn mit dem Knie. Au.', 'Schüdi tanzt um den Ball herum.'],
      'Bicka': ['Bicka erzählt zuerst einen Witz. Ball weg.', 'Bicka lacht. Der Gegner hat den Ball.'],
      'Gery': ['Gery fotografiert den Ball erst einmal.', 'Gery findet den Pass architektonisch schwach.'],
      'Klaus': ['Klaus prüft zuerst die Polizze.', 'Klaus hat die Brille nicht auf. Ball vorbei.'],
      'Bensch': ['Bensch spielt zu gut. Keiner versteht es.', 'Der Legionär wartet auf Mitspieler. Vergeblich.'],
      'Kay': ['Kay serviert ihn dem Gegner.', 'Kay balanciert den Ball. Aufs Tablett.'],
      'Dronca': ['Dronca reagiert. Gleich. Moment noch.', 'Dronca nimmt ihn an. Morgen.'],
      'Lux': ['Lux sagt nichts. Und tut nichts.', 'Lux startet den Ball neu.'],
      'Dangl': ['Dangl hält die Rute. Nicht den Ball.', 'Dangl gibt dem Ball einen Spitznamen.'],
      'Schmölli': ['Schmölli war da. Der Ball jetzt nicht mehr.', 'Schmölli stand eh schon dort. Wieso auch immer.'],
      'Koch': ['Koch zieht voll durch. Ball in Amerika.', 'Koch gibt 180 Prozent. Der Ball platzt.'],
    },
    aus: ['Ins Aus. Tobi schaut traurig.', 'Der Ball liegt jetzt beim Wirt.'],
  };
  let A;
  const BX = 90, BY = () => H - 44, OBEN = 96, UNTEN = () => H - 96;
  function aufstellung(){
    const n = 3 + Math.min(3, Math.floor(A.tore / 3)), tempo = Math.min(58, 24 + A.tore * 2.2);
    A.sp = [];
    const namen = misch(Object.keys(SPR.wer));
    for (let i = 0; i <= n; i++){
      const w = rnd(0, 6.28);
      A.sp.push({ x: rnd(20, W - 20), y: rnd(OBEN, UNTEN()), vx: Math.cos(w) * tempo, vy: Math.sin(w) * tempo * .6, tobi: i === 0, name: i === 0 ? 'Tobi' : namen[i - 1] });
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
    introDauer: 2.0,
    intro(u){
      T.x = 90; T.w = 60; feld(); tor();
      const ty = TY + 76, jubel = u > 1.4;
      figur(40, H - 104, { blick: 'hinten', bein: u < .2 ? 1 : 0 });
      figur(90, ty, { blick: 'vorn', haar: '#2b2b2b', mund: jubel ? 'froh' : '', arme: jubel ? 'hoch' : '', hupf: jubel ? Math.floor(u * 8) % 2 * 2 : 0 });
      px(77, ty - 37, 26, 11, GELB); text('Tobi', 90, ty - 35, 1, SCHWARZ, 'c');
      let bx = 90, by = TY - 9;
      if (u < .9){ bx = lerp(46, 90, u / .9); by = lerp(H - 112, ty - 9, u / .9); }
      else if (u < 1.4){ by = lerp(ty - 9, TY - 9, (u - .9) / .5); }
      ball(bx, by, u > 1.2);
      if (introKreuzt(.05) || introKreuzt(.9)) snd.kick();
      if (introKreuzt(1.4)){ snd.tor(); S.netz = S.t; }
    },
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
          pause('Fehlpass!', Math.random() < .75 ? wahl(SPR.wer[s.name]) : wahl(SPR.fehl), false, 1.5);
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
        figur(s.x, s.y, { blick: 'vorn', bein: 1 + Math.floor(S.t * 8 + s.x) % 2, haar: s.tobi ? '#2b2b2b' : aussehen(s.name).haar, mund: s.tobi ? 'froh' : '' });
        if (s.tobi){ px(s.x - 13, s.y - 37, 26, 11, GELB); text('Tobi', s.x, s.y - 35, 1, SCHWARZ, 'c'); }
        else text(s.name, s.x, s.y + 3, 1, WEISS, 'c');
      }
      if (b.y > -10) ball(b.x, b.y, A.ph === 'schuss' && A.schuss > .5);
      const sek = Math.ceil(A.zeit);
      kopfzeile('Tore', pad3(A.tore), '0:' + String(sek).padStart(2, '0'));
      if (A.tore < 1 && A.ph === 'ziel'){ px(16, H - 22, W - 32, 15, SCHWARZ); text('Tippen = Pass dorthin', W / 2, H - 18, 1, GELB, 'c'); }
      if (S.msg && A.ph === 'pause' && A.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, A.ok ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
