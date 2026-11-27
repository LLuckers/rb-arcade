/* RB ARCADE – Wer ist Kevin? Kein echtes Spiel, nur ein Scherz. Siehe ENTWICKLER.md */
(() => {
  /* Antworten: höchstens 52 Zeichen. Kevin wird nie gefunden. */
  const SPR = {
    kopf: ['Falsch!', 'Nein.', 'Leider.', 'Hmm. Nein.', 'Auch nicht.', 'Nope.'],
    nein: ['Falsch. Das ist nicht Kevin.', 'Auch nicht.', 'Der kennt Kevin auch nicht.', 'Das bist du selbst.', 'Knapp. Nein, doch nicht.',
           'Das ist der Wirt.', 'Der wollte nur aufs Klo.', 'Das ist Kevins Cousin. Glaubt er.', 'Der war nicht mal eingeladen.',
           'Das ist ein Kellner. Nicht Kay.', 'Der dachte, DU bist Kevin.', 'Der hat auch nur zurückgegrüsst.', 'Der heisst Kevin. Ist aber nicht Kevin.'],
  };
  const MAX = 6, BUCHST = ['A', 'B', 'C', 'D'];
  const HAARFARBEN = HAARE.concat([HAUT, '#e65100', '#fafafa']);
  const HEMDFARBEN = HEMDEN.concat(['#8a8a8a', '#ad1457', '#5d4037', WEISS]);
  let Z;

  function person(){
    return { haar: wahl(HAARFARBEN), hemd: wahl(HEMDFARBEN), aermel: wahl(HEMDFARBEN), mund: wahl(['', 'froh', 'froh', 'traurig']),
      arme: wahl(['', '', 'hoch', 'breit']), bart: Math.random() < .4, brille: Math.random() < .35, kappe: Math.random() < .25 ? wahl(HEMDEN) : '',
      krone: Math.random() < .06, ph: rnd(0, 6) };
  }
  function mischen(){ Z.leute = [person(), person(), person(), person()]; }
  function zelle(i){
    const top = 48, h = Math.min(110, Math.floor((H - 64 - top) / 2));
    return { x: 8 + (i % 2) * 86, y: top + Math.floor(i / 2) * (h + 4), w: 78, h };
  }
  function wahlTreffen(i){
    if (Z.ph === 'aufl'){ if (Z.rt < 2.6) Z.rt = .01; return; }
    if (Z.ph === 'antwort'){ if (Z.rt < 1.2) Z.rt = .01; return; }
    Z.vers++; Z.gewaehlt = i; Z.ph = 'antwort'; Z.rt = 1.6;
    if (!Z.stapel.length) Z.stapel = misch(SPR.nein.slice());
    S.msg = { kopf: wahl(SPR.kopf), zeilen: umbruch(Z.stapel.pop(), 22) };
    S.beben = .15; snd.fehler();
  }
  function kopf(x, y, o, sc){
    /* Extras auf den Kopf der Figur, Koordinaten wie figur() */
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc);
    figur(0, 0, o);
    const ky = -25 - (o.hupf || 0);
    if (o.bart){ px(-4, ky + 4, 8, 3, o.haar === HAUT ? '#6b4a2b' : o.haar); px(-3, ky + 7, 6, 1, o.haar === HAUT ? '#6b4a2b' : o.haar); px(-1, ky + 5, 2, 1, '#a0522d'); }
    if (o.brille){ px(-3, ky + 2, 3, 2, SCHWARZ); px(1, ky + 2, 3, 2, SCHWARZ); px(-3, ky + 3, 1, 1, '#90caf9'); px(2, ky + 3, 1, 1, '#90caf9'); }
    if (o.kappe){ px(-4, ky - 1, 8, 3, o.kappe); px(-4, ky + 1, 10, 1, o.kappe); }
    g.restore();
  }
  function antwort(){
    const c = zelle(3), y0 = c.y + c.h + 5, zl = S.msg.zeilen, h = 25 + zl.length * 9, bw = W - 36;
    px(4, y0, bw, h, SCHWARZ); px(6, y0 + 2, bw - 4, h - 4, WEISS);
    text(S.msg.kopf, 4 + bw / 2, y0 + 5, 2, '#c62828', 'c');
    zl.forEach((l, i) => text(l, 4 + bw / 2, y0 + 22 + i * 9, 1, SCHWARZ, 'c'));
  }
  function geheimnis(x, y, sc){
    const o = { blick: 'vorn', hemd: '#555', aermel: '#555', haar: '#333', arme: Math.floor(S.t * 3) % 2 ? 'hoch' : 'breit' };
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(sc, sc); figur(0, 0, o); px(-4, -25, 8, 7, '#333'); g.restore();
    text('?', x, y - 25 * sc - 18, 2, GELB, 'c');
  }

  registriere({
    id: 'kevin', name: 'Wer ist Kevin?', kachel: '???', kachelZeile: '???', ohneTitel: true, titel: ['Wer ist', 'Kevin?'],
    hilfe: ['Tippe auf Kevin.'],
    figur: { blick: 'vorn', hemd: '#8a8a8a', aermel: '#8a8a8a', haar: '#5a5a5a' },
    deko: (x, y) => { text('?', x + 62, y + 8, 2, GELB, 'c'); text('?', x + 20, y + 12, 1, '#9e9e9e', 'c'); },
    info: { key: 'rbarcade-kevin-best', titel: 'Wer?',
      raenge: [[0, 'Unbekannt', 'Kevin kennt dich übrigens auch nicht.']],
      wort: () => 'mal Kevin erkannt',
      teil: () => 'Wer ist Kevin? Ich weiss es auch nicht' },
    punkte: () => 0, dbg: () => Z,
    hintergrund: () => { px(0, 0, W, H, '#1a1a2e'); },
    neu(){ Z = { vers: 0, ph: 'wahl', rt: 0, gewaehlt: -1, leute: [], stapel: misch(SPR.nein.slice()) }; mischen(); },
    tipp(p){
      if (!p){ wahlTreffen(Math.floor(Math.random() * 4)); return; }
      for (let i = 0; i < 4; i++){ const c = zelle(i); if (p.x >= c.x && p.x < c.x + c.w && p.y >= c.y && p.y < c.y + c.h){ wahlTreffen(i); return; } }
      if (Z.ph !== 'wahl') wahlTreffen(-1);
    },
    taste(k, unten){
      if (!unten) return;
      const i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k.toLowerCase());
      if (i >= 0 && k.length === 1) wahlTreffen(i);
      else if (k === ' ' || k === 'Enter') this.tipp(null);
    },
    update(dt){
      if (Z.ph === 'wahl') return;
      Z.rt -= dt;
      if (Z.rt > 0) return;
      if (Z.ph === 'antwort'){
        if (Z.vers >= MAX){
          Z.ph = 'aufl'; Z.rt = 4.2; S.msg = { kopf: 'Auflösung', zeilen: umbruch('Niemand weiß, wer Kevin ist. Er grüßt trotzdem.', 26) };
          pieps(392, 0, .2, .05); pieps(330, .22, .2, .05); pieps(262, .44, .4, .05);
        } else { Z.ph = 'wahl'; Z.gewaehlt = -1; S.msg = null; mischen(); pieps(660, 0, .04, .03); pieps(880, .05, .04, .03); }
      } else if (Z.ph === 'aufl'){ S.msg = null; ende(); }
    },
    zeichne(){
      px(0, 0, W, H, '#1a1a2e');
      g.fillStyle = '#26264a';
      for (let y = 20; y < H; y += 10) for (let x = (y / 10 & 1) * 5; x < W; x += 10) g.fillRect(x, y, 1, 1);
      kopfzeile('Versuche', String(Z.vers), '');
      text('Wer ist Kevin?', W / 2 + 1, 26, 2, SCHWARZ, 'c'); text('Wer ist Kevin?', W / 2, 25, 2, GELB, 'c');
      if (Z.ph === 'aufl'){
        geheimnis(W / 2, Math.min(H - 40, Math.round(H * .37) + 100), 2);
        if (S.msg) kasten(S.msg.kopf, S.msg.zeilen, GELB);
        return;
      }
      Z.leute.forEach((o, i) => {
        const c = zelle(i), gew = Z.gewaehlt === i;
        px(c.x, c.y, c.w, c.h, gew ? '#c62828' : GELB); px(c.x + 2, c.y + 2, c.w - 4, c.h - 4, gew ? '#3a0d0d' : '#101020');
        text(BUCHST[i], c.x + 5, c.y + 5, 1, gew ? WEISS : GELB);
        const sc = c.h >= 80 ? 2 : 1.5, f = Object.assign({ blick: 'vorn', hupf: Z.ph === 'wahl' ? Math.floor(S.t * 3 + o.ph) % 2 : 0 }, o);
        kopf(c.x + c.w / 2, c.y + c.h - 8, f, sc);
        if (gew){ for (let k = 0; k < 16; k++){ px(c.x + 14 + k * 3, c.y + 14 + k * 3, 4, 4, '#ff1744'); px(c.x + c.w - 18 - k * 3, c.y + 14 + k * 3, 4, 4, '#ff1744'); } }
      });
      if (Z.ph === 'wahl'){
        const y0 = zelle(3).y + zelle(3).h + 6;
        px(4, y0, W - 36, 13, SCHWARZ);
        text(Z.vers === 0 ? 'Tippe auf Kevin.' : 'Neue Leute. Wer?', 4 + (W - 36) / 2, y0 + 3, 1, WEISS, 'c');
      }
      if (S.msg && Z.ph === 'antwort') antwort();
    },
  });
})();
