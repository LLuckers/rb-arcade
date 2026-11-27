/* RB ARCADE – Der Bobo-Baumeister (Gery): Sanfte Sanierung. Siehe ENTWICKLER.md */
(() => {
  const SPR = {
    nutzung: ['Yoga-Studio', 'Co-Working', 'Hafermilch-Bar', 'Vinyl-Laden', 'Lastenrad-Garage', 'Töpferkurs', 'Pop-up-Galerie',
      'Matcha-Bar', 'Barbershop', 'Sauerteig-Labor', 'Kombucha-Keller', 'Concept-Store', 'Pflanzenshop', 'Siebdruck',
      'Boulderhalle', 'Podcast-Studio', 'Fixie-Werkstatt', 'Second-Hand', 'Craft-Beer-Bar', 'Vegan-Bistro', 'Avocado-Bar',
      'Rösterei', 'Upcycling', 'Dachgarten', 'Makramee-Kurs', 'Bio-Greißler', 'Reparatur-Bar', 'Klangschalen'],
    nachbarn: ['Die Nachbarn reden schon.', 'Die Nachbarn reden schon. Gery sagt: Das ist Charme.',
      'Die Nachbarn reden schon. Gery nennt es Bestand.', 'Die Nachbarn reden schon. Haus mit Geschichte.',
      'Die Nachbarn reden schon. Zu viele rote Lichter.', 'Die Nachbarn reden schon. Gery lächelt nur.'],
    lob: ['Der Falter schreibt drüber.', 'Instagram ist begeistert.', 'Sanft saniert, gut verdient.', 'Neu: Lastenrad-Stellplatz.',
      'Miete verdreifacht. Charmant.', 'Erste Hafermilch-Lieferung.', 'Warteliste fürs Co-Working.', 'Gery trägt jetzt zwei Mützen.'],
    ende: ['Baustopp. Die Nachbarn haben gewonnen.', 'Baustopp. Der Familienbetrieb bleibt, wie er war.',
      'Baustopp. Gery trinkt erst einmal einen Hafer-Latte.', 'Baustopp. Das Haus behält seine Geschichte.'],
  };
  const SP = [42, 90, 138], FW = 32, FX0 = 16, FX1 = 164;
  const OBEN = 50, UNTEN = () => H - 64;
  const raster = () => { const p = (UNTEN() - OBEN) / 4; return { p, h: Math.min(40, Math.round(p - 12)) }; };
  const fenster = i => { const r = raster(), c = i % 3, z = Math.floor(i / 3); return { x: SP[c] - FW / 2, y: Math.round(OBEN + z * r.p + (r.p - r.h) / 2), w: FW, h: r.h, cx: SP[c], cy: OBEN + z * r.p + r.p / 2, p: r.p }; };
  let Z;
  const rote = () => Z.f.filter(f => f.rot);
  function nutzung(){ if (!Z.deck.length) Z.deck = misch(SPR.nutzung.slice()); return Z.deck.pop(); }
  function zuendeRot(){
    const frei = Z.f.map((f, i) => i).filter(i => !Z.f[i].rot && S.t - Z.f[i].seit > .35);
    if (!frei.length) return;
    const alt = frei.filter(i => !Z.f[i].neu), i = wahl(alt.length && Math.random() < .7 ? alt : frei);
    Z.f[i].rot = true; Z.f[i].seit = S.t; Z.f[i].schild = null;
    pieps(196, 0, .05, .025, 0, 'triangle');
  }
  function abstand(){ return Math.max(.4, 1.25 * Math.pow(.955, Z.punkte)); }
  function umbauen(i){
    const f = Z.f[i];
    f.rot = false; f.neu = true; f.seit = S.t; f.schild = nutzung(); f.deko = Math.floor(rnd(0, 3));
    Z.punkte++;
    const q = fenster(i); konfetti(q.cx, q.y + 6, 8);
    pieps(660, 0, .05, .04); pieps(990, .05, .08, .04);
    if (Z.punkte % 10 === 0){ Z.lob = { s: wahl(SPR.lob), t: S.t }; snd.leben(); }
  }
  function strafe(){
    Z.leben--; S.beben = .3; snd.fehler();
    if (navigator.vibrate) try { navigator.vibrate(70); } catch(e){}
    Z.ph = 'pause'; Z.rt = Z.leben > 0 ? 1.6 : 2.2;
    S.msg = Z.leben > 0 ? { kopf: 'Tratsch!', zeilen: umbruch(wahl(SPR.nachbarn), 26) } : { kopf: 'Baustopp!', zeilen: umbruch(wahl(SPR.ende), 26) };
  }
  function fassade(fs){   // fs: Zustand der zwölf Fenster, oder null für das Standbild
    for (let y = 19, i = 0; y < H; y += 8, i++) px(0, y, W, 8, i % 2 ? '#1d2440' : '#222a4a');
    for (let i = 0; i < 14; i++) px((i * 53) % W, 24 + (i * 37) % 40, 1, 1, '#9fa8da');
    // Nachbarhäuser
    px(0, OBEN - 6, FX0 - 2, H, '#5b4e45'); px(FX1 + 2, OBEN + 4, W - FX1, H, '#4e5b58');
    // Haus
    px(FX0 - 4, OBEN - 18, FX1 - FX0 + 8, 4, '#7a2e22');
    px(FX0, OBEN - 14, FX1 - FX0, H - 30 - OBEN + 14, '#d8c3a5');
    for (let y = OBEN - 14; y < UNTEN() + 30; y += 6) px(FX0, y, FX1 - FX0, 1, '#ccb595');
    px(FX0, UNTEN() + 2, FX1 - FX0, 3, '#b39a78');
    // Baustellen-Banner
    px(FX0 + 10, OBEN - 13, FX1 - FX0 - 20, 11, '#2b2b2b'); text('Sanfte Sanierung', W / 2, OBEN - 11, 1, GELB, 'c');
    // Erdgeschoß mit Tür
    const ey = UNTEN() + 5;
    px(W / 2 - 9, ey + 4, 18, H - 30 - ey - 4, '#5d4037'); px(W / 2 - 7, ey + 6, 14, 8, '#ffe8b0'); px(W / 2 + 4, ey + 18, 2, 2, GELB);
    px(W / 2 - 22, ey + 2, 44, 3, '#3e2723');
    // Straße
    px(0, H - 30, W, 30, '#3a3a3a'); px(0, H - 30, W, 2, '#777');
    for (let i = 0; i < 12; i++){
      const q = fenster(i), f = fs ? fs[i] : { rot: (i * 7) % 5 === 1, neu: (i * 3) % 4 === 0, deko: i % 3, seit: -9 };
      fensterMalen(q, f);
    }
  }
  function fensterMalen(q, f){
    px(q.x - 3, q.y - 3, q.w + 6, 3, '#bfa98a'); px(q.x - 2, q.y + q.h, q.w + 4, 3, '#bfa98a');
    if (f.rot){
      const puls = Math.floor(S.t * 6 + q.cx) % 2;
      px(q.x, q.y, q.w, q.h, puls ? '#d32f2f' : '#b71c1c');
      px(q.x + 3, q.y + 3, q.w - 6, q.h - 6, puls ? '#ff5252' : '#e53935');
      px(q.cx - 1, q.y, 2, 5, '#3a0d0d'); px(q.cx - 3, q.y + 5, 6, 3, '#ff8a80');
      px(q.x, q.y, 5, q.h, '#7f1d1d'); px(q.x + q.w - 5, q.y, 5, q.h, '#7f1d1d');
    } else if (f.neu){
      px(q.x, q.y, q.w, q.h, '#fff3d0'); px(q.x + 2, q.y + 2, q.w - 4, q.h - 4, '#ffe8b0');
      px(q.cx, q.y, 1, q.h, '#e8cf94'); px(q.x, q.y + Math.round(q.h / 2), q.w, 1, '#e8cf94');
      if (f.deko === 0){ px(q.x + 4, q.y + q.h - 6, 6, 5, '#8d5524'); px(q.x + 3, q.y + q.h - 12, 3, 6, '#43a047'); px(q.x + 7, q.y + q.h - 14, 3, 8, '#2e7d32'); }
      else if (f.deko === 1){ px(q.cx + 6, q.y, 1, 7, '#5d4037'); px(q.cx + 5, q.y + 7, 3, 4, '#ffb300'); }
      else { px(q.x + q.w - 12, q.y + q.h - 5, 8, 4, '#212121'); px(q.x + q.w - 9, q.y + q.h - 4, 2, 2, '#e0e0e0'); }
    } else {
      px(q.x, q.y, q.w, q.h, '#37474f'); px(q.x + 2, q.y + 2, q.w - 4, q.h - 4, '#455a64');
      px(q.cx, q.y, 1, q.h, '#2b3a42'); px(q.x, q.y + Math.round(q.h / 2), q.w, 1, '#2b3a42');
    }
  }
  function gery(x, y, froh, ohneBecher){
    figur(x, y, { blick: 'vorn', mund: froh ? 'froh' : '', haar: '#5a3a1e', hemd: '#6d8b74', aermel: '#4e6b56', bein: 0 });
    px(x - 4, y - 28, 8, 4, '#d4a017'); px(x - 3, y - 29, 6, 1, '#d4a017');           // Haube
    px(x - 3, y - 23, 3, 2, '#222'); px(x + 1, y - 23, 3, 2, '#222'); px(x - 2, y - 22, 1, 1, HAUT); px(x + 2, y - 22, 1, 1, HAUT);   // Brille
    px(x - 4, y - 20, 8, 2, '#5a3a1e'); px(x - 3, y - 18, 6, 2, '#5a3a1e');           // Bart
    if (!ohneBecher){ px(x + 6, y - 16, 3, 4, WEISS); px(x + 6, y - 16, 3, 1, '#8d6e63'); }   // Becher
  }
  registriere({
    id: 'bobo', name: 'Der Bobo- Baumeister', titel: ['Bobo-Bau-', 'meister'],
    hilfe: ['Sanfte Sanierung:', 'Rote Lichter antippen,', 'dann wird es hip.', 'Drei rote = Nachbarn reden.'],
    figur: { blick: 'vorn', mund: 'froh', haar: '#5a3a1e', hemd: '#6d8b74', aermel: '#4e6b56' },
    deko: (x, y) => { px(x + 10, y + 12, 12, 14, '#d32f2f'); px(x + 12, y + 14, 8, 10, '#ff5252'); px(x + 62, y + 12, 12, 14, '#ffe8b0'); px(x + 64, y + 20, 3, 5, '#43a047'); },
    info: { key: 'rbarcade-bobo-best', titel: 'Baustopp',
      raenge: [[45, 'Stararchitekt', 'Der Siebte hat ein neues Wahrzeichen.'], [30, 'Bobo-Baumeister', 'Aus jedem Zimmer ein Konzept.'],
               [18, 'Altbau-Sanierer', 'Stuck gerettet, Miete verdoppelt.'], [9, 'Zwischenmieter', 'Ein paar Zimmer sind schon hip.'],
               [1, 'Praktikant', 'Ein Zimmer hip, der Rest hat noch Geschichte.'], [0, 'Baustopp', 'Das Haus bleibt, wie es war.']],
      wort: n => n === 1 ? 'Zimmer umgewidmet' : 'Zimmer umgewidmet',
      teil: n => `Der Bobo-Baumeister: ${n} Zimmer sanft saniert` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => { fassade(null); gery(10, H - 30, true); },
    // Intro: Die Fassade ist dunkel, ein Fenster nach dem anderen glüht rot. Gery kommt mit dem Plan,
    // ein Tipp, das Fenster wird warmweiß, das Schild klappt heraus. Dann wird der Rest im Takt hip.
    introDauer: 2.4,
    intro(u){
      const ROT = [[4, .1], [9, .25], [2, .4], [7, .55], [11, .7], [3, .85]], ZIEL = 7, TIPP = 1.3;
      const UM = [[4, 1.7], [9, 1.8], [11, 1.9], [3, 2.0], [2, 2.1]];
      const fs = Array.from({ length: 12 }, (_, i) => ({ rot: false, neu: false, deko: i % 3 }));
      for (const [i, t] of ROT) if (u >= t) fs[i].rot = true;
      for (const [i, t] of UM.concat([[ZIEL, TIPP]])) if (u >= t){ fs[i].rot = false; fs[i].neu = true; }
      fassade(fs);
      // Gery schlendert mit dem Plan unterm Arm herein
      const gx = Math.round(lerp(-26, 20, clamp((u - .2) / .9, 0, 1))), geht = u > .2 && u < 1.1;
      g.save(); g.translate(gx, H - 7 - (geht && Math.floor(u * 8) % 2 ? 2 : 0)); g.scale(2, 2);
      gery(0, 0, u >= TIPP, true);
      px(2, -15, 11, 3, '#90caf9'); px(2, -15, 1, 3, '#64b5f6'); px(12, -15, 1, 3, '#64b5f6'); px(5, -14, 4, 1, WEISS);   // Plan unterm Arm
      g.restore();
      // der Tipp aufs Fenster
      const q = fenster(ZIEL);
      if (u >= TIPP - .1 && u < TIPP + .25){
        const r = Math.round(4 + (u - TIPP + .1) * 40);
        g.strokeStyle = WEISS; g.lineWidth = 1; g.strokeRect(q.cx - r + .5, q.cy - r + .5, r * 2, r * 2);
      }
      // das Schild klappt heraus
      if (u >= TIPP){
        const s = 'Hafermilch-Bar', w = tw(s) + 6, x = clamp(q.cx - w / 2, 2, W - 2 - w), k = Math.min(1, (u - TIPP) / .15);
        const h = Math.max(1, Math.round(11 * k)), y = q.y + Math.round(q.h / 2) - 8 + Math.round((11 - h) / 2);
        px(x, y, w, h, '#3e2723'); if (k >= 1){ px(x + 1, y + 1, w - 2, 9, '#f5deb3'); text(s, x + 3, y + 2, 1, '#3e2723'); }
      }
      for (const [, t] of ROT) if (introKreuzt(t)) pieps(196, 0, .05, .025, 0, 'triangle');
      if (introKreuzt(TIPP)){ pieps(660, 0, .05, .04); pieps(990, .05, .08, .04); konfetti(q.cx, q.y + 6, 10); }
      UM.forEach(([i, t], n) => { if (introKreuzt(t)) pieps(523 + n * 110, 0, .06, .035); });
    },
    neu(){
      Z = { punkte: 0, leben: 3, ph: 'bau', rt: 0, naechst: .9, deck: [], lob: null, start: S.t,
            f: Array.from({ length: 12 }, () => ({ rot: false, neu: false, seit: -9, schild: null, deko: 0 })) };
    },
    tipp(p){
      if (Z.ph === 'pause'){ if (Z.rt < 1 && Z.leben > 0) Z.rt = .05; return; }
      if (!p){ const r = Z.f.map((f, i) => i).filter(i => Z.f[i].rot).sort((a, b) => Z.f[a].seit - Z.f[b].seit); if (r.length) umbauen(r[0]); return; }
      if (p.x > W - 30 && p.y > H - 28) return;
      let best = -1, bd = 1e9;
      for (let i = 0; i < 12; i++){
        const q = fenster(i);
        if (Math.abs(p.x - q.cx) > 25 || Math.abs(p.y - q.cy) > q.p / 2 + 2) continue;
        const d = Math.hypot(p.x - q.cx, p.y - q.cy); if (d < bd){ bd = d; best = i; }
      }
      if (best >= 0 && Z.f[best].rot) umbauen(best);
      else pieps(140, 0, .03, .02);
    },
    update(dt){
      if (Z.ph === 'pause'){
        Z.rt -= dt;
        if (Z.rt <= 0){
          S.msg = null;
          if (Z.leben <= 0){ ende(); return; }
          for (const f of Z.f) if (f.rot){ f.rot = false; f.seit = S.t; }
          Z.ph = 'bau'; Z.naechst = 1.1;
        }
        return;
      }
      Z.naechst -= dt;
      if (Z.naechst <= 0){
        zuendeRot();
        if (Z.punkte >= 25 && Math.random() < .25) zuendeRot();
        Z.naechst = abstand() * rnd(.8, 1.2);
      }
      if (rote().length >= 3) strafe();
    },
    zeichne(){
      fassade(Z.f);
      gery(10, H - 30, S.t - Math.max(...Z.f.map(f => f.neu ? f.seit : -9)) < .6);
      // Schilder der frisch umgebauten Zimmer, das neueste oben
      Z.f.map((f, i) => [f, i]).filter(([f]) => f.schild && S.t - f.seit < 1.2).sort((a, b) => a[0].seit - b[0].seit).forEach(([f, i]) => {
        const q = fenster(i), w = tw(f.schild) + 6, x = clamp(q.cx - w / 2, 2, W - 2 - w), y = q.y + Math.round(q.h / 2) - 5 - Math.round(Math.min(1, (S.t - f.seit) * 6) * 3);
        px(x, y, w, 11, '#3e2723'); px(x + 1, y + 1, w - 2, 9, '#f5deb3'); text(f.schild, x + 3, y + 2, 1, '#3e2723');
      });
      kopfzeile('Zimmer', pad3(Z.punkte), Z.leben);
      if (Z.lob && S.t - Z.lob.t < 1.8){ px(0, 20, W, 12, GELB); text(Z.lob.s, W / 2, 23, 1, SCHWARZ, 'c'); }
      if (Z.punkte < 2 && Z.ph === 'bau'){ px(16, H - 22, W - 32, 15, SCHWARZ); text('Tippen = Umbauen', W / 2, H - 18, 1, GELB, 'c'); }
      if (S.msg && Z.ph === 'pause' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, Z.leben > 0 ? WEISS : (Math.floor(S.t * 4) % 2 ? WEISS : '#ffcdd2'));
    },
  });
})();
