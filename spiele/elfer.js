/* RB ARCADE – Elferschiessen: Karl steht im Tor, die ganze Gruppe tritt an. Siehe entwurf/ENTWICKLER.md
   Jeder schießt, wie er ist. Die Regeln pro Schütze stehen in LEUTE (plan = was passiert, bild = woran man es erkennt). */
(() => {
  /* ---------- Sprüche für alle (die persönlichen stehen bei den Leuten) ---------- */
  const SPR = {
    rein: ['Der ging daneben. Karl holt ihn rein.', 'Weit vorbei, dann kam Karl. Eigentor.', 'Nicht hinhechten, wenn er danebengeht!', 'Karl wollte zu viel. Der Ball leider auch.'],
    vorbei: ['Daneben. Karl tut so, als wäre es Absicht.', 'Vorbei! Karl winkt dem Ball nach.', 'Weit weg. Karl hat ihn mit Blicken verscheucht.'],
  };
  const KOPF = { parade: 'Gehalten!', tor: 'Tor!', frueh: 'Zu früh!', spaet: 'Zu spät!', rein: 'Abgefälscht!', drueber: 'Drüber!', neben: 'Daneben!', halt: 'Zu schwach!' };

  /* ---------- Spielfeld und Tormann ---------- */
  const RD = .2, HD = .9;    // Hechtsprung: so lange bis zur Ecke, so lange bleibt er oben, danach liegt er
  const RM = .08, HM = .8;   // Mitte antippen: Sprung nach oben
  const XZ = { L: 38, M: 90, R: 142 };
  const GL = () => H - 34, GT = () => H - 112, SY = () => Math.round(H * .4);
  const SPX = 97, SPY = () => SY() - 4;
  const KARL = { hemd: '#ff8f00', aermel: '#212121', haar: '#6d4c41' };
  let Z;

  const seiteVon = z => z === 'L' ? -1 : z === 'R' ? 1 : 0;
  const zufallZ = (mitte = true) => wahl(mitte ? ['L', 'M', 'R'] : ['L', 'R']);
  const gegen = z => z === 'L' ? 'R' : 'L';
  const halb = () => Math.random() < .5;
  function lauf(tt, a0, a1, x0, y0, x1 = SPX, y1 = SPY()){
    const p = clamp((tt - a0) / (a1 - a0), 0, 1);
    return { x: lerp(x0, x1, p), y: lerp(y0, y1, p), bein: p > 0 && p < 1 ? 1 + Math.floor(tt * 10) % 2 : 0 };
  }
  function blase(x, y, s){
    const w = tw(s) + 8, l = clamp(Math.round(x - w / 2), 2, W - 2 - w);
    px(l, y, w, 13, SCHWARZ); px(l + 1, y + 1, w - 2, 11, WEISS);
    px(clamp(Math.round(x) - 2, l + 2, l + w - 6), y + 13, 4, 3, SCHWARZ);
    text(s, l + 4, y + 3, 1, SCHWARZ);
  }
  const kopfY = o => (o.kopf || 0) - (o.hupf || 0);
  function hut(o, krempe, kappe, band){ const y = kopfY(o); px(-6, -26 + y, 12, 1, krempe); px(-4, -30 + y, 8, 4, kappe); px(-4, -27 + y, 8, 1, band); }

  /* ---------- Die Schützen ----------
     plan(f, q, n): f = Tempo (wird größer), q = Dauer der Anzeichen (wird kleiner), n = Elfer-Nummer.
     Ergebnis: kick (Zeitpunkt des Schusses), fl (Flugzeit), z (L/M/R), hoch, art ('tor', 'neben', 'drueber', 'halt'). */
  const LEUTE = [
    { ruf: 'Tobi', spitz: 'Die Lebensversicherung', look: { haar: '#2b2b2b' },
      /* Hart und genau ins Eck, nie in die Mitte. Einziges Anzeichen: ganz kurz vor dem Schuss schauen die Augen ins Eck. */
      plan: (f, q) => { const kick = 1.0 + rnd(0, .25); return { kick, z: zufallZ(false), hoch: halb(), art: 'tor', fl: Math.max(.38, .55 / f), blick: Math.max(.1, .18 * q) }; },
      bild: (tt, P) => { const l = lauf(tt, .15, P.kick, 126, SY() - 30); return { x: l.x, y: l.y, o: { bein: l.bein }, augen: tt > P.kick - P.blick && tt < P.kick + .4 ? seiteVon(P.z) : 0 }; },
      zier: (o, f) => { if (f.augen && o.blick === 'vorn'){ const y = -22 + kopfY(o); px(-2, y, 1, 1, HAUT); px(1, y, 1, 1, HAUT); px(-2 + f.augen, y, 1, 1, SCHWARZ); px(1 + f.augen, y, 1, 1, SCHWARZ); } },
      tor: ['Tobi trifft. Wie immer. Wie langweilig.', 'Unhaltbar. Sagt zumindest Tobi.', 'Die Lebensversicherung zahlt aus. An sich selbst.', 'Ohne Tobi geht nix. Gegen Tobi auch nix.'],
      parade: ['Karl hält gegen Tobi! Bitte ein Foto davon!', 'Tobi schaut ungläubig. Erstes Mal seit 2011.', 'Die Versicherung zahlt heute nicht.', 'Tobi verlangt eine Wiederholung. Abgelehnt.'] },

    { ruf: 'Wegi', spitz: 'Der Ferscherlkönig', look: { krone: true },
      /* Dreht sich um und schießt mit der Ferse, der Ball kullert langsam in die Mitte. Stehen bleiben hält ihn.
         Ab der zweiten Runde kullert er manchmal langsam ins Eck: dann zuschauen und spät hechten. */
      plan: (f, q, n) => { const ecke = n >= 13 && Math.random() < .25; return { kick: 1.5 + rnd(0, .35), z: ecke ? zufallZ(false) : 'M', hoch: false, art: 'tor', roll: true, fl: Math.max(ecke ? 1.1 : .9, 1.5 / f) }; },
      bild: (tt, P) => { const l = lauf(tt, .1, .9, 56, SY() - 26); return { x: l.x, y: l.y, o: { bein: l.bein, blick: tt > 1.0 ? 'hinten' : 'vorn', ferse: tt > P.kick - .2 && tt < P.kick + .3 } }; },
      extra: (tt, P, f) => { if (tt > 1.0 && tt < P.kick) blase(f.x, f.y - 72, 'Mit der Ferse!'); },
      tor: ['Karl hechtet. Der Ball kullert gemütlich rein.', 'Mit der Ferse! Wegi tanzt, Karl liegt.', 'So langsam, dass es wehtut.', 'Der König trifft einmal im Jahr. Heute.'],
      parade: ['Karl bleibt stehen und hebt ihn auf. Danke.', 'Ferse, Mitte, Karl. Wie jedes Jahr.', 'Wegi trifft nie. Heute auch nicht.', 'Der Ball kommt an wie bestellt.'] },

    { ruf: 'Schüdi', spitz: 'Der Coach Miniskus', look: { haar: HAUT, hemd: '#d32f2f', aermel: '#d32f2f' },
      /* Tänzelt mit erhobenen Armen hin und her. Der letzte Schritt (Arme breit, bleibt stehen) zeigt die Ecke.
         Zwickt das Knie („Au!"), verhungert der Ball und rollt langsam in dieselbe Ecke. */
      plan: (f, q) => {
        const z = Math.random() < .2 ? 'M' : zufallZ(false), knie = Math.random() < .25, ds = Math.max(.2, .3 * q), n = 3 + (halb() ? 1 : 0), s0 = .85;
        const schritte = []; let s = halb() ? -1 : 1;
        for (let i = 0; i < n; i++){ schritte.push(s); s = -s; }
        const fin = s0 + n * ds, ev = schritte.map((v, i) => ({ t: s0 + i * ds, f: () => pieps(v < 0 ? 660 : 880, 0, .05, .03) }));
        return { z, knie, ds, s0, schritte, fin, kick: fin + Math.max(.28, .42 * q), hoch: !knie && halb(), art: 'tor', roll: knie, fl: knie ? Math.max(1.0, 1.4 / f) : Math.max(.4, .64 / f), ev };
      },
      bild: (tt, P) => {
        if (tt < .8){ const l = lauf(tt, .1, .75, 132, SY() - 28); return { x: l.x, y: l.y, o: { bein: l.bein } }; }
        if (tt < P.fin){ const k = (tt - P.s0) / P.ds, s = k < 0 ? 0 : P.schritte[Math.floor(k)]; return { x: SPX + s * 6, y: SPY(), o: { arme: 'hoch', mund: 'froh', bein: s < 0 ? 1 : 2, hupf: k % 1 < .4 ? 2 : 0 } }; }
        const s = seiteVon(P.z), au = P.knie && tt > P.fin + .08;
        return { x: SPX + s * 10, y: SPY(), o: { arme: 'breit', mund: au ? 'traurig' : 'froh', bein: s < 0 ? 1 : s > 0 ? 2 : 0, kopf: au ? 2 : 0 } };
      },
      extra: (tt, P, f) => { if (P.knie && tt > P.fin + .08) blase(f.x, f.y - 72, 'Au, das Knie!'); },
      tor: ['Der letzte Tanzschritt hat es verraten. Zu spät.', 'Schüdi tanzt, Karl schaut zu. Tor.', 'Schritt nach links, Ball nach links. Lehrbuch.', 'Das Knie hält. Der Karl nicht.'],
      parade: ['Karl tanzt mit. Und führt!', 'Der Coach muss wieder zum Knie-Doc.', 'Schüdi bucht einen Tanzkurs für Karl.', 'Gehalten! Die Zwergenkicker klatschen.'] },

    { ruf: 'Bicka', spitz: 'Der Dauerbrenner', look: { hemd: '#8d4a1f', aermel: '#8d4a1f', haar: '#3b2a1a' },
      /* Erzählt einen Witz und schießt genau beim „HAHA!" (das Bild wackelt). Richtung zufällig, also auf den Ball schauen. */
      plan: (f, q) => {
        const kick = 1.9 + rnd(.3, 1.6);
        return { kick, witz: wahl(['Kommt a Hafner...', 'Sagt der Ofen...', 'Treffen sich zwei...']), z: zufallZ(), hoch: halb(), art: 'tor', fl: Math.max(.5, .88 / f),
          ev: [{ t: kick, f: () => { S.beben = .45; [523, 659, 523, 659].forEach((fr, i) => pieps(fr, i * .09, .07, .05)); } }] };
      },
      bild: (tt, P) => { const l = lauf(tt, .1, .8, 58, SY() - 24), lacht = tt >= P.kick; return { x: l.x, y: l.y, o: { bein: l.bein, arme: lacht ? 'hoch' : tt > .9 ? 'breit' : '', mund: tt > .9 ? 'froh' : '', hupf: lacht ? Math.floor(S.t * 14) % 2 : 0 } }; },
      zier: o => { if (o.blick === 'vorn') px(-4, -16 - (o.hupf || 0), 8, 6, '#5d3a1a'); },
      extra: (tt, P, f) => {
        if (tt > .9 && tt < 1.7) blase(f.x, f.y - 72, 'Kennst den?');
        else if (tt >= 1.7 && tt < P.kick) blase(f.x, f.y - 72, P.witz);
        if (tt >= P.kick && tt < P.kick + .9){ text('HAHA!', W / 2 + 2, 30, 3, SCHWARZ, 'c'); text('HAHA!', W / 2, 28, 3, GELB, 'c'); }
      },
      tor: ['Bicka lacht. Karl lacht mit. Ball drin.', 'Der Witz war schlecht, der Schuss nicht.', 'HAHA! Karl hat die Pointe verpasst.', 'Bicka schießt rund um die Uhr. Auch jetzt.'],
      parade: ['Karl lacht zuletzt. Und am besten.', 'Der Witz zündet nicht. Der Schuss auch nicht.', 'Bicka lacht trotzdem. Er lacht immer.', 'Kalt erwischt, Hafnermeister!'] },

    { ruf: 'Gery', spitz: 'Der Bobo-Baumeister', look: { haar: '#5a3a1e', hemd: '#6d8b74', aermel: '#4e6b56' },
      /* Fotografiert den Ball (Blitz), dann lupft er lässig in die Mitte. Stehen bleiben reicht nicht, der Ball geht über Karl drüber:
         Mitte antippen, wenn der Ball fast da ist. Ab der zweiten Runde lupft er manchmal ins Eck. */
      plan: (f, q, n) => {
        const ecke = n >= 13 && Math.random() < .3;
        return { kick: 1.85 + rnd(0, .35), z: ecke ? zufallZ(false) : 'M', hoch: true, art: 'tor', bogen: 44, fl: Math.max(.85, 1.35 / f),
          ev: [{ t: 1.3, f: () => { S.blitz = .05; pieps(2400, 0, .03, .04); pieps(1800, .04, .05, .03); } }] };
      },
      bild: (tt, P) => { const l = lauf(tt, .1, .8, 128, SY() - 26), handy = tt > .9 && tt < 1.6; return { x: l.x, y: l.y, o: { bein: l.bein, arme: handy ? 'hoch' : '', mund: tt > P.kick ? 'froh' : '' }, handy }; },
      zier: (o, f) => {
        const y = kopfY(o);
        if (o.blick === 'vorn'){ px(-4, -20 + y, 8, 3, '#5a3a1e'); px(-1, -20 + y, 2, 1, '#a0522d'); }
        px(-4, -28 + y, 8, 4, '#c62828'); px(-4, -25 + y, 8, 1, '#8e0000');
        if (f.handy){ px(-5, -29 + y, 10, 6, '#212121'); px(-1, -27 + y, 2, 2, '#90caf9'); }
      },
      extra: (tt, P, f) => { if (tt > 1.3 && tt < 1.7) blase(f.x, f.y - 74, 'Klick!'); },
      tor: ['Lässig gelupft. Gery postet es sofort.', 'Über Karl drüber. Architektonisch wertvoll.', 'Der Lupfer hat mehr Likes als Karl.', 'Karl schaut nach oben. Der Ball ist schon drin.'],
      parade: ['Karl pflückt ihn aus der Luft. Kein Filter nötig.', 'Gery löscht das Foto wieder.', 'Zu lässig. Karl war schneller.', 'Gehalten! Gery fährt beleidigt in den Siebten.'] },

    { ruf: 'Klaus', spitz: 'Der Polizzen-Imker', look: { hemd: WEISS, aermel: '#37474f', haar: '#4e342e' },
      /* Mit Brille sagt er die Ecke an („Laut Polizze: links") und schießt genau dorthin.
         Ohne Brille trifft er nur jedes zweite Mal aufs Tor, sonst weit daneben oder drüber. Nicht hinterherhechten! */
      plan: (f, q) => {
        const brille = Math.random() < .6, b0 = .8, b1 = b0 + Math.max(.5, .8 * q), a2 = b1 + .1, kick = a2 + .35;
        let z = zufallZ(), art = 'tor', fl = Math.max(.4, .62 / f);
        if (!brille){ fl = Math.max(.42, .66 / f); if (halb()){ art = Math.random() < .65 ? 'neben' : 'drueber'; if (art === 'neben') z = zufallZ(false); } }
        return { brille, b0, b1, a2, kick, z, art, hoch: halb(), fl, bogen: art === 'drueber' ? 14 : 0 };
      },
      bild: (tt, P) => { const l = tt > P.a2 ? lauf(tt, P.a2, P.kick, SPX + 5, SPY() - 10) : lauf(tt, .1, .6, 58, SY() - 26, SPX + 5, SPY() - 10); return { x: l.x, y: l.y, o: { bein: l.bein }, brille: P.brille }; },
      zier: (o, f) => { if (f.brille && o.blick === 'vorn'){ const y = -23 + kopfY(o); px(-4, y, 3, 3, SCHWARZ); px(1, y, 3, 3, SCHWARZ); px(-1, y + 1, 2, 1, SCHWARZ); px(-3, y + 1, 1, 1, '#bbdefb'); px(2, y + 1, 1, 1, '#bbdefb'); } },
      extra: (tt, P, f) => { if (tt > P.b0 && tt < P.b1) blase(f.x, f.y - 72, P.brille ? 'Laut Polizze: ' + { L: 'links', M: 'Mitte', R: 'rechts' }[P.z] : 'Wo is des Tor?'); },
      tor: ['Karl hat das Kleingedruckte nicht gelesen.', 'Mit Brille trifft Klaus. Geschäft ist Geschäft.', 'Schaden gemeldet, Schaden bezahlt.', 'Klaus schießt, wie er versichert: genau.'],
      parade: ['Karl hat eine Vollkasko. Gehalten!', 'Schaden abgelehnt!', 'Klaus prüft die Polizze. Kein Tor drin.', 'Die Biene tröstet ihn schon.'],
      vorbei: ['Ohne Brille ins Nachbardorf.', 'Klaus sieht das Tor nicht. Das Tor ihn auch nicht.', 'Ball weg. Klaus verkauft ihm eine Polizze.'] },

    { ruf: 'Bensch', spitz: 'Der Legionär', ort: ' (aus Graz)', look: { hemd: '#263f8a', aermel: '#f57c00', haar: '#3b2a1a' },
      /* Kurzfristig nach Graz einberufen: Am Punkt steht nur ein Schild. Der Ball kommt von weit oben aus einer Ecke
         hereingeflogen (Ruf: Aus Graz!) und fliegt quer durchs Bild ins andere Eck. Er ist lang unterwegs, also nicht zu früh hechten. */
      plan: (f, q) => {
        const von = zufallZ(false), b0 = .7, kick = b0 + Math.max(.45, .8 * q);
        return { von, z: gegen(von), b0, kick, hoch: halb(), art: 'tor', ax: von === 'L' ? -6 : W + 6, ay: 12, fl: Math.max(.6, .95 / f),
          ev: [{ t: b0, f: () => pieps(1500, 0, .5, .03, 500, 'sine') }] };
      },
      bild: () => ({ x: -90, y: SPY(), o: {} }),
      schild: () => {
        const x = SPX + 14, y = SPY();
        px(x, y - 22, 2, 22, '#6d4c41'); px(x - 23, y - 35, 48, 13, SCHWARZ); px(x - 22, y - 34, 46, 11, WEISS);
        text('in Graz', x + 1, y - 32, 1, SCHWARZ, 'c');
      },
      extra: (tt, P) => { if (tt > P.b0 && tt < P.kick + .3) blase(P.von === 'L' ? 32 : W - 32, 24, 'Aus Graz!'); },
      tor: ['Schuss aus Graz. Der Ball war pünktlicher als er.', 'Aus 200 Kilometern ins Eck. Profi halt.', 'Bensch trifft aus Graz. Anwesend war nur der Ball.', 'Einberufen und trotzdem getroffen.'],
      parade: ['Gehalten! Der Ball war länger unterwegs als er zur Feier.', 'Karl hält. Schöne Grüße nach Graz.', 'Zurück an den Absender. Der sitzt in Graz.', 'Gehalten! Karl wünscht einen leiwanden Abend.'] },

    { ruf: 'Kay', spitz: 'Der Hauptmieter', look: { hemd: WEISS, aermel: WEISS, haar: '#2b2b2b' },
      /* Kommt mit Tablett. Der Ball hat Effet: erst Richtung Mitte, spät biegt er ab, und zwar immer zur Tablett-Seite. */
      plan: (f, q) => ({ z: zufallZ(false), kick: 1.15 + rnd(0, .3), hoch: halb(), art: 'tor', kurve: true, fl: Math.max(.55, .95 / f) }),
      bild: (tt, P) => { const l = lauf(tt, .1, 1.0, P.z === 'L' ? 132 : 50, SY() - 26); return { x: l.x, y: l.y, sp: P.z === 'L', o: { bein: l.bein, mund: 'froh' } }; },
      zier: o => {
        const h = o.hupf || 0, oben = o.arme === 'hoch', x = oben ? -6 : 5, y = oben ? -29 - h : -20 - h;
        px(x, y, 13, 2, '#cfcfcf'); px(x + 2, y - 5, 3, 5, '#ffc107'); px(x + 7, y - 5, 3, 5, '#ffc107'); px(x + 2, y - 6, 3, 1, WEISS); px(x + 7, y - 6, 3, 1, WEISS);
      },
      tor: ['Mit Effet serviert. Bitte sehr, der Herr.', 'Kay balanciert das Tablett und trifft.', 'Seit Ewigkeiten Hauptmieter im Kreuzeck.', 'Kein Tropfen verschüttet. Tor.'],
      parade: ['Karl nimmt die Bestellung an. Gehalten.', 'Retour an die Küche!', 'Kay serviert, Karl kassiert. Den Ball.', 'Das Trinkgeld fällt heute aus.'] },

    { ruf: 'Dronca', spitz: 'Der Slow-Capone', look: { hemd: '#2f2f3a', aermel: '#2f2f3a', haar: '#1a1a1a' },
      /* Ewiger Anlauf mit Pausen, einmal holt er nur zum Schein aus. Er schießt erst, wenn er beim Ball ankommt.
         Wer vorher hechtet, liegt schon am Boden. */
      plan: (f, q) => {
        const n = 3 + (halb() ? 1 : 0), seg = [], ev = []; let t = .1;
        for (let i = 0; i < n; i++){
          seg.push({ t0: t, t1: t + .4, p0: i / n, p1: (i + 1) / n }); t += .4;
          if (i < n - 1){ const d = rnd(.45, 1.0), troet = halb(); seg.push({ t0: t, t1: t + d, p: (i + 1) / n, troet }); if (troet) ev.push({ t, f: () => { pieps(233, 0, .22, .04, 0, 'sawtooth'); pieps(311, .24, .3, .04, 0, 'sawtooth'); } }); t += d; }
        }
        const pausen = seg.filter(s => s.p !== undefined); wahl(pausen).schein = true;
        return { seg, kick: t + .05, z: zufallZ(), hoch: halb(), art: 'tor', fl: Math.max(.5, .88 / f), ev };
      },
      bild: (tt, P) => {
        const s = P.seg.find(q => tt >= q.t0 && tt < q.t1);
        let p = tt < P.seg[0].t0 ? 0 : 1, bein = 0, schein = false, troet = false;
        if (s && s.p !== undefined){ p = s.p; schein = s.schein && tt - s.t0 < .5; troet = s.troet && !schein; }
        else if (s){ p = lerp(s.p0, s.p1, (tt - s.t0) / (s.t1 - s.t0)); bein = 1 + Math.floor(tt * 6) % 2; }
        return { x: lerp(138, SPX, p), y: lerp(SY() - 44, SPY(), p), o: { bein: schein ? 2 : bein, arme: schein ? 'breit' : '' }, schein, troet, pause: !!(s && s.p !== undefined) };
      },
      zier: (o, f) => { hut(o, '#1a1a1a', '#1a1a1a', '#b71c1c'); if (f.troet && o.blick === 'vorn'){ const y = kopfY(o); px(1, -20 + y, 7, 2, GELB); px(7, -22 + y, 3, 6, GELB); } },
      extra: (tt, P, f) => { if (f.schein) blase(f.x, f.y - 74, 'Und...'); else if (f.troet) blase(f.x, f.y - 74, 'Tröt!'); else if (f.pause) blase(f.x, f.y - 74, 'Moment.'); },
      tor: ['Karl lag schon. Dronca hatte Zeit.', 'Langsam, aber sicher. Vor allem langsam.', 'Dronca schießt. Irgendwann. Jetzt.', 'Karl ist eingeschlafen. Dronca nicht ganz.'],
      parade: ['Karl hat Geduld. Mehr als Dronca.', 'Dronca braucht noch einen Anlauf. Morgen.', 'Gehalten! Dronca bläst den Trauermarsch.', 'Warten zahlt sich aus.'] },

    { ruf: 'Lux', spitz: 'Der stille Admin', look: { hemd: '#212121', aermel: '#212121', haar: '#2b2b2b' },
      /* Keine Regung, keine Richtung. Über dem Kopf lädt ein Balken, bei 100 % schießt er. Der Ball ruckelt (Lag), die Richtung sieht man trotzdem früh. */
      plan: (f, q) => { const l0 = 1.0, ld = rnd(1.0, 1.8) * Math.max(.6, q); return { l0, ld, kick: l0 + ld, z: zufallZ(), hoch: halb(), art: 'tor', lag: true, fl: Math.max(.55, .95 / f) }; },
      bild: (tt, P) => { const l = lauf(tt, .1, .9, 56, SY() - 24); return { x: l.x, y: l.y, o: { bein: l.bein } }; },
      extra: (tt, P, f) => {
        if (tt < P.l0 || tt > P.kick + .3) return;
        const p = clamp((tt - P.l0) / P.ld, 0, 1), v = p >= 1 ? 1 : Math.min(.9, Math.floor(p * 10) / 10), x = Math.round(f.x) - 21, y = Math.round(f.y) - 70;
        px(x, y, 42, 9, SCHWARZ); px(x + 2, y + 2, Math.round(38 * v), 5, v >= 1 ? '#ff5252' : GELB);
        text(Math.round(v * 100) + '%', x + 21, y - 9, 1, WEISS, 'c');
      },
      tor: ['Kein Wort, kein Zucken, Tor.', 'Lux sagt nichts. Der Ball schon.', 'Update installiert. Karl ist veraltet.', 'Der Ball ruckelt rein. Lag auf Karls Seite.'],
      parade: ['Verbindung getrennt. Gehalten!', 'Lux startet sich neu.', 'Karl hat den Patch schon.', 'Lux sagt nichts. Wie immer. Nur trauriger.'] },

    { ruf: 'Dangl', spitz: 'Der Rutenhalter', look: { hemd: '#6b8e23', aermel: '#556b2f', haar: '#8d5524' },
      /* Schlechtester Kicker: meist weit drüber oder daneben, das zählt als gehalten, solange Karl nicht hineinhechtet.
         Geht die Sonne auf („Heut is Sonntag!"), kommt ein Sonntagsschuss hart ins Eck. */
      plan: (f, q) => {
        const sonntag = Math.random() < .3, kick = 1.25 + rnd(0, .35), s0 = kick - Math.max(.55, .9 * q);
        let art = 'tor', z = zufallZ(false), fl = Math.max(.4, .6 / f);
        if (!sonntag){ art = halb() ? 'drueber' : 'neben'; z = art === 'neben' ? zufallZ(false) : zufallZ(); fl = Math.max(.45, .7 / f); }
        return { sonntag, s0, kick, z, art, hoch: halb(), fl, bogen: art === 'drueber' ? 26 : 0,
          ev: sonntag ? [{ t: s0, f: () => [784, 988, 1175].forEach((fr, i) => pieps(fr, i * .07, .08, .04, 0, 'triangle')) }] : [] };
      },
      bild: (tt, P) => { const l = lauf(tt, .1, P.kick, 128, SY() - 26); return { x: l.x, y: l.y, o: { bein: l.bein, mund: 'froh' } }; },
      zier: o => { const h = o.hupf || 0; if (o.arme === 'hoch') return; for (let i = 0; i < 15; i++) px(Math.round(7 + i * .4 + i * i / 30), -15 - h - i * 2, 1, 2, '#8d6e63'); },
      extra: (tt, P, f) => { if (P.sonntag && tt > P.s0) blase(f.x, f.y - 72, 'Heut is Sonntag!'); },
      tor: ['Ein Sonntagsschuss! Dangl ist selbst überrascht.', 'Dangl trifft. Bitte nicht weitersagen.', 'Krumm geschossen, trotzdem drin.', 'Einmal im Jahr beißt einer an.'],
      parade: ['Karl fängt den Sonntagsschuss. Am Samstag.', 'Gehalten! Dangl hat schon einen Spitznamen für Karl.', 'Der Fang des Tages: Karl.', 'Dangl wirft die Rute nach.'],
      vorbei: ['Krumme Schüsse im Minutentakt.', 'Weit drüber. Die Fische erschrecken.', 'Dangl trifft das Nachbarfeld. Respekt.'] },

    { ruf: 'Schmölli', spitz: 'Das Inventar', frueh: true, look: { hemd: '#2e7d32', aermel: '#2e7d32', haar: '#8d5524' },
      /* Steht schon am Punkt, bevor er aufgerufen wird. Der Ball kommt kaum vom Fleck: Er bleibt liegen oder kriecht
         ganz langsam ins Tor. Wer zu früh hechtet, liegt, wenn er ankommt. */
      plan: (f, q) => { const halt = halb(); return { kick: .9 + rnd(0, .5), z: zufallZ(), art: halt ? 'halt' : 'tor', hoch: false, roll: true, fl: halt ? 1.5 : Math.max(1.45, 2.3 / f) }; },
      bild: (tt, P) => ({ x: SPX, y: SPY(), o: { mund: 'froh', bein: tt > P.kick - .12 && tt < P.kick + .15 ? 1 : 0 } }),
      zier: o => { const h = o.hupf || 0; if (o.arme === 'hoch') return; px(5, -19 - h, 3, 5, '#ffc107'); px(5, -20 - h, 3, 1, WEISS); },
      tor: ['Kaum vom Fleck, trotzdem drin. Typisch Schmölli.', 'Karl hechtet zu früh. Schmölli hat Zeit.', 'Schmölli war schon da. Der Ball jetzt auch.', 'Reingeschlichen. Wie Schmölli selbst.'],
      parade: ['Der Ball bleibt liegen. Schmölli auch.', 'Gehalten! Schmölli bestellt noch eins.', 'Keiner weiß, wieso er da ist. Der Ball auch nicht.', 'Karl hebt ihn auf und bringt ihn zurück.'] },

    { ruf: 'Koch', spitz: 'Der Scheiben-Sheriff', look: { hemd: '#6d4c41', aermel: '#6d4c41', haar: '#3e2723' },
      /* Vollgas-Anlauf von weit hinten. Kopf unten und rote Streifen: Rakete in die Mitte oben, nur ein Sprung nach oben
         (Mitte antippen) kurz vor dem Schuss hält sie. Arme oben und „Yeehaw!": weit drüber, nichts tun. */
      plan: (f, q) => {
        const rakete = Math.random() < .55, a0 = .35 + rnd(0, .6), kick = a0 + .62;
        return { rakete, a0, kick, z: rakete ? 'M' : zufallZ(), hoch: true, art: rakete ? 'tor' : 'drueber', fl: rakete ? Math.max(.17, .25 / f) : .42, bogen: rakete ? 0 : 12,
          ev: [{ t: a0, f: () => pieps(150, 0, .55, .04, 320, 'sawtooth') }] };
      },
      bild: (tt, P) => {
        const l = lauf(tt, P.a0, P.kick, 164, SY() - 46), rennt = tt > P.a0 && tt < P.kick, yee = !P.rakete && tt > P.a0 && tt < P.kick + .3;
        return { x: l.x, y: l.y, rennt, o: { bein: rennt ? 1 + Math.floor(tt * 16) % 2 : 0, arme: yee ? 'hoch' : '', kopf: P.rakete && rennt ? 2 : 0, mund: yee ? 'froh' : '' } };
      },
      zier: o => { hut(o, '#5d4037', '#795548', '#3e2723'); if (o.blick === 'vorn') px(-2, -15 - (o.hupf || 0), 3, 2, GELB); },
      extra: (tt, P, f) => {
        if (P.rakete && f.rennt) for (let i = 0; i < 4; i++) px(Math.round(f.x) + 16 + i * 5, Math.round(f.y) - 40 + i * 9, 8, 2, i % 2 ? '#ff7043' : '#d32f2f');
        if (!P.rakete && tt > P.a0 && tt < P.kick + .3) blase(f.x, f.y - 76, 'Yeehaw!');
      },
      tor: ['Vollgas in die Mitte. Karl spürt nur den Wind.', 'Der Ball war schneller als das Auge.', 'Koch gibt 180 Prozent. Netz kaputt.', 'Wie ein Discgolf-Wurf. Nur fester.'],
      parade: ['Karl springt hoch und hält die Rakete!', 'Koch gibt Vollgas. Karl gibt mehr.', 'Gehalten! Koch will sofort noch einmal.', 'Karl fängt ihn. Die Handschuhe rauchen.'],
      vorbei: ['Vollgas übers Tor. Der Ball landet in Amerika.', 'Yeehaw! Ball weg.', 'Koch trifft die Wolke. Mitte oben.'] },
  ];

  /* ---------- Zeichnen ---------- */
  function platz(){
    const gl = GL(), sy = SY();
    px(0, 0, W, 28, '#81d4fa');
    px(0, 28, W, 17, '#455a64');
    const farben = [GELB, '#e53935', '#fafafa', '#90caf9', '#ffb74d'];
    for (let y = 30, r = 0; y < 44; y += 5, r++) for (let x = 2 + (r % 2) * 3; x < W; x += 6) px(x, y, 3, 3, farben[(x * 7 + y * 3) % 5]);
    px(0, 45, W, 11, '#1b1b1b');
    [['RB ERBEN', GELB], ['BIER', WEISS], ['KNIE-DOC', GELB]].forEach((b, i) => { px(i * 60 + 1, 46, 58, 9, b[1]); text(b[0], i * 60 + 30, 47, 1, SCHWARZ, 'c'); });
    for (let y = 56, i = 0; y < H; y += 18, i++) px(0, y, W, Math.min(18, H - y), i % 2 ? '#388e3c' : '#2e7d32');
    const lw = 'rgba(255,255,255,.75)', l16 = sy - 26, y5 = Math.round(lerp(sy, gl, .5));
    px(10, l16, W - 20, 1, lw);
    for (let y = l16; y < gl; y += 2){ const p = (y - l16) / (gl - l16); px(Math.round(lerp(10, -14, p)), y, 1, 2, lw); px(Math.round(lerp(W - 11, W + 13, p)), y, 1, 2, lw); }
    px(46, y5, W - 92, 1, lw);
    for (let y = y5; y < gl; y += 2){ const p = (y - y5) / (gl - y5); px(Math.round(lerp(46, 38, p)), y, 1, 2, lw); px(Math.round(lerp(W - 47, W - 39, p)), y, 1, 2, lw); }
    px(89, sy + 3, 3, 2, WEISS);
    px(0, gl + 1, W, 2, 'rgba(255,255,255,.85)');
  }
  function netz(wack){
    const gl = GL(), gt = GT();
    g.fillStyle = 'rgba(255,255,255,.22)';
    for (let y = gt + 4; y < gl; y += 4) for (let x = 17 + ((y >> 2) & 1) * 2; x < 164; x += 4) g.fillRect(x + wack, y, 1, 1);
    px(11, gt - 2, 158, 4, WEISS); px(11, gt + 2, 158, 1, '#bdbdbd');
    px(11, gt, 4, gl - gt + 2, WEISS); px(165, gt, 4, gl - gt + 2, WEISS); px(14, gt + 2, 1, gl - gt, '#bdbdbd'); px(165, gt + 2, 1, gl - gt, '#bdbdbd');
  }
  function handschuhe(arme, h, hs = [true, true]){
    const p = arme === 'hoch' ? [[-8, -26], [4, -26]] : arme === 'breit' ? [[-13, -19], [9, -19]] : [[-8, -15], [4, -15]];
    p.forEach((q, i) => { if (hs[i]){ px(q[0], q[1] - h, 4, 3, WEISS); px(q[0], q[1] - h + 2, 4, 1, '#bdbdbd'); } });
  }
  function karlFigur(x, y, rot, o, hs, sp){
    g.save(); g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot); g.scale(sp ? -2 : 2, 2);
    const oo = Object.assign({ hemd: KARL.hemd, aermel: KARL.aermel, haar: KARL.haar }, o);
    figur(0, 0, oo);
    const h = oo.hupf || 0;
    if (oo.blick === 'hinten'){ px(-3, -15 - h, 6, 1, oo.hemd); px(0, -17 - h, 1, 6, SCHWARZ); px(-1, -16 - h, 1, 1, SCHWARZ); }
    if (oo.blick !== 'seite') handschuhe(oo.arme, h, hs);
    g.restore();
  }
  function karl(k, tt, hoch = false){
    const gl = GL();
    let x = 90, y = gl, rot = 0;
    const o = { blick: 'hinten', arme: 'breit' };
    if (k){
      const d = tt - k.t;
      if (k.z === 'M'){ if (d < RM + HM){ o.arme = 'hoch'; o.hupf = Math.round(Math.sin(clamp(d / (RM + HM), 0, 1) * Math.PI) * 9); } }
      else {
        const s = seiteVon(k.z), a = clamp(d / RD, 0, 1), lg = clamp((d - RD - HD) / .2, 0, 1);
        o.arme = 'hoch';
        if (a < .34) x = 90 + s * 3;
        else if (a < .7){ rot = s * Math.PI / 4; x = 90 + s * 6; y = gl - 8; }
        else { rot = s * Math.PI / 2; x = 90 + s * 12; y = lerp(gl - (hoch ? 48 : 22), gl - 10, lg); }
      }
    }
    karlFigur(x, y, rot, o);
  }
  function ballPos(P, p){
    const fern = P.ax != null, sx = fern ? P.ax : 90, sy = fern ? P.ay : SY(), gl = GL(), gt = GT();   // fern: Der Ball kommt von ausserhalb (Schuss aus Graz)
    let tx, ty;
    if (P.art === 'tor'){ tx = XZ[P.z]; ty = P.hoch ? gt + 14 : gl - 8; }
    else if (P.art === 'neben'){ tx = P.z === 'L' ? 2 : W - 2; ty = P.hoch ? gt + 18 : gl - 12; }
    else if (P.art === 'drueber'){ tx = XZ[P.z]; ty = gt - 30; }
    else { tx = lerp(90, XZ[P.z], .35); ty = lerp(sy, gl, .42); }
    let q = clamp(p, 0, 1), lag = false;
    if (P.roll || P.art === 'halt') q = 1 - (1 - q) * (1 - q);
    if (P.lag && p < 1){ if (q >= .3 && q < .45){ q = .3; lag = true; } else if (q >= .62 && q < .74){ q = .62; lag = true; } }
    const x = P.kurve ? 90 + (90 - tx) * .25 * Math.sin(Math.PI * Math.min(1, q / .6)) + (tx - 90) * Math.pow(Math.max(0, (q - .38) / .62), 2) : lerp(sx, tx, q);
    const y = lerp(sy, ty, q) - (P.bogen || 0) * Math.sin(Math.PI * q);
    return { x, y, s: P.art === 'halt' ? lerp(.8, 1.2, q) : lerp(.8, 2.2, q), lag };
  }
  function ballS(x, y, s){
    if (s < 1.15){ ball(x, y, s < .95); return; }
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(s, s); ball(0, 0, false); g.restore();
  }
  function mann(L, f){
    g.save(); g.translate(Math.round(f.x), Math.round(f.y)); g.scale(f.sp ? -2 : 2, 2);
    const o = Object.assign({ blick: 'vorn' }, L.look, f.o);
    figur(0, 0, o);
    if (L.zier) L.zier(o, f);
    g.restore();
  }
  function schuetze(){
    const L = Z.L, f = L.bild(Z.tt, Z.plan);
    if (Z.ph === 'ergebnis'){
      const jubel = !Z.res.ok;
      f.o = Object.assign({}, f.o, { blick: 'vorn', ferse: false, bein: 0, kopf: jubel ? 0 : 2, arme: jubel ? 'hoch' : '', mund: jubel ? 'froh' : 'traurig', hupf: jubel ? Math.floor(S.t * 8) % 2 * 2 : 0 });
      f.sp = false;
    }
    mann(L, f);
    return f;
  }
  function sonne(){
    const r = Math.floor(S.t * 6) % 2;
    px(0, 0, W, 28, '#ffe082');
    px(9, 20, 12, 14, '#fdd835'); px(7, 22, 16, 10, '#fdd835');
    px(2 - r, 26, 3, 2, '#fdd835'); px(25 + r, 26, 3, 2, '#fdd835'); px(14, 36 + r, 2, 3, '#fdd835');
  }
  function ansage(L, a){
    const y = SY() + 8, lang = L.spitz.split(' ').some(w => w.length > 14), zeilen = lang ? [L.spitz] : umbruch(L.spitz, 14), gr = lang ? 1 : 2;
    const h = 16 + zeilen.length * (gr * 8 + 2) + 12, x = 0;
    if (a < 1){ px(x + 4, y + h / 2 - h * a / 2, W - 8, h * a, SCHWARZ); return; }
    px(x + 4, y, W - 8, h, SCHWARZ); px(x + 4, y, W - 8, 2, GELB); px(x + 4, y + h - 2, W - 8, 2, GELB);
    text('Es tritt an:', x + W / 2, y + 5, 1, WEISS, 'c');
    zeilen.forEach((l, i) => text(l, x + W / 2, y + 15 + i * (gr * 8 + 2), gr, GELB, 'c'));
    text(L.ruf + (L.ort || ''), x + W / 2, y + h - 11, 1, '#bdbdbd', 'c');
  }
  function drittel(){
    const gt = GT(), gl = GL();
    for (let y = gt + 4; y < gl; y += 6){ px(59, y, 2, 3, 'rgba(255,255,255,.8)'); px(119, y, 2, 3, 'rgba(255,255,255,.8)'); }
    [['Links', 30], ['Mitte', 90], ['Rechts', 150]].forEach(l => { px(l[1] - 20, gt - 17, 40, 11, SCHWARZ); text(l[0], l[1], gt - 15, 1, GELB, 'c'); });
    px(22, H - 22, 116, 15, SCHWARZ); text('Tippen = hechten', 80, H - 18, 1, GELB, 'c');
  }

  /* ---------- Ablauf ---------- */
  const ANS = () => Z.n === 0 ? 1.7 : 1.15;
  function naechster(){
    if (!Z.reihe.length){
      Z.reihe = misch(LEUTE.slice()); Z.runde++;
      if (Z.n === 0){ const i = Z.reihe.findIndex(L => ['Tobi', 'Koch', 'Lux', 'Kay'].indexOf(L.ruf) < 0); Z.reihe.unshift(Z.reihe.splice(i, 1)[0]); }
    }
    Z.L = Z.reihe.shift();
    const f = 1 + Math.min(.9, Z.n * .03), q = 1 / (1 + Math.min(1.2, Z.n * .03));
    Z.plan = Z.L.plan(f, q, Z.n); Z.plan.ev = Z.plan.ev || [];
    Z.k = null; Z.res = null; Z.b = null; Z.ph = 'ansage'; Z.t = 0; Z.tt = 0;
    pieps(880, 0, .06, .03); pieps(660, .08, .1, .03);
  }
  function hecht(z){
    if (Z.k || (Z.ph !== 'anlauf' && Z.ph !== 'flug')) return;
    Z.k = { z, t: Z.tt };
    pieps(z === 'M' ? 420 : 300, 0, .07, .04, z === 'M' ? 620 : 160);
  }
  function weiter(){
    if (Z.ph === 'ansage') Z.t = Math.max(Z.t, ANS() - .15);
    else if (Z.ph === 'ergebnis' && Z.t > .5) Z.rt = Math.min(Z.rt, .05);
  }
  function aufloesen(){
    const P = Z.plan, k = Z.k, d = k ? P.kick + P.fl - k.t : 0;
    let typ;
    if (P.art === 'drueber') typ = 'drueber';
    else if (P.art === 'halt') typ = 'halt';
    else if (P.art === 'neben') typ = k && k.z === P.z && d >= RD * .5 && d <= RD + HD ? 'rein' : 'neben';
    else {
      let ok;
      if (!k) ok = P.z === 'M' && !P.hoch;
      else if (k.z === 'M') ok = P.z === 'M' && (!P.hoch || (d >= RM && d <= RM + HM));
      else ok = k.z === P.z && d >= RD && d <= RD + HD;
      const lo = k && k.z === 'M' ? RM : RD, hi = k && k.z === 'M' ? RM + HM : RD + HD;
      typ = ok ? 'parade' : k && k.z === P.z && d > hi ? 'frueh' : k && k.z === P.z && d < lo ? 'spaet' : 'tor';
    }
    const ok = ['parade', 'drueber', 'neben', 'halt'].indexOf(typ) >= 0, L = Z.L;
    Z.res = { ok, typ }; Z.n++;
    const b = ballPos(Object.assign({}, P, { lag: false }), 1), b0 = ballPos(Object.assign({}, P, { lag: false }), .96), v = 1 / (.04 * P.fl);
    Z.b = { x: b.x, y: b.y, s: b.s };
    if (typ === 'parade'){ Z.bv = k && k.z !== 'M' ? { vx: seiteVon(k.z) * 70, vy: -150, vs: 0, g: 380 } : { vx: 0, vy: 0, vs: 0, g: 0 }; }
    else if (typ === 'drueber' || typ === 'neben') Z.bv = { vx: (b.x - b0.x) * v, vy: (b.y - b0.y) * v, vs: 1.5, g: 0 };
    else Z.bv = { vx: 0, vy: 0, vs: 0, g: 0 };
    Z.rein = typ === 'rein';
    let spr;
    if (typ === 'parade' || typ === 'halt') spr = L.parade;
    else if (typ === 'drueber' || typ === 'neben') spr = L.vorbei || SPR.vorbei;
    else if (typ === 'rein') spr = SPR.rein;
    else spr = L.tor;
    S.msg = { kopf: KOPF[typ], zeilen: umbruch(wahl(spr), 26) };
    if (ok){ Z.gehalten++; konfetti(Z.b.x, Z.b.y, typ === 'parade' ? 26 : 10); if (typ === 'parade') snd.tor(); else snd.krone(); }
    else { Z.gegen++; Z.netzT = S.t; S.beben = .25; snd.fehler(); }
    Z.ph = 'ergebnis'; Z.t = 0; Z.rt = 1.75;
  }

  registriere({
    id: 'elfer', name: 'Elferschiessen', kachel: 'Elfer- schiessen', titel: ['Elfer-', 'schiessen'],
    hilfe: ['Du bist Karl, der Tormann.', 'Tippe links, Mitte, rechts.', 'Jeder schießt, wie er ist.', 'Drei Gegentore = Abpfiff.'],
    figur: { blick: 'vorn', arme: 'breit', hemd: KARL.hemd, aermel: KARL.aermel, haar: KARL.haar },
    deko: (x, y) => { px(x + 12, y + 2, 60, 2, WEISS); px(x + 12, y + 2, 2, 34, WEISS); px(x + 70, y + 2, 2, 34, WEISS); ball(x + 62, y + 44, true); },
    info: { key: 'rbarcade-elfer-best', titel: 'Abpfiff',
      raenge: [[20, 'Karl der Grosse', 'Die Gruppe stellt dir ein Denkmal auf. Ein kleines.'],
               [13, 'Elfer-Killer', 'Wer dich kennt, schießt lieber daneben.'],
               [8, 'Handschuh-Träger', 'Die Handschuhe haben sich ausgezahlt.'],
               [4, 'Ersatztormann', 'Nächstes Mal früher losfahren.'],
               [1, 'Umsonst angereist', 'Die Anfahrt war das Beste am Tag.'],
               [0, 'Fliegenfänger', 'Der Ball fliegt, Karl fängt Fliegen.']],
      wort: () => 'Elfer gehalten',
      teil: n => `Elferschiessen: Karl hat ${n} Elfer gehalten` },
    punkte: () => Z.gehalten, dbg: () => Z,
    hintergrund: () => { platz(); ball(90, SY(), true); karl(null, 0); netz(0); },
    introDauer: 2.4,
    intro(u){
      platz(); ball(90, SY(), true);
      const gl = GL();
      // Karl: läuft ab 0.9 abgehetzt herein, zieht die Handschuhe an, dreht sich um
      if (u >= .9){
        const lauf = clamp((u - .9) / .6, 0, 1), x = lerp(W + 24, 90, lauf);
        if (lauf < 1){
          karlFigur(x, gl, 0, { blick: 'seite', bein: 1 + Math.floor(u * 12) % 2 }, [false, false], true);
          px(Math.round(x) + 10, gl - 50 + Math.floor(u * 10) % 3 * 2, 2, 3, '#81d4fa'); px(Math.round(x) + 14, gl - 44 + Math.floor(u * 8) % 3 * 2, 2, 3, '#81d4fa');
        } else if (u < 2.15){
          const hs = [u >= 1.7, u >= 1.95];
          karlFigur(90, gl, 0, { blick: 'vorn', mund: 'traurig', hupf: Math.floor(u * 5) % 2 }, hs, false);
          if (u < 1.95) blase(90, gl - 76, 'Uff! Da bin i!');
          else blase(90, gl - 76, 'Passt!');
        } else karlFigur(90, gl, 0, { blick: 'hinten', arme: 'breit', hupf: u < 2.3 ? 2 : 0 }, [true, true], false);
      }
      netz(0);
      if (u >= 2.4) px(0, 22, W, 62, 'rgba(0,0,0,.5)');   // dunkler Streifen, damit der Titel lesbar ist
      if (u < 1.05){
        const m = Math.max(1, Math.round(45 * (1 - u / .95))), y = Math.round(H * .44);
        px(14, y, W - 28, 36, SCHWARZ); px(14, y, W - 28, 2, GELB); px(14, y + 34, W - 28, 2, GELB);
        text('Noch', W / 2, y + 5, 1, WEISS, 'c'); text(m + (m === 1 ? ' Minute' : ' Minuten'), W / 2, y + 16, 2, GELB, 'c');
        for (let i = 1; i <= 9; i++) if (introKreuzt(i * .1)) pieps(1200, 0, .02, .03);
      }
      for (let i = 0; i < 6; i++) if (introKreuzt(.92 + i * .1)) snd.schritt();
      if (introKreuzt(1.7) || introKreuzt(1.95)) pieps(140, 0, .06, .07);
      if (introKreuzt(2.15)) snd.halt();
    },
    neu(){
      Z = { gehalten: 0, gegen: 0, n: 0, runde: -1, reihe: [], L: null, plan: null, k: null, res: null, ph: 'ansage', t: 0, tt: 0, rt: 0, b: null, bv: null, netzT: -9, rein: false };
      naechster();
    },
    tipp(p){
      if (Z.ph === 'ansage' || Z.ph === 'ergebnis'){ weiter(); return; }
      if (p) hecht(p.x < 60 ? 'L' : p.x < 120 ? 'M' : 'R');
    },
    taste(k, unten){
      if (!unten) return;
      const z = k === 'ArrowLeft' ? 'L' : k === 'ArrowRight' ? 'R' : k === 'ArrowUp' || k === 'ArrowDown' || k === ' ' || k === 'Enter' ? 'M' : null;
      if (Z.ph === 'anlauf' || Z.ph === 'flug'){ if (z) hecht(z); }
      else if (z) weiter();
    },
    update(dt){
      Z.t += dt;
      if (Z.ph === 'ansage'){ if (Z.t >= ANS()){ Z.ph = 'anlauf'; Z.t = 0; Z.tt = 0; } return; }
      Z.tt += dt;
      const P = Z.plan;
      if (Z.ph === 'anlauf' || Z.ph === 'flug'){
        for (const e of P.ev) if (!e.ok && Z.tt >= e.t){ e.ok = true; e.f(); }
        if (Z.ph === 'anlauf' && Z.tt >= P.kick){ Z.ph = 'flug'; snd.kick(); }
        if (Z.ph === 'flug' && Z.tt >= P.kick + P.fl) aufloesen();
        return;
      }
      const b = Z.b, v = Z.bv;
      if (Z.rein){ const gl = GL(); b.x += (XZ[P.z] - b.x) * Math.min(1, dt * 8); b.y += (gl - 10 - b.y) * Math.min(1, dt * 8); }
      else { v.vy += v.g * dt; b.x += v.vx * dt; b.y += v.vy * dt; b.s += v.vs * dt; }
      Z.rt -= dt;
      if (Z.rt <= 0){
        S.msg = null;
        if (Z.gegen >= 3){ ende(); return; }
        naechster();
      }
    },
    zeichne(){
      const L = Z.L, P = Z.plan, tt = Z.tt, vor = Z.ph === 'ansage' || Z.ph === 'anlauf';
      platz();
      if (L.ruf === 'Dangl' && P.sonntag && tt > P.s0 && Z.ph !== 'ansage') sonne();
      const f = Z.ph !== 'ansage' || L.frueh ? schuetze() : null;
      if (L.schild) L.schild();
      if (vor || P.ax != null) ball(90, SY(), true);
      karl(Z.ph === 'ansage' ? null : Z.k, tt, P.hoch);   // Hechthöhe nur fürs Auge
      netz(S.t - Z.netzT < .4 ? Math.round(Math.sin(S.t * 60) * 2) : 0);
      if (!vor){
        const b = Z.ph === 'ergebnis' ? Z.b : ballPos(P, (tt - P.kick) / P.fl);
        if (b.y > -30 && b.x > -30 && b.x < W + 30) ballS(b.x, b.y, b.s);
        if (b.lag) text('LAG', clamp(b.x, 20, W - 20), b.y - 18, 1, '#ff5252', 'c');
      }
      if (f && L.extra && Z.ph !== 'ergebnis' && Z.ph !== 'ansage') L.extra(tt, P, f);
      if (f && Z.ph === 'ansage') blase(f.x, f.y - 72, 'Bin eh schon da.');
      if (Z.n === 0 && !Z.k && Z.ph !== 'ergebnis') drittel();
      if (Z.ph === 'ansage') ansage(L, Math.min(1, Z.t / .2));
      kopfzeile('Gehalten', pad3(Z.gehalten), Math.max(0, 3 - Z.gegen));
      if (S.msg && Z.ph === 'ergebnis' && Z.t > .3) kasten(S.msg.kopf, S.msg.zeilen, Z.res.ok ? (Math.floor(S.t * 10) % 2 ? WEISS : GELB) : WEISS);
    },
  });
})();
