/* RB ARCADE – Der stille Admin (Lux): Zu Grabe getragen. Siehe ENTWICKLER.md */
(() => {
  const DINGE = [
    ['Die Kondition', 'Kondition'], ['Der Trainingsplan', 'Trainingsplan'], ['Die Pünktlichkeit', 'Pünktlichkeit'],
    ['Der letzte Sieg (1865)', 'letzter Sieg'], ['Das Fersentor', 'Fersentor'], ['Die Aufstiegsträume', 'Aufstiegsträume'],
    ['Das Fair Play', 'Fair Play'], ['Die Trainingsbeteiligung', 'Trainingsbeteiligung'], ['Der Vorsatz fürs neue Jahr', 'Vorsatz'],
    ['Die Abwehr', 'Abwehr'], ['Die Laufbereitschaft', 'Laufbereitschaft'], ['Das Kopfballspiel', 'Kopfballspiel'],
    ['Die Taktiktafel', 'Taktiktafel'], ['Die Viererkette', 'Viererkette'], ['Das Aufwärmen', 'Aufwärmen'],
    ['Die Abseitsfalle', 'Abseitsfalle'], ['Die Sixpack-Pläne', 'Sixpack-Pläne'], ['Das Dehnen', 'Dehnen'],
    ['Der Matchplan', 'Matchplan'], ['Die Zu-Null-Serie', 'Zu-Null-Serie'], ['Das alkoholfreie Bier', 'alkoholfreies Bier'],
    ['Die Schienbeinschoner', 'Schienbeinschoner'], ['Die Mannschaftssitzung', 'Mannschaftssitzung'], ['Der Doppelpass', 'Doppelpass'],
  ];
  const SPR = {
    kopf: ['Beigesetzt', 'In Würde', 'Amen.', 'Würdevoll'],
    rede: ['Die Trauerrede von Lux:', 'Lux findet bewegende Worte:', 'Ein paar Worte von Lux:', 'Lux spricht ergriffen:'],
    fehl: ['Das war pietätlos.', 'Das war pietätlos. Die Trauergäste tuscheln.', 'Das war pietätlos. Der Sarg liegt im Rasen.',
      'Das war pietätlos. Das gibt eine Beschwerde.', 'Das war pietätlos. Lux sagt nichts. Er denkt es.'],
    ende: ['Lux schließt den Friedhof. Wortlos.', 'Der Rest wird verstreut.', 'Für heute ist genug begraben.', 'Lux faltet die Hände. Feierabend.'],
  };
  const PV = { x: 90, y: 54 }, CW = 34;
  const GY = () => Math.round(226 + (H - 300) * .6);
  const CY = () => PV.y + clamp(Math.round((GY() - PV.y) * .42), 60, 110);
  let Z;
  function naechster(){
    if (!Z.deck.length) Z.deck = misch(DINGE.slice());
    const n = Z.punkte;
    Z.ding = Z.deck.pop();
    Z.amp = rnd(54, 68); Z.om = Math.min(3.6, 1.6 + n * .14); Z.phase = rnd(0, 6.28);
    Z.gw = n < 3 ? 54 : Math.max(40, 54 - (n - 2) * 2);
    Z.gx = Math.round(rnd(PV.x - Z.amp + 14, PV.x + Z.amp - 14));
    Z.lx = Z.gx < PV.x ? Z.gx + Z.gw / 2 + 14 : Z.gx - Z.gw / 2 - 14;
    Z.sarg = { x: PV.x + Z.amp * Math.sin(Z.phase), y: CY() };
    Z.ph = 'schwing'; Z.pt = S.t;
  }
  function pause(kopf, zeilen, dauer){ Z.ph = 'pause'; Z.rt = dauer; Z.pt = S.t; S.msg = { kopf, zeilen }; }
  function sarg(x, y){
    x = Math.round(x); y = Math.round(y);
    px(x - 15, y - 7, 30, 2, '#8d6e63'); px(x - 17, y - 5, 34, 10, '#6d4c41'); px(x - 15, y + 5, 30, 2, '#4e342e');
    px(x - 17, y - 5, 34, 1, '#a1887f');
    px(x - 1, y - 4, 2, 8, '#d7ccc8'); px(x - 4, y - 2, 8, 2, '#d7ccc8');
    px(x - 13, y + 1, 4, 1, GELB); px(x + 9, y + 1, 4, 1, GELB);
  }
  function seile(x, y){
    g.strokeStyle = '#c8b38a'; g.lineWidth = 1; g.beginPath();
    g.moveTo(PV.x + .5, PV.y); g.lineTo(Math.round(x) - 13.5, Math.round(y) - 7);
    g.moveTo(PV.x + .5, PV.y); g.lineTo(Math.round(x) + 13.5, Math.round(y) - 7); g.stroke();
  }
  function lux(x, y, sprich){
    figur(x, y, { blick: 'vorn', hemd: '#212121', aermel: '#212121', haar: '#2b2b2b' });
    px(x - 1, y - 18, 2, 3, WEISS); px(x, y - 16, 1, 3, '#555');
    text('Lux', x, y + 3, 1, '#bdbdbd', 'c');
    if (sprich >= 0){
      const bx = clamp(x - 14, 2, W - 30), by = y - 44;
      px(bx, by, 28, 13, SCHWARZ); px(bx + 1, by + 1, 26, 11, WEISS); px(x - 1, by + 13, 3, 2, WEISS); px(x - 1, by + 15, 1, 2, WEISS);
      text('.'.repeat(Math.min(3, 1 + Math.floor(sprich / .3))), bx + 14, by + 1, 1, SCHWARZ, 'c');
    }
  }
  function friedhof(n){   // n: Kreuze der heute Beigesetzten
    for (let y = 19, i = 0; y < H; y += 10, i++) px(0, y, W, 10, ['#2a2f3a', '#2e3440', '#323846', '#363d4c'][Math.min(3, i >> 2)]);
    px(130, 64, 12, 12, '#cfd8dc'); px(128, 66, 2, 8, '#cfd8dc'); px(142, 66, 2, 8, '#cfd8dc'); px(132, 62, 8, 2, '#cfd8dc');
    const gy = GY();
    // Hügel und alte Steine
    px(0, gy - 22, W, 22, '#28331f');
    for (let i = 0; i < 7; i++){ const x = 8 + i * 26 + (i % 2) * 6; px(x, gy - 18 - (i % 3) * 2, 9, 12, '#5f6b70'); px(x + 1, gy - 20 - (i % 3) * 2, 7, 2, '#5f6b70'); }
    // Kreuze der heute Beigesetzten
    for (let k = 0; k < n; k++){ const x = 6 + (k * 37) % 168, y = gy - 4 - (k % 2) * 3; px(x, y - 9, 2, 10, '#e0e0e0'); px(x - 2, y - 7, 6, 2, '#e0e0e0'); }
    px(0, gy, W, H - gy, '#3b4a2f');
    for (let i = 0; i < 30; i++) px((i * 41) % W, gy + 4 + (i * 13) % (H - gy - 6), 2, 1, '#4b5d3a');
    // Gerüst
    px(4, PV.y - 2, 3, gy - PV.y + 6, '#5d4037'); px(W - 7, PV.y - 2, 3, gy - PV.y + 6, '#5d4037');
    px(2, PV.y - 4, W - 4, 4, '#795548'); px(PV.x - 2, PV.y, 5, 2, '#3e2723');
  }
  function grab(gx, gw){
    const gy = GY(), l = Math.round(gx - gw / 2);
    px(l - 2, gy + 2, gw + 4, 16, '#5d4037');
    px(l, gy + 4, gw, 12, '#140c06'); px(l, gy + 4, gw, 2, '#2b1a0e');
    px(l + gw + 3, gy + 8, 14, 6, '#6d4c41'); px(l + gw + 6, gy + 5, 8, 3, '#6d4c41');
  }
  registriere({
    id: 'admin', name: 'Der stille Admin', titel: ['Stiller', 'Admin'],
    hilfe: ['Zu Grabe getragen:', 'Tippe, wenn der Sarg genau', 'über dem Grab hängt.', 'Daneben ist pietätlos.'],
    figur: { blick: 'vorn', hemd: '#212121', aermel: '#212121', haar: '#2b2b2b' },
    deko: (x, y) => { px(x + 56, y + 20, 18, 8, '#6d4c41'); px(x + 57, y + 19, 16, 1, '#8d6e63'); px(x + 64, y + 21, 2, 6, '#d7ccc8'); px(x + 62, y + 23, 6, 1, '#d7ccc8');
      px(x + 14, y + 12, 2, 14, '#e0e0e0'); px(x + 11, y + 15, 8, 2, '#e0e0e0'); },
    info: { key: 'rbarcade-admin-best', titel: 'Ruhe sanft',
      raenge: [[20, 'Der stille Admin', 'Kein Wort. Nur perfekte Arbeit.'], [14, 'Zeremonienmeister', 'Würdevoll, pünktlich, schwarz gekleidet.'],
               [9, 'Sargträger', 'Stark im Tragen, still im Reden.'], [5, 'Totengräber-Lehrling', 'Die Schaufel hält er schon richtig.'],
               [1, 'Friedhofsgärtner', 'Wenigstens die Blumen sind schön.'], [0, 'Pietätlos', 'Kein einziger Sarg im Grab.']],
      wort: n => n === 1 ? 'würdige Beisetzung' : 'würdige Beisetzungen',
      teil: n => `Der stille Admin: ${n} ${n === 1 ? 'würdige Beisetzung' : 'würdige Beisetzungen'}, die Trauerrede war kurz` },
    punkte: () => Z.punkte, dbg: () => Z,
    hintergrund: () => { friedhof(0); grab(60, 54); seile(96, CY()); sarg(96, CY()); lux(108, GY() + 14, -1); },
    // Intro: Der Sarg pendelt aus, schwebt über dem Grab und senkt sich feierlich.
    // Lux nimmt den Hut ab und hält eine Trauerrede: "...".
    introDauer: 2.4,
    intro(u){
      friedhof(0);
      const gy = GY(), cy = CY(), GX = 90, LX = 136, SENK = 1.0, ZU = 1.8, HUT = 1.95;
      if (u < 2.4){ px(0, 20, W, 25, 'rgba(0,0,0,.45)'); text('Wir verabschieden:', W / 2, 23, 1, '#9e9e9e', 'c'); text('Die Kondition', W / 2, 33, 1, GELB, 'c'); }
      grab(GX, 54);
      if (u < ZU){
        const p = Math.min(1, u / SENK), x = GX + 58 * Math.pow(1 - p, 1.5) * Math.sin(u * 6 + 1.2);
        const q = clamp((u - SENK) / (ZU - SENK), 0, 1), y = lerp(cy, gy + 26, q * q);
        g.save(); g.beginPath(); g.rect(0, 0, W, gy + 16); g.clip();
        seile(x, y); sarg(x, y);
        g.restore();
      } else { const l = GX - 27; px(l, gy + 4, 54, 12, '#4e342e'); px(l + 2, gy + 3, 50, 2, '#6d4c41'); }
      // Lux, erst mit Hut, dann den Hut in den Händen
      lux(LX, gy + 14, u >= 2.1 ? u - 2.1 : -1);
      const ly = gy + 14;
      if (u < HUT + .1){ const hb = u >= HUT ? 3 : 0; px(LX - 6, ly - 27 - hb, 12, 2, '#111'); px(LX - 4, ly - 32 - hb, 8, 5, '#111'); px(LX - 4, ly - 28 - hb, 8, 1, '#424242'); }
      else { px(LX - 5, ly - 13, 10, 2, '#111'); px(LX - 4, ly - 11, 8, 4, '#111'); }
      if (introKreuzt(SENK)) pieps(392, 0, .1, .04, 0, 'triangle');
      if (introKreuzt(ZU)) [262, 330, 392, 523].forEach((f, i) => pieps(f, i * .12, i === 3 ? .4 : .12, .04, 0, 'triangle'));
      if (introKreuzt(HUT + .1)) pieps(220, 0, .06, .03);
    },
    neu(){ Z = { punkte: 0, leben: 3, deck: [], ph: 'schwing', pt: 0, rt: 0, ok: false, ding: null, sarg: null }; naechster(); },
    tipp(p){
      if (Z.ph === 'pause'){ if (S.t - Z.pt > .7 && Z.leben > 0) Z.rt = Math.min(Z.rt, .05); return; }
      if (p && p.x > W - 30 && p.y > H - 28) return;
      if (Z.ph !== 'schwing' || S.t - Z.pt < .3) return;
      const d = Math.abs(Z.sarg.x - Z.gx), tol = (Z.gw - CW) / 2 + 3;
      Z.d = d;
      if (d <= tol){ Z.ph = 'senken'; Z.pt = S.t; Z.x0 = Z.sarg.x; pieps(392, 0, .1, .04, 0, 'triangle'); }
      else { Z.ph = 'fall'; Z.pt = S.t; Z.vy = 0; pieps(300, 0, .12, .05, 120); }
    },
    update(dt){
      const s = Z.sarg;
      if (Z.ph === 'schwing'){
        Z.phase += Z.om * dt; s.x = PV.x + Z.amp * Math.sin(Z.phase); s.y = CY();
      } else if (Z.ph === 'senken'){
        const p = Math.min(1, (S.t - Z.pt) / .8);
        s.x = lerp(Z.x0, Z.gx, Math.min(1, p * 3)); s.y = lerp(CY(), GY() + 26, p * p);
        if (p >= 1){
          Z.punkte++; Z.ok = true; konfetti(Z.gx, GY() - 4, 10); S.blitz = .04;
          [262, 330, 392, 523].forEach((f, i) => pieps(f, i * .12, i === 3 ? .4 : .12, .04, 0, 'triangle'));
          pause(wahl(SPR.kopf), umbruch(`Ruhe in Frieden, ${Z.ding[1]}.`, 26).concat(umbruch(wahl(SPR.rede), 26)), 1.9);
        }
      } else if (Z.ph === 'fall'){
        Z.vy += 600 * dt; s.y += Z.vy * dt;
        if (s.y >= GY() + 8){
          s.y = GY() + 8; Z.leben--; Z.ok = false; S.beben = .3; snd.fehler();
          if (navigator.vibrate) try { navigator.vibrate(70); } catch(e){}
          if (Z.leben > 0) pause('Daneben!', umbruch(wahl(SPR.fehl), 26), 1.6);
          else pause('Amen.', umbruch('Das war pietätlos. ' + wahl(SPR.ende), 26), 2.4);
        }
      } else if (Z.ph === 'pause'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; if (Z.leben <= 0){ ende(); return; } naechster(); }
      }
    },
    zeichne(){
      friedhof(Math.min(Z.punkte, 30));
      const s = Z.sarg, gy = GY();
      px(0, 20, W, 25, 'rgba(0,0,0,.45)');
      text('Wir verabschieden:', W / 2, 23, 1, '#9e9e9e', 'c');
      text(Z.ding[0], W / 2, 33, 1, GELB, 'c');
      grab(Z.gx, Z.gw);
      const versenkt = Z.ph === 'senken' || (Z.ph === 'pause' && Z.ok);
      if (versenkt){ g.save(); g.beginPath(); g.rect(0, 0, W, gy + 16); g.clip(); }
      if (!(Z.ph === 'pause' && Z.ok)){ if (Z.ph !== 'fall' && !(Z.ph === 'pause' && !Z.ok)) seile(s.x, s.y); sarg(s.x, s.y); }
      if (versenkt) g.restore();
      if (Z.ph === 'pause' && Z.ok){ const l = Math.round(Z.gx - Z.gw / 2); px(l, gy + 4, Z.gw, 12, '#4e342e'); px(l + 2, gy + 3, Z.gw - 4, 2, '#6d4c41'); }
      lux(Z.lx, gy + 14, Z.ph === 'pause' && Z.ok && S.t - Z.pt > .35 ? S.t - Z.pt - .35 : -1);
      kopfzeile('Särge', pad3(Z.punkte), Z.leben);
      if (Z.punkte < 2 && Z.ph === 'schwing'){ px(16, H - 22, W - 32, 15, SCHWARZ); text('Tippen = Absenken', W / 2, H - 18, 1, GELB, 'c'); }
      if (S.msg && Z.ph === 'pause' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, WEISS);
    },
  });
})();
