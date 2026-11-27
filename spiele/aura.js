/* RB ARCADE – Aura-Einlauf */
(() => {
  let U;
  const BOX = 34, LY = () => H - 60;
  const ANZUG = { hemd: '#111', aermel: '#111', haar: '#2b2b2b' };
  function szene(){
    px(0, 0, W, H, '#101820');
    px(0, 19, 46, H, '#1c2733'); px(W - 46, 19, 46, H, '#1c2733');
    px(46, 19, W - 92, 60, '#2e7d32'); px(46, 77, W - 92, 2, WEISS);
    for (let i = 0; i < 10; i++) px(i % 2 ? 6 + (i * 13) % 34 : W - 40 + (i * 11) % 34, 34 + i * 19, 3, 3, GELB);
  }
  function fehltritt(wort){
    U.leben--; U.kombi = 0; U.fb = wort; U.fbT = S.t; S.beben = .2; snd.fehler();
    if (U.leben <= 0){
      U.ph = 'anpfiff'; U.rt = 2.3; U.marken = [];
      S.msg = { kopf: 'Anpfiff!', zeilen: umbruch('Die Aura fällt sofort auf 2. Wie jedes Jahr.', 26) };
      pieps(2000, .2, .5, .05, 1900);
    }
  }
  function schlag(seite){
    if (U.ph !== 'lauf') return;
    const m = U.marken.filter(q => !q.weg && Math.abs(q.x - BOX) < 17).sort((a, b) => Math.abs(a.x - BOX) - Math.abs(b.x - BOX))[0];
    if (!m) return fehltritt('Zu früh!');
    if (m.s !== seite) return fehltritt('Falscher Fuss!');
    const d = Math.abs(m.x - BOX), mult = 1 + Math.floor(U.kombi / 8);
    m.weg = true; U.kombi++; U.schritt++;
    U.aura += (d < 6 ? 20 : 10) * mult; U.fb = d < 6 ? 'Perfekt!' : 'Gut'; U.fbT = S.t;
    pieps(seite === 'L' ? 523 : 659, 0, .07, .05);
    if (U.kombi % 8 === 0){ pieps(1047, .05, .12, .04); konfetti(W / 2, H * .45, 16); }
  }
  registriere({
    id: 'aura', name: 'Aura-Einlauf', titel: ['Aura-', 'Einlauf'],
    hilfe: ['Links oder rechts tippen,', 'wenn das Feld im Rahmen ist', 'Im Takt bleiben.', 'Drei Stolperer = Anpfiff.'],
    figur: Object.assign({ blick: 'vorn' }, ANZUG),
    deko: (x, y) => { px(x + 41, y + 17, 2, 6, '#d32f2f'); px(x + 28, y + 3, 28, 1, GELB); px(x + 28, y + 3, 1, 30, GELB); px(x + 55, y + 3, 1, 30, GELB); },
    info: { key: 'rbarcade-aura-best', titel: 'Anpfiff',
      raenge: [[5000, 'Lichtgestalt', 'Die Aura ist vom Mond aus sichtbar.'], [2500, 'Laufsteg-Profi', 'Der Anzug sitzt, der Blick auch.'],
               [1200, 'Auftritt gelungen', 'Bis zum Anpfiff sah es gut aus.'], [500, 'Mitläufer', 'Der Anzug war geliehen.'],
               [100, 'Stolperer', 'Über die eigene Krawatte gefallen.'], [0, 'Keine Aura', 'Du wurdest für den Platzwart gehalten.']],
      wort: () => 'Aura beim Einlaufen',
      teil: n => `Aura-Einlauf: ${n} Aura beim Einlaufen, nach dem Anpfiff nur noch 2` },
    punkte: () => U.aura, dbg: () => U,
    hintergrund: szene,
    introDauer: 2.0,
    intro(u){
      szene();
      const my = Math.round(lerp(H + 70, H * .6, Math.min(1, u / 1.4))), bein = u < 1.4 ? 1 + Math.floor(u * 6) % 2 : 0;
      for (let i = 0; i < Math.min(4, Math.floor(u * 2.5)); i++){
        const r = 30 + i * 8; g.strokeStyle = i % 2 ? WEISS : GELB; g.lineWidth = 1;
        g.strokeRect(W / 2 - r + .5, my - 54 - i * 6 + .5, r * 2, 60 + i * 10);
      }
      gross(W / 2 - 26, my - 4, Object.assign({ blick: 'vorn', bein }, ANZUG), 1.6);
      gross(W / 2 + 26, my - 4, Object.assign({ blick: 'vorn', bein: bein ? 3 - bein : 0 }, ANZUG), 1.6);
      gross(W / 2, my, Object.assign({ blick: 'vorn', bein }, ANZUG), 2.2);
      px(W / 2 - 1, my - 38, 3, 12, '#d32f2f');
      if (introKreuzt(.3) || introKreuzt(.7) || introKreuzt(1.1)) pieps(523, 0, .07, .05);
    },
    neu(){ U = { aura: 0, kombi: 0, leben: 3, marken: [], naechst: 1, t: 0, schritt: 0, ph: 'lauf', rt: 0, fb: '', fbT: -9 }; },
    tipp(p){ if (p) schlag(p.x < W / 2 ? 'L' : 'R'); },
    taste(k, unten){ if (!unten) return; if (k === 'ArrowLeft') schlag('L'); else if (k === 'ArrowRight') schlag('R'); },
    update(dt){
      if (U.ph === 'anpfiff'){ U.rt -= dt; if (U.rt <= 0){ S.msg = null; ende(); } return; }
      U.t += dt;
      const tempo = Math.min(140, 66 + U.t * 1.3), takt = Math.max(.34, .66 - U.t * .005);
      U.naechst -= dt;
      if (U.naechst <= 0){ U.marken.push({ x: W + 12, s: Math.random() < .5 ? 'L' : 'R', weg: false }); U.naechst = takt; }
      for (const m of U.marken){
        m.x -= tempo * dt;
        if (!m.weg && m.x < BOX - 18){ m.weg = true; fehltritt('Verpasst!'); if (U.ph !== 'lauf') return; }
      }
      U.marken = U.marken.filter(m => !m.weg && m.x > -20);
    },
    zeichne(){
      szene();
      const my = Math.round(H * .56), mult = 1 + Math.floor(U.kombi / 8), puls = Math.floor(S.t * 6) % 2;
      for (let i = 0; i < Math.min(4, mult); i++){
        const r = 30 + i * 8 + puls * 2; g.strokeStyle = i % 2 ? WEISS : GELB; g.lineWidth = 1;
        g.strokeRect(W / 2 - r + .5, my - 54 - i * 6 + .5, r * 2, 60 + i * 10);
      }
      const bein = U.ph === 'lauf' ? 1 + U.schritt % 2 : 0;
      gross(W / 2 - 26, my - 4, Object.assign({ blick: 'vorn', bein }, ANZUG), 1.6);
      gross(W / 2 + 26, my - 4, Object.assign({ blick: 'vorn', bein: bein ? 3 - bein : 0 }, ANZUG), 1.6);
      gross(W / 2, my, Object.assign({ blick: 'vorn', bein }, ANZUG), 2.2);
      px(W / 2 - 1, my - 38, 3, 12, '#d32f2f');
      const ly = LY();
      px(0, ly - 17, W, 34, SCHWARZ); px(0, ly - 18, W, 1, GELB);
      g.strokeStyle = WEISS; g.lineWidth = 2; g.strokeRect(BOX - 13, ly - 13, 26, 26);
      for (const m of U.marken){ px(m.x - 10, ly - 10, 20, 20, m.s === 'L' ? WEISS : GELB); text(m.s, m.x, ly - 3, 1, SCHWARZ, 'c'); }
      if (S.t - U.fbT < .45) text(U.fb, BOX + 22, ly - 30, 1, U.fb === 'Perfekt!' || U.fb === 'Gut' ? GELB : '#ff8a80');
      px(0, ly + 17, W / 2 - 1, H, '#2a2a2a'); px(W / 2 + 1, ly + 17, W / 2, H, '#3a3300');
      text('< Links', W / 4, ly + 28, 1, WEISS, 'c'); text('Rechts >', W * .75, ly + 28, 1, GELB, 'c');
      kopfzeile('Aura', String(U.aura), U.leben);
      if (mult > 1) text('Kombi x' + mult, W - 4, 23, 1, GELB, 'r');
      if (S.msg && U.ph === 'anpfiff') kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();
