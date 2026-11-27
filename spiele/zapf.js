/* RB ARCADE – Zapfmeister */
(() => {
  const SPR = {
    gut: ['Wie vom Profi.', 'Der Wirt nickt anerkennend.', 'So ein schönes Bier.', 'Schaumkrone wie gemalt.', 'Das geht runter wie nix.', 'Otto Heinrich wäre stolz.'],
    viel: ['Der Wirt schaut böse.', 'Das wischt du selber auf.', 'Schade um das gute Bier.', 'Die Theke schwimmt.'],
    wenig: ['Das ist ein Pfiff, kein Bier.', 'Da fehlt die Hälfte.', 'Ist das für ein Kind?', 'Geizig eingeschenkt.'],
  };
  let Z;
  const GX = 58, GW = 64, GH = 132, GB = () => H - 78;
  function neuesGlas(){
    Z.fuell = 0; Z.ph = 'bereit';
    Z.ziel = rnd(.5, .9);
    Z.tol = Math.max(.025, .065 - Z.biere * .003);
    Z.eilig = Z.biere > 0 && Z.biere % 6 === 5;
    Z.tempo = Math.min(1.5, .42 + Z.biere * .05) * rnd(.9, 1.15) * (Z.eilig ? 1.7 : 1);
  }
  function werte(){
    const d = Z.fuell - Z.ziel;
    Z.ph = 'ergebnis';
    if (Math.abs(d) <= Z.tol){
      Z.biere++; Z.rt = 1.15; Z.ok = true;
      S.msg = { kopf: Math.abs(d) < Z.tol / 3 ? 'Perfekt!' : 'Passt!', zeilen: umbruch(wahl(SPR.gut), 26) };
      snd.tor(); konfetti(GX + GW / 2, GB() - Z.fuell * GH, 20);
    } else {
      Z.leben--; Z.rt = 1.6; Z.ok = false; S.beben = .25;
      S.msg = { kopf: d > 0 ? 'Zu viel!' : 'Zu wenig!', zeilen: umbruch(wahl(d > 0 ? SPR.viel : SPR.wenig), 26) };
      snd.fehler();
    }
  }
  function szene(){
    px(0, 0, W, H, '#1b1b1b');
    for (let i = 0; i < 6; i++){ px(8 + i * 30, 30, 14, 26, i % 2 ? '#2e7d32' : '#7a4a21'); px(12 + i * 30, 24, 6, 6, i % 2 ? '#2e7d32' : '#7a4a21'); }
    px(0, 58, W, 3, '#3a3a3a');
    px(0, GB() + 4, W, H, '#7a4a21'); px(0, GB() + 4, W, 4, '#9a6230');
    px(80, 66, 20, 34, '#9e9e9e'); px(72, 100, 36, 8, '#bdbdbd'); px(86, 108, 8, 10, '#9e9e9e'); px(100, 72, 26, 7, SCHWARZ); px(100, 72, 26, 2, '#555');
  }
  registriere({
    id: 'zapf', name: 'Zapfmeister', titel: ['Zapf-', 'meister'],
    hilfe: ['Finger halten = zapfen.', 'Am Strich loslassen.', 'Drei Fehlzapfungen,', 'dann ist Sperrstunde.'],
    figur: { blick: 'vorn', hemd: '#2e7d32', aermel: '#2e7d32', haar: '#9e9e9e' },
    deko: (x, y) => { px(x + 51, y + 13, 9, 14, WEISS); px(x + 52, y + 17, 7, 9, '#ffc107'); px(x + 60, y + 16, 3, 7, WEISS); },
    info: { key: 'rbarcade-zapf-best', titel: 'Sperrzeit',
      raenge: [[30, 'Zapfmeister', 'Der Wirt bietet dir eine Fixanstellung an.'], [18, 'Schankprofi', 'Die Schaumkrone hat Auszeichnungen verdient.'],
               [10, 'Aushilfe', 'Für die dritte Halbzeit reicht es.'], [4, 'Lehrling', 'Die Theke ist nass, aber alle haben Bier.'],
               [1, 'Ein Bier', 'Immerhin eines. Es ist schon wieder leer.'], [0, 'Trocken', 'Kein Bier. Die JHV ist in Gefahr.']],
      wort: n => n === 1 ? 'Bier richtig gezapft' : 'Biere richtig gezapft',
      teil: n => `Zapfmeister: ${n} ${n === 1 ? 'Bier' : 'Biere'} genau am Strich` },
    punkte: () => Z.biere, dbg: () => Z,
    hintergrund: szene,
    introDauer: 2.0,
    intro(u){
      szene();
      const gb = GB(), voll = Math.min(.78, u / 1.5 * .78), y = gb - voll * GH;
      if (u < 1.5) px(88, 118, 4, Math.max(0, y - 118), '#ffc107');
      px(GX + 3, y, GW - 6, gb - y, '#ffc107'); px(GX + 3, y, GW - 6, Math.min(9, gb - y), WEISS);
      px(GX, gb - GH - 4, 3, GH + 4, WEISS); px(GX + GW - 3, gb - GH - 4, 3, GH + 4, WEISS); px(GX, gb, GW, 3, WEISS);
      px(GX + GW, gb - GH + 20, 12, 3, WEISS); px(GX + GW + 9, gb - GH + 20, 3, 50, WEISS); px(GX + GW, gb - GH + 67, 12, 3, WEISS);
      if (u >= 1.5 && Math.floor(u * 8) % 2) text('Perfekt!', W / 2, gb + 14, 2, GELB, 'c');
      for (let z = .1; z < 1.5; z += .1) if (introKreuzt(z)) pieps(200 + z * 300, 0, .05, .02, 0, 'triangle');
      if (introKreuzt(1.5)) snd.tor();
    },
    neu(){ Z = { biere: 0, leben: 3, ph: 'bereit', fuell: 0, ziel: .7, tol: .06, tempo: .45, rt: 0, ok: false, eilig: false, giess: 0 }; neuesGlas(); },
    tipp(){
      if (Z.ph === 'bereit'){ Z.ph = 'zapft'; }
      else if (Z.ph === 'ergebnis' && Z.rt > .3 && Z.rt < (Z.ok ? .75 : 1.2)) Z.rt = .05;
    },
    los(){ if (Z.ph === 'zapft') werte(); },
    taste(k, unten){ if (k !== ' ' && k !== 'Enter') return; if (unten) this.tipp(); else this.los(); },
    update(dt){
      if (Z.ph === 'zapft'){
        Z.fuell += Z.tempo * dt;
        if (S.t - Z.giess > .07){ Z.giess = S.t; pieps(140 + Z.fuell * 500, 0, .05, .02, 0, 'triangle'); }
        if (Z.fuell >= 1.04) werte();
      } else if (Z.ph === 'ergebnis'){
        Z.rt -= dt;
        if (Z.rt <= 0){ S.msg = null; if (Z.leben > 0) neuesGlas(); else ende(); }
      }
    },
    zeichne(){
      szene();
      const gb = GB(), voll = Math.min(Z.fuell, 1), y = gb - voll * GH;
      if (Z.ph === 'zapft') px(88, 118, 4, Math.max(0, y - 118), '#ffc107');
      if (voll > 0){ px(GX + 3, y, GW - 6, gb - y, '#ffc107'); px(GX + 3, y, GW - 6, Math.min(9, gb - y), WEISS); }
      if (Z.fuell > 1){ px(GX - 4, gb - GH - 4, GW + 8, 6, WEISS); px(GX - 6, gb - GH, 4, 30, WEISS); px(GX + GW + 2, gb - GH, 4, 22, WEISS); }
      px(GX, gb - GH - 4, 3, GH + 4, WEISS); px(GX + GW - 3, gb - GH - 4, 3, GH + 4, WEISS); px(GX, gb, GW, 3, WEISS);
      px(GX + GW, gb - GH + 20, 12, 3, WEISS); px(GX + GW + 9, gb - GH + 20, 3, 50, WEISS); px(GX + GW, gb - GH + 67, 12, 3, WEISS);
      const zy = gb - Z.ziel * GH, band = Math.max(2, Math.round(Z.tol * GH));
      px(GX - 9, zy - band, 6, band * 2, '#d32f2f'); px(GX + GW + 3, zy - band, 6, band * 2, '#d32f2f');
      px(GX - 12, zy, 12, 1, WEISS); px(GX + GW, zy, 12, 1, WEISS);
      text('Strich', GX - 14, zy - 3, 1, '#ff8a80', 'r');
      kopfzeile('Biere', pad3(Z.biere), Z.leben);
      if (Z.eilig && Z.ph !== 'ergebnis' && Math.floor(S.t * 4) % 2) text('Wegi-Tempo!', W / 2, 23, 1, GELB, 'c');
      if (Z.biere < 2 && Z.ph === 'bereit'){ px(22, H - 34, W - 44, 15, SCHWARZ); text('Halten ... loslassen', W / 2, H - 30, 1, GELB, 'c'); }
      if (S.msg && Z.ph === 'ergebnis') kasten(S.msg.kopf, S.msg.zeilen, Z.ok ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
