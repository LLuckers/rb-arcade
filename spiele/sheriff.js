/* RB ARCADE – Der Scheiben-Sheriff (Koch). Discgolf mit Vollgas: Balken laden, im Korb landen. */
(() => {
  const SPR = {
    korb: ['Yeehaw! Mitten in die Ketten.', 'Schneller als sein Schatten.', 'Die Ketten singen. Yeehaw!', 'Koch zieht, Koch trifft.',
           'Den Sheriff-Stern hat er verdient.', 'Vollgas und trotzdem drin.'],
    kurz: ['Zu kurz, Partner.', 'Die Scheibe hatte keine Lust mehr.', 'Halbgas? Nicht bei Koch.', 'Da fehlt eine Pferdelänge.',
           'Im Staub gelandet.'],
    weit: ['Drüber. Der Korb hat sich geduckt.', 'Zu viel Vollgas, sogar für Koch.', 'Ab in die Prärie.', 'Die Scheibe reitet weiter.',
           'Vorbei. Der Korb winkt ihr nach.'],
    amerika: ['Voll durchgezogen. Die Scheibe ist jetzt in Amerika.', 'Über den Horizont. Grüße nach Texas.',
              'Die Scheibe ist jetzt in Amerika. Wirklich.', 'Vollgas bis zum Bildrand. Und weiter.'],
  };
  let Z;
  const X0 = 24, KOCH = 12, GY = () => H - 72;

  function himmel(){
    const b = ['#ffb74d', '#ffa726', '#ff9800', '#fb8c00', '#f57c00'];
    const hh = GY();
    for (let i = 0; i < 5; i++) px(0, i * hh / 5, W, hh / 5 + 1, b[i]);
    px(128, 46, 18, 18, '#fff3c4'); px(126, 50, 22, 10, '#fff3c4'); px(132, 44, 10, 22, '#fff3c4');
    /* Tafelberge */
    px(10, hh - 30, 40, 30, '#bf6a3a'); px(16, hh - 36, 26, 6, '#bf6a3a'); px(100, hh - 22, 70, 22, '#a85a32'); px(112, hh - 28, 34, 6, '#a85a32');
    px(0, hh - 10, W, 10, '#c97b45');
    /* Kaktus */
    const kx = 60, ky = hh;
    px(kx, ky - 22, 4, 22, '#558b2f'); px(kx - 5, ky - 15, 5, 3, '#558b2f'); px(kx - 5, ky - 20, 3, 5, '#558b2f');
    px(kx + 4, ky - 12, 4, 3, '#558b2f'); px(kx + 6, ky - 17, 3, 5, '#558b2f');
    px(0, hh, W, H - hh, '#d7a86e');
    for (let x = 4; x < W; x += 17) px(x, hh + 2 + (x * 7) % 5, 3, 1, '#b8894f');
    px(0, hh + 4, W, 10, '#8d6e63'); px(0, hh + 4, W, 1, '#6d4c41');
    for (let x = X0; x < W; x += 20) px(x, hh + 14, 1, 3, '#6d4c41');
  }
  function korb(x, rassel, wind){
    const y = GY();
    if (wind){
      px(x, y - 52, 1, 12, '#757575');
      const fl = Math.floor(S.t * 8) % 2, w = 4 + Math.abs(wind) * 2;
      px(wind > 0 ? x + 1 : x - w, y - 52 + fl, w, 4, '#d32f2f');
    }
    px(x - 1, y - 40, 2, 40, '#9e9e9e');
    px(x - 8, y - 41, 17, 3, '#ffc107');
    for (let i = 0; i < 6; i++){
      const cx = x - 6 + i * 2.5, wk = rassel > 0 ? Math.sin(S.t * 45 + i * 1.7) * 2 * rassel : 0;
      for (let j = 0; j < 14; j += 2) px(cx + (x - cx) * j / 28 + wk * j / 14, y - 38 + j, 1, 1, '#cfd8dc');
    }
    px(x - 9, y - 23, 19, 2, '#bdbdbd'); px(x - 8, y - 21, 17, 7, '#757575'); px(x - 8, y - 21, 17, 1, '#9e9e9e');
    for (let i = 0; i < 17; i += 3) px(x - 8 + i, y - 20, 1, 5, '#616161');
    px(x - 4, y - 1, 9, 1, '#616161');
  }
  function scheibe(x, y, kipp, gr){
    if (gr){ px(x - 5, y, 11, 3, '#ff5722'); px(x - 3, y - 1, 7, 1, kipp ? '#ffccbc' : '#ff8a65'); px(x - 5, y + 2, 11, 1, '#bf360c'); return; }
    px(x - 3, y, 7, 2, '#ff5722'); px(x - 2, y - (kipp ? 1 : 0), 5, 1, '#ff8a65');
  }
  function koch(lade, wurf, traurig, schau){
    g.save(); g.translate(KOCH, GY()); g.scale(2, 2);
    figur(0, 0, { blick: 'seite', bein: lade > 0 ? 2 : wurf > 0 ? 1 : 0, hemd: '#6d4c41', aermel: '#6d4c41', haar: '#3e2723' });
    px(-6, -26, 13, 1, '#5d4037'); px(-3, -30, 7, 4, '#795548'); px(-3, -27, 7, 1, '#3e2723');
    px(-2, -15, 3, 2, GELB); /* Stern */
    if (lade > 0){ const zit = lade > .6 ? Math.round(rnd(-1, 1)) : 0; scheibe(-6 + zit, -14 + zit); }
    else if (wurf > 0){ px(1, -17, 6, 2, '#6d4c41'); px(7, -17, 2, 2, HAUT); }
    else if (schau){ px(0, -24, 2, 8, '#6d4c41'); px(1, -25, 5, 2, HAUT); }
    else if (!traurig) scheibe(4, -13);
    g.restore();
  }
  function neuerKorb(){
    let x; do x = Math.round(rnd(62, 158)); while (Math.abs(x - Z.kx) < 22);
    Z.kx = x;
    Z.tol = Math.max(4, 10 - Z.koerbe * .4);
    if (Z.koerbe >= 5){
      const max = Math.min(3, 1 + Math.floor((Z.koerbe - 5) / 4));
      Z.wind = wahl([-1, 1]) * Math.ceil(rnd(0, max));
      if (!Z.windGesehen){ Z.windGesehen = true; Z.windHinweis = 2.2; }
    } else Z.wind = 0;
  }
  function pause(kopf, zeile, ok, dauer){ Z.ph = 'pause'; Z.rt = dauer; Z.ok = ok; S.msg = { kopf, zeilen: umbruch(zeile, 26) }; }
  function wirf(auto){
    const drift = Z.wind * 6, xb = X0 + Z.L;
    Z.amerika = auto || xb + drift > W + 2;
    Z.xb = xb; Z.drift = Z.amerika ? 60 : drift;
    Z.xl = xb + Z.drift;
    Z.ph = 'flug'; Z.ft = 0; Z.fd = .55 + Math.min(1, Math.abs(Z.xl - X0) / 300); Z.wurfT = .3; Z.wuerfe++;
    snd.kick(); pieps(300, 0, .12, .03, 900, 'triangle');
  }
  function bahn(q){
    const x = lerp(X0, Z.xb, q) + Z.drift * q * q;
    const dist = Math.abs(Z.xl - X0), bogen = 18 + dist * .38;
    const yEnd = Z.treffer ? GY() - 22 : GY() - 2;
    return { x, y: lerp(GY() - 32, yEnd, q) - bogen * 4 * q * (1 - q) - (Z.amerika ? q * q * 50 : 0) };
  }

  registriere({
    id: 'sheriff', name: 'Der Scheiben- Sheriff', titel: ['Scheiben-', 'Sheriff'],
    hilfe: ['Halten lädt den Wurf.', 'Loslassen, wenn der Balken', 'beim Korb ist.', 'Ab 5 Körben weht Wind.'],
    figur: { blick: 'seite', hemd: '#6d4c41', aermel: '#6d4c41', haar: '#3e2723' },
    deko: (x, y) => {
      const kx = x + 64, ky = y + 33;
      px(kx - 1, ky - 24, 2, 24, '#9e9e9e'); px(kx - 6, ky - 25, 12, 2, '#ffc107');
      for (let i = 0; i < 4; i++) px(kx - 4 + i * 2.5, ky - 23, 1, 9, '#cfd8dc');
      px(kx - 6, ky - 14, 12, 5, '#757575'); scheibe(x + 22, y + 14);
    },
    info: { key: 'rbarcade-sheriff-best', titel: 'Feierabend',
      raenge: [[20, 'Scheiben-Sheriff', 'Schnellste Scheibe im Westen.'], [13, 'Hilfssheriff', 'Der Stern glänzt schon fast.'],
               [8, 'Cowboy', 'Yeehaw! Die Ketten klingeln.'], [4, 'Greenhorn', 'Noch grün hinter den Ohren.'],
               [1, 'Zufallstreffer', 'Einer drin. Reiner Zufall, Partner.'], [0, 'Platzverweis', 'Der Sheriff bittet zur Stadtgrenze.']],
      wort: n => n === 1 ? 'Korb getroffen' : 'Körbe getroffen',
      teil: n => `Der Scheiben-Sheriff: ${n} ${n === 1 ? 'Korb' : 'Körbe'} mit Vollgas, Yeehaw` },
    punkte: () => Z.koerbe, dbg: () => Z,
    hintergrund: () => { himmel(); korb(120, 0, 0); koch(0, 0, false); },
    introDauer: 2.4,
    intro(u){
      /* Er holt weit aus, die Scheibe fliegt im hohen Bogen über den Korb hinaus, er schaut ihr nach. */
      himmel();
      const gy = GY(), kx = 120, lade = u < .7;
      korb(kx, 0, 0);
      px(kx, gy + 4, 1, 10, WEISS);
      const end = Math.min(W, X0 + 320 * Math.min(u, .7) * Math.min(u, .7));
      px(X0, gy + 6, end - X0, 6, u > .45 ? '#ff7043' : GELB); px(X0, gy + 6, end - X0, 1, '#fff59d');
      koch(lade ? u + .3 : 0, !lade && u < 1.0 ? 1 : 0, !lade, u >= 1.25);
      if (!lade && u < 1.7){
        const q = (u - .7) / 1.0;
        scheibe(lerp(X0 + 6, W + 30, q), gy - 32 - 135 * 4 * q * (1 - q), Math.floor(u * 20) % 2, true);
      }
      if (u >= 1.7){
        const bx = 30, bz = gy - 92;
        px(bx, bz, 50, 14, WEISS); px(bx + 6, bz + 14, 4, 3, WEISS);
        text('Yeehaw?', bx + 25, bz + 4, 1, SCHWARZ, 'c');
      }
      for (const z of [.1, .25, .4, .55]) if (introKreuzt(z)) pieps(200 + z * 600, 0, .03, .03);
      if (introKreuzt(.7)){ snd.kick(); pieps(300, 0, .5, .03, 1400, 'triangle'); }
      if (introKreuzt(1.5)) pieps(1200, 0, .6, .03, 250, 'triangle');
    },
    neu(){
      Z = { koerbe: 0, leben: 3, kx: 0, tol: 9, wind: 0, ph: 'bereit', L: 0, th: 0, ft: 0, fd: 1, xb: 0, xl: 0, drift: 0,
            amerika: false, treffer: false, rassel: 0, wurfT: 0, rt: 0, ok: false, wuerfe: 0, amerikas: 0, windGesehen: false,
            windHinweis: 0, landX: 0, gelandet: false };
      neuerKorb();
    },
    tipp(){
      if (Z.ph === 'pause'){ if (Z.rt < .7) Z.rt = Math.min(Z.rt, .05); return; }
      if (Z.ph !== 'bereit') return;
      Z.ph = 'laden'; Z.L = 0; Z.th = 0;
    },
    los(){ if (Z.ph === 'laden') wirf(false); },
    update(dt){
      if (Z.rassel > 0) Z.rassel -= dt;
      if (Z.wurfT > 0) Z.wurfT -= dt;
      if (Z.windHinweis > 0) Z.windHinweis -= dt;
      if (Z.ph === 'laden'){
        Z.th += dt;
        const f = 1 + Math.min(Z.koerbe, 16) * .05;
        Z.L += (28 + 85 * Z.th) * f * dt;
        if (Math.floor(Z.th * 12) !== Math.floor((Z.th - dt) * 12)) pieps(200 + Z.L * 4, 0, .03, .02);
        if (X0 + Z.L >= W - 1){ Z.L = W - 1 - X0; wirf(true); }
      } else if (Z.ph === 'flug'){
        Z.treffer = !Z.amerika && Math.abs(Z.xl - Z.kx) <= Z.tol;
        Z.ft += dt / Z.fd;
        if (Z.ft >= 1){
          Z.ft = 1; Z.landX = Z.xl;
          if (Z.treffer){
            Z.koerbe++; Z.rassel = .8; S.blitz = .05; konfetti(Z.kx, GY() - 30, 28);
            for (let i = 0; i < 9; i++) pieps(rnd(1700, 2700), i * .035, .03, .03);
            snd.tor();
            pause(Math.abs(Z.xl - Z.kx) < Z.tol / 3 ? 'Yeehaw!' : 'Korb!', wahl(SPR.korb), true, 1.1);
          } else {
            Z.leben--; S.beben = .3; snd.fehler();
            if (Z.amerika) pause('Amerika!', Z.amerikas++ ? wahl(SPR.amerika) : SPR.amerika[0], false, 1.8);
            else if (Z.xl < Z.kx) pause('Zu kurz!', wahl(SPR.kurz), false, 1.5);
            else pause('Zu weit!', wahl(SPR.weit), false, 1.5);
          }
        }
      } else if (Z.ph === 'pause'){
        Z.rt -= dt;
        if (Z.rt <= 0){
          S.msg = null;
          if (Z.leben <= 0){ ende(); return; }
          if (Z.ok) neuerKorb();
          Z.ph = 'bereit'; Z.L = 0;
        }
      }
    },
    zeichne(){
      himmel();
      const gy = GY();
      korb(Z.kx, Z.rassel, Z.wind);
      px(Z.kx, gy + 4, 1, 10, WEISS);
      /* Ladebalken */
      if (Z.L > 0){
        const end = Math.min(W, X0 + Z.L), heiss = Z.ph === 'laden' && Z.th > .9;
        px(X0, gy + 6, end - X0, 6, heiss ? '#ff7043' : GELB); px(X0, gy + 6, end - X0, 1, '#fff59d');
        px(end - 1, gy + 4, 2, 10, Z.ph === 'laden' ? WEISS : '#ffe082');
      }
      koch(Z.ph === 'laden' ? Z.th + .01 : 0, Z.wurfT, Z.ph === 'pause' && !Z.ok);
      if (Z.ph === 'flug'){ const b = bahn(Z.ft); scheibe(b.x, b.y, Math.floor(S.t * 20) % 2, true); }
      else if (Z.ph === 'pause' && !Z.amerika){
        if (Z.ok) scheibe(Z.kx, gy - 19, false, true);
        else if (Z.landX > X0 && Z.landX < W) scheibe(Z.landX, gy - 3, false, true);
      }
      kopfzeile('Körbe', pad3(Z.koerbe), Z.leben);
      if (Z.koerbe >= 5 || Z.wind){
        px(0, 19, W, 12, 'rgba(0,0,0,.45)');
        if (Z.wind){
          const pf = (Z.wind > 0 ? '>' : '<').repeat(Math.abs(Z.wind));
          text('Wind', 4, 22, 1, WEISS); text(pf, 34, 22, 1, Math.abs(Z.wind) > 2 ? '#ff5252' : GELB);
          text('Stärke ' + Math.abs(Z.wind), W - 4, 22, 1, WEISS, 'r');
        } else text('Windstill', W / 2, 22, 1, WEISS, 'c');
      }
      if (Z.windHinweis > 0 && Z.ph !== 'pause'){
        px(18, 36, W - 36, 24, SCHWARZ); px(19, 37, W - 38, 22, GELB);
        text('Jetzt weht Wind!', W / 2, 40, 1, SCHWARZ, 'c'); text('Balken anpassen', W / 2, 50, 1, SCHWARZ, 'c');
      }
      if (Z.wuerfe < 2 && (Z.ph === 'bereit' || Z.ph === 'laden')){
        px(6, gy + 20, 138, 16, SCHWARZ);
        text(Z.ph === 'laden' ? 'Loslassen = werfen' : 'Halten = laden', 75, gy + 25, 1, GELB, 'c');
      }
      if (S.msg && Z.ph === 'pause' && Z.rt > .15) kasten(S.msg.kopf, S.msg.zeilen, Z.ok ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
