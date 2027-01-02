// The new things of Chapter Seven. adventure.js owns the players and the room; this file owns the rules and pictures of:
//   cap     a mushroom cap: while Dad stands on it, a mushroom bridge grows for Son
//   shroom  glowing mushrooms the Son lights with the Glow Jar in the order painted on the wall
//   falls   falling water. It stops while Dad HOLDS the Shell Shield beside it, or for good once `off` is set
//   spark   a crystal the Son lights with the Glow Jar
//   song    echo crystals: the Son makes up a tune, Dad taps it back (three notes, then four, then five)
//   river   the ride on the Shell Shield boat: Dad steers, Son's light finds the hidden rocks
//   cart    a mine cart Dad pushes. It waits at the points until the Son has flipped each switch
//   guard   the sleeping lizard: sneak past, hide from its splash, then lift the gem together
//   flood   glowing water that follows you and only ever bumps
//   raft    the shield set down as a boat at the way out
// Nothing here can be spoiled for good: everything waits, goes back, or tries again.
const Cave = (() => {
  const T = 16, OY = 2;
  const cx = c => c * T + 8, cy = r => OY + r * T + 8;
  const GLASS = ['#eaffff', '#a8ecf4', '#4aa8c0', '#2b1d14'];
  const SHELL = ['#ffe4ee', '#f4a6c0', '#a8507a', '#2b1d14'];
  const ROCKS = ['#c8c8d8', '#8a8aa0', '#55556c', '#2b1d14'];
  const LIZ = ['#b8f0c8', '#4fb08a', '#2a6a58', '#2b1d14'];
  const GEM = ['#e8ffff', '#6ae8ff', '#1f8ab0', '#2b1d14'];
  const CART = ['#d8b080', '#9a6a40', '#5e3a1e', '#2b1d14'];
  const HUES = { pink: '255,130,200', blue: '110,180,255', green: '120,255,160', gold: '255,220,90' };
  const TINTS = { pink: ['#ffd0ea', '#ff7ac0', '#a83a78', '#2b1d14'], blue: ['#d0e8ff', '#5aa0f0', '#2a58a8', '#2b1d14'], green: ['#d0ffd8', '#4fd878', '#1f8a48', '#2b1d14'], gold: ['#fff2a0', '#f0c53c', '#a8801a', '#2b1d14'] };

  // The sleeping lizard's clock, in steps at 60 a second. The warning is always longer than two seconds.
  const SNORE = 360, TWITCH = 150, PEEK = 110;
  const SPLASH = { every: 420, warn: 170 };
  const LIFT = 180;

  const speedFor = () => ({ easy: 0.8, normal: 1, hard: 1.25 }[typeof Options !== 'undefined' ? Options.difficulty() : 'easy'] || 1);

  function make(E) {
    const room = () => E.room(), rt = () => E.rt(), s = () => E.s();
    const ents = t => room().ents.filter(e => e.t === t);
    const one = t => ents(t)[0];
    const flag = k => !!s().flags[k];
    const set = (k, v) => { s().flags[k] = v === undefined ? true : v; };
    const near = (p, col, row, dx, dy) => Math.abs(p.x - cx(col)) < (dx || 20) && Math.abs(p.y - 3 - cy(row)) < (dy || 18);
    const onTiles = (p, tiles) => { const c = Math.floor(p.x / T), r = Math.floor((p.y - 3 - OY) / T); return tiles.some(([tc, tr]) => tc === c && tr === r); };
    const touches = (p, x, y, w, h) => p.x + 4 > x && p.x - 4 < x + w && p.y > y && p.y - 6 < y + h;
    const dadNear = (col, row, d) => Math.hypot(E.dadP.x - cx(col), E.dadP.y - 3 - cy(row)) < d;

    function enter() {
      const r = rt();
      r.caps = {}; r.shield = null; r.order = 0; r.cart = null; r.river = null; r.flood = null; r.guard = null; r.song = null;
      for (const e of ents('cap')) r.caps[e.id] = false;
      const c = one('cart'); if (c) r.cart = { u: flag(c.flag) ? c.path.length - 1 : 0, msg: -999 };
      const w = one('river'); if (w) r.river = { d: 0, y: 90, light: 90, seen: {}, safe: 0 };
      const fl = one('flood'); if (fl) r.flood = { x: -40, wait: fl.delay };
      if (one('guard')) r.guard = { t: 0, safe: {}, lift: 0, wave: 0 };
      const so = one('song'); if (so) r.song = { tune: [], at: 0, flash: {}, play: 0 };
    }

    // ------------------------------------------------------------ who is holding what
    // Dad holding the shield up: he stands still while he does it.
    const holdsShield = () => E.hasTool('shell') && E.holding(E.dadP);
    // A player the engine should not walk this step.
    function locked(p) {
      if (room() && one('river')) return true;
      return p === E.dadP && !!rt().shield && holdsShield();
    }
    const riding = () => !!one('river');

    // ------------------------------------------------------------ falling water
    const flowing = e => !flag(e.off) && rt().shield !== e.id;
    function fallRects() {
      return ents('falls').filter(flowing).map(e => ({ x: e.col * T, y: OY + e.rows[0] * T, w: T, h: e.rows.length * T }));
    }
    const fallSpot = (p, e) => Math.abs(p.x - cx(e.col)) < 30 && p.y - 3 > OY + e.rows[0] * T - 10 && p.y - 3 < OY + (e.rows[e.rows.length - 1] + 1) * T + 10;

    // ------------------------------------------------------------ ACTION
    const needJar = p => {
      if (!E.hasTool('jar')) { E.say('It looks like it wants to glow. If only we had a little light...', 180); return false; }
      if (p !== E.sonP) { E.say('The Glow Jar is the little one\'s job! Son: press ' + E.sonP.actName + '.', 200); return false; }
      return true;
    };
    function flashNote(i) { rt().song.flash[i] = 30; Sound.play('bell'); }

    function act(p) {
      const r = rt();
      for (const e of ents('falls')) if (!flag(e.off) && fallSpot(p, e)) {
        if (p !== E.dadP) { E.say('Brr, that water is strong! Dad can hold it back.', 180); return true; }
        if (!E.hasTool('shell')) { E.say('So much water! If only we had something big to hold over our heads...', 200); return true; }
        return true;                                    // holding is read in update
      }
      for (const e of ents('spark')) if (!flag(e.id) && near(p, e.col, e.row, 22, 22)) {
        if (!needJar(p)) return true;
        set(e.id); Sound.play('solved'); E.burst(cx(e.col), cy(e.row), '#bff8ff', 24); E.say(e.msg, 240); return true;
      }
      for (const e of ents('shroom')) if (near(p, e.col, e.row, 22, 22)) {
        const pic = one('picture');
        if (flag(pic.flag)) { E.say('It glows happily.', 100); return true; }
        if (!needJar(p)) return true;
        if (e.color === pic.order[r.order]) {
          r.order++; Sound.play('right'); E.burst(cx(e.col), cy(e.row) - 6, '#fffbe0', 14);
          if (r.order >= pic.order.length) { set(pic.flag); Sound.play('solved'); E.say(pic.msg, 260); }
          else E.say('Ding! Now the next one in the painting.', 160);
        } else { r.order = 0; Sound.play('wrong'); E.say('Poof! Wrong order, and they all go dim. Look at the painting and try again.', 220); }
        return true;
      }
      const song = one('song');
      if (song) for (let i = 0; i < song.at.length; i++) {
        const [c, row] = song.at[i];
        if (near(p, c, row, 22, 22)) return tap(song, p, i);
      }
      for (const e of ents('switch')) if (near(p, e.col, e.row, 20, 20)) {
        if (flag(e.id)) { E.say('This switch is already flipped.', 120); return true; }
        if (p !== E.sonP) { E.say('Tiny switch, tiny hands! Son: press ' + E.sonP.actName + '.', 200); return true; }
        set(e.id); Sound.play('click'); Sound.play('solved'); E.burst(cx(e.col), cy(e.row), '#ffe36e', 16); E.say(e.msg, 220); return true;
      }
      const cart = one('cart');
      if (cart && !flag(cart.flag) && Math.hypot(p.x - cartPos(cart)[0], p.y - 6 - cartPos(cart)[1]) < 28) {
        if (p !== E.dadP) { E.say('Too heavy for you! Dad can push the cart.', 180); return true; }
        return true;                                    // pushing is read in update
      }
      const guard = one('guard');
      if (guard && flag('splashDone') && !flag(guard.flag)) {
        if (p === E.dadP && near(p, guard.gem[0], guard.gem[1], 30, 28)) return true;
        if (p === E.sonP && near(p, guard.face[0], guard.face[1], 30, 28)) return true;
      }
      for (const e of ents('raft')) if (!flag(e.id) && near(p, e.col, e.row, 30, 26)) {
        if (p !== E.dadP) { E.say('Dad has the big shell. Dad, press ' + E.dadP.actName + ' here!', 180); return true; }
        if (!E.hasTool('shell')) { E.say('We need a boat!', 140); return true; }
        set(e.id); Sound.play('splash'); E.burst(cx(e.col), cy(e.row), '#bff0ff', 24); E.say('SPLOSH! The shield is a boat. Both of you, jump in!', 220); return true;
      }
      return false;
    }

    // ------------------------------------------------------------ the echo song
    function tap(song, p, i) {
      const r = rt().song, round = s().flags.songRound || 0;
      if (flag(song.flag)) { Sound.play('bell'); r.flash[i] = 30; return true; }
      const len = song.rounds[round];
      if (r.tune.length < len) {                                  // Son is making up the tune
        if (!needJar(p)) return true;
        r.tune.push(i); flashNote(i);
        E.say(r.tune.length < len ? 'Ting! ' + r.tune.length + ' of ' + len + ' notes.' : 'What a tune! Dad: tap it back with ' + E.dadP.actName + ', in the same order.', 220);
        return true;
      }
      if (p === E.sonP) { r.play = 1; E.say('Listen again...', 120); return true; }
      flashNote(i);
      if (r.tune[r.at] !== i) { r.at = 0; r.play = 1; Sound.play('wrong'); E.say('Not quite! Watch the crystals sing it again.', 220); return true; }
      if (++r.at < len) { E.say(r.at + ' of ' + len + '!', 100); return true; }
      r.tune = []; r.at = 0; s().flags.songRound = round + 1; Sound.play('solved'); E.burst(cx(song.at[i][0]), cy(song.at[i][1]), '#ffe36e', 30);
      if (round + 1 >= song.rounds.length) { set(song.flag); E.say(song.msg, 280); }
      else E.say('The crystals love it! Son: make up a longer one, ' + song.rounds[round + 1] + ' notes.', 260);
      return true;
    }

    // ------------------------------------------------------------ the cart
    function cartPos(e) {
      const u = rt().cart.u, i = Math.min(e.path.length - 2, Math.floor(u)), k = u - i;
      const [a, b] = [e.path[i], e.path[i + 1]];
      return [cx(a[0]) + (cx(b[0]) - cx(a[0])) * k, cy(a[1]) + (cy(b[1]) - cy(a[1])) * k];
    }
    function updateCart(e) {
      if (flag(e.flag)) return;
      const r = rt().cart, dad = E.dadP, [x, y] = cartPos(e);
      if (!E.holding(dad) || Math.hypot(dad.x - x, dad.y - 6 - y) > 32) return;
      const stop = e.stops.find(([at, sw]) => !flag(sw) && r.u >= at - 0.001);
      if (stop) {
        if (E.f() - r.msg > 240) { r.msg = E.f(); Sound.play('thunk'); E.say('Clunk! The track points the wrong way. Son: find a switch!', 220); }
        return;
      }
      let to = Math.min(e.path.length - 1, r.u + 0.04);
      for (const [at, sw] of e.stops) if (!flag(sw) && r.u < at) to = Math.min(to, at);
      r.u = to;
      const [nx, ny] = cartPos(e);
      dad.x += nx - x; dad.y += ny - y; dad.moving = 6;        // Dad walks along behind it
      if (E.f() % 14 === 0) Sound.play('scrape', 0.16);
      if (r.u >= e.path.length - 1) { set(e.flag); Sound.play('solved'); E.burst(nx, ny, '#ffe36e', 30); E.say(e.msg, 280); }
    }

    // ------------------------------------------------------------ the river ride
    // Rocks are written as [how far downstream, height]. The boat sits at x = BOAT.
    const BOAT = 70;
    function updateRiver(e) {
      const r = rt().river, dad = E.dadP, son = E.sonP, f = E.f();
      const clamp = v => Math.max(34, Math.min(146, v));
      r.y = clamp(r.y + 1.3 * E.axis(dad));
      r.light = clamp(r.light + 2 * E.axis(son));
      dad.x = BOAT - 9; dad.y = r.y + 6; son.x = BOAT + 9; son.y = r.y + 6;
      if (r.safe > 0) r.safe--;
      if (r.d >= e.length) { if (!flag(e.flag)) { set(e.flag); s().completePending = true; Sound.play('solved'); } return; }
      if (f > 150) r.d += 0.7 * speedFor();                    // a moment to read the hint first
      e.rocks.forEach(([at, y], i) => {
        const x = BOAT + at - r.d;
        if (x < 318 && x > BOAT && Math.abs(y - r.light) < 24 && !r.seen[i]) { r.seen[i] = true; Sound.play('click'); }
        if (r.safe <= 0 && Math.abs(x - BOAT) < 18 && Math.abs(y - r.y) < 16) {
          r.safe = 90; r.seen[i] = true; r.d = Math.max(0, r.d - 60); r.y = y > 90 ? y - 30 : y + 30;
          Sound.play('hurt'); E.shake(10); E.burst(BOAT, y, '#bff0ff', 24); E.say('Bump! No harm done. Son: shine your light ahead of the boat!', 200);
        }
      });
    }

    // ------------------------------------------------------------ the lizard
    const snoreState = () => { const u = rt().guard.t % (SNORE + TWITCH + PEEK); return u < SNORE ? 'snore' : u < SNORE + TWITCH ? 'twitch' : 'peek'; };
    const inSafe = (p, e) => onTiles(p, e.path);
    // Behind Dad's raised shield: the water comes from the lizard, on the right.
    const sheltered = p => !!rt().guard.dome && p.x <= rt().guard.dome[0] + 10 && Math.abs(p.y - rt().guard.dome[1]) < 20 && rt().guard.dome[0] - p.x < 40;
    function sendBack(p, to, msg) {
      E.burst(p.x, p.y - 8, '#bff0ff', 14); Sound.play('poof');
      p.x = to[0]; p.y = to[1]; p.kb = null; p.hurtT = 70; E.say(msg, 220);
    }
    function updateGuard(e) {
      const g = rt().guard, dad = E.dadP, son = E.sonP;
      if (flag(e.flag)) { g.dome = null; return; }
      if (!flag('snuck')) {                                              // round one: sneak past
        g.t++;
        const state = snoreState(), u = g.t % (SNORE + TWITCH + PEEK);
        if (u === SNORE) { Sound.play('warn'); E.say('Its eyelid twitches... get ready to FREEZE!', TWITCH); }
        if (u === SNORE + TWITCH) E.say('It is peeking! Do not move!', PEEK);
        for (const p of [dad, son]) {
          const back = [cx(e.begin[0]), OY + e.begin[1] * T + 11];
          if (p.x < e.from * T) continue;
          if (state === 'peek' && p.moving > 0 && u > SNORE + TWITCH + 8) { p.moving = 0; sendBack(p, back, 'SNORT! It saw something move. Back you go, and try again!'); }
          else if (!inSafe(p, e)) sendBack(p, back, 'Crunch! Noisy pebbles. Son: HOLD ' + son.actName + ' to light the quiet path.');
        }
        if ([dad, son].every(p => p.x >= e.to * T)) { set('snuck'); g.t = 0; Sound.play('solved'); E.say('You made it! Uh oh, it is rolling over. Dad: HOLD ' + dad.actName + ' to shield, Son: hide behind Dad!', 320); }
        return;
      }
      if (!flag('splashDone')) {                                         // round two: hide from the splash
        const u = ++g.t % SPLASH.every, from = SPLASH.every - SPLASH.warn;
        g.dome = rt().shield === 'guard' ? [dad.x + 6, dad.y] : null;
        if (u === from) { Sound.play('warn'); E.say('It is wriggling! A SPLASH is coming. Dad: shield up! Son: get behind Dad!', SPLASH.warn); }
        if (u === 1 && g.t > 1) g.wave = 1;
        if (g.wave > 0) {
          const x = e.edge * T - g.wave * 3; g.wave++;
          for (const p of [dad, son]) if (Math.abs(p.x - x) < 4 && !(p === dad && rt().shield === 'guard') && !(p === son && sheltered(son))) sendBack(p, [cx(e.line), p.y], 'SPLOOSH! Washed back a bit. Hide behind the shield next time.');
          if (x < e.line * T) g.wave = 0;
        }
        if ([dad, son].every(p => p.x >= e.close * T)) { set('splashDone'); g.wave = 0; g.dome = null; Sound.play('solved'); E.say('So close! Son: HOLD ' + son.actName + ' by its face to dazzle it. Dad: HOLD ' + dad.actName + ' at the gem to lift it.', 360); }
        return;
      }
      const dazzle = E.holding(son) && near(son, e.face[0], e.face[1], 30, 28);
      const lift = E.holding(dad) && near(dad, e.gem[0], e.gem[1], 30, 28);
      if (dazzle && lift) { g.lift++; if (E.f() % 8 === 0) E.burst(cx(e.gem[0]), cy(e.gem[1]) - 8, '#bff8ff', 3); }
      else if (g.lift > 0) g.lift -= 0.5;
      if (g.lift >= LIFT) { set(e.flag); Sound.play('victory'); E.drop(cx(e.gem[0]), cy(e.gem[1]) - 10, 15); E.burst(cx(e.gem[0]), cy(e.gem[1]), '#bff8ff', 40); E.say(e.msg, 320); }
    }

    // ------------------------------------------------------------ the glowing flood
    function updateFlood(e) {
      const r = rt().flood, f = E.f();
      if (r.wait > 0) {
        if (--r.wait === 180) { Sound.play('warn'); E.say('WHOOOSH... here comes the glowing water! Keep going to the right!', 180); }
        if (r.wait < 180) E.shake(3);
        return;
      }
      r.x += e.speed * speedFor();
      if (f % 30 === 0) Sound.play('splash', 0.3);
      const caught = [E.dadP, E.sonP].filter(p => !p.zip && p.x < r.x + 4);
      if (caught.length) {
        for (const p of caught) { p.kb = { vx: 2.4, vy: 0, t: 14 }; p.hurtT = 70; p.grab = null; E.burst(p.x, p.y - 6, '#8feaff', 20); }
        r.x = -40; r.wait = e.delay; E.say('Splash! You bob back up just ahead. The water slips back. Try again!', 220);
      }
    }

    function update() {
      const r = rt(), dad = E.dadP, son = E.sonP;
      // the shield: held beside the water or against the splash, and never let go onto somebody
      const was = r.shield;
      r.shield = null;
      if (holdsShield() && !dad.zip) {
        const e = ents('falls').find(x => !flag(x.off) && fallSpot(dad, x));
        if (e) r.shield = e.id;
        else if (one('guard') && flag('snuck') && !flag('splashDone')) r.shield = 'guard';
      }
      if (was && was !== r.shield) {
        const e = ents('falls').find(x => x.id === was);
        if (e && !flag(e.off) && [dad, son].some(p => touches(p, e.col * T, OY + e.rows[0] * T, T, e.rows.length * T))) r.shield = was;
      }
      if (r.shield && r.shield !== was) Sound.play('splash');
      // mushroom bridges
      let changed = false;
      for (const e of ents('cap')) {
        const on = Math.abs(dad.x - cx(e.col)) < 9 && Math.abs(dad.y - 3 - cy(e.row)) < 9;
        const open = flag(e.flag) || on || (r.caps[e.id] && [dad, son].some(p => e.tiles.some(([c, row]) => touches(p, c * T, OY + row * T, T, T))));
        if (open === r.caps[e.id]) continue;
        r.caps[e.id] = open; changed = true;
        for (const [c, row] of e.tiles) r.grid[row][c] = open ? 'b' : 'W';
        if (open) { Sound.play('right'); if (!flag('capHint')) { set('capHint'); E.say('Boing! A mushroom bridge grows while Dad stands on the cap.', 240); } }
      }
      if (changed) E.repaint();
      const song = one('song');
      if (song) {
        const q = r.song;
        for (const k in q.flash) if (q.flash[k] > 0) q.flash[k]--;
        if (q.play > 0) {                                          // the crystals sing the tune back
          const i = (q.play - 31) / 40;
          if (i >= 0 && Number.isInteger(i) && i < q.tune.length) flashNote(q.tune[i]);
          if (++q.play > 31 + q.tune.length * 40) q.play = 0;
        }
      }
      const cart = one('cart'); if (cart) updateCart(cart);
      const river = one('river'); if (river) updateRiver(river);
      const guard = one('guard'); if (guard) updateGuard(guard);
      const flood = one('flood'); if (flood) updateFlood(flood);
    }

    const solidRects = () => {
      const out = fallRects();
      for (const e of ents('spark')) out.push({ x: e.col * T + 3, y: OY + e.row * T + 7, w: 10, h: 8 });
      const g = one('guard');
      if (g) out.push({ x: g.body[0] * T, y: OY + g.body[1] * T, w: (g.body[2] - g.body[0] + 1) * T, h: (g.body[3] - g.body[1] + 1) * T });
      return out;
    };

    function prompt() {
      const dad = E.dadP, son = E.sonP, guard = one('guard');
      for (const e of ents('falls')) if (!flag(e.off) && E.hasTool('shell') && fallSpot(dad, e)) return ['Dad: HOLD ' + dad.actName + ' to hold back the water', '#ffe36e'];
      const cart = one('cart');
      if (cart && !flag(cart.flag) && Math.hypot(dad.x - cartPos(cart)[0], dad.y - 6 - cartPos(cart)[1]) < 28) return ['Dad: HOLD ' + dad.actName + ' to push the cart', '#ffe36e'];
      const song = one('song');
      if (song && !flag(song.flag)) {
        const q = rt().song, len = song.rounds[s().flags.songRound || 0];
        return q.tune.length < len ? ['Son: make up a tune (' + q.tune.length + ' of ' + len + ' notes)', '#9dffb0'] : ['Dad: tap the tune back (' + q.at + ' of ' + len + ')', '#ffe36e'];
      }
      if (one('river')) return ['Dad: steer up and down   Son: move the light up and down', '#9dffb0'];
      if (guard && flag('splashDone') && !flag(guard.flag)) return ['Son HOLDS ' + son.actName + ' at its face, Dad HOLDS ' + dad.actName + ' at the gem', '#ffe36e'];
      return null;
    }

    // ------------------------------------------------------------ pictures
    function star(ctx, x, y, f) { const k = Math.floor(f / 8) % 4; ctx.fillStyle = '#fffbe0'; ctx.fillRect(x, y - k, 1, 1 + k * 2); ctx.fillRect(x - k, y, 1 + k * 2, 1); }
    function crystal(ctx, x, y, hue, lit, f) {
      glow(ctx, x, y - 6, lit ? 24 : 12, HUES[hue] || '150,255,255', lit ? 0.75 : 0.25);
      shadow(ctx, x, y + 6, 14);
      const tint = lit ? ['#ffffff', (TINTS[hue] || GEM)[0], GEM[2], '#2b1d14'] : TINTS[hue] || ['#b8e0ee', '#6aa8c8', '#3a6080', '#2b1d14'];      // dim ones keep their colour
      for (const [dx, h, w] of [[-4, 9, 3], [4, 11, 3], [0, 17, 4]]) {
        poly(ctx, [[x + dx - w - 1, y + 6], [x + dx, y + 5 - h], [x + dx + w + 1, y + 6]], '#2b1d14');
        poly(ctx, [[x + dx - w, y + 5], [x + dx, y + 7 - h], [x + dx + w, y + 5]], tint[1]);
        poly(ctx, [[x + dx - w * 0.4, y + 4], [x + dx, y + 8 - h], [x + dx, y + 4]], tint[0]);
      }
      if (lit && f % 40 < 24) star(ctx, x + 6, y - 10, f);
    }
    function shroom(ctx, x, y, color, lit, f) {
      if (lit) glow(ctx, x, y - 8, 22, HUES[color], 0.7);
      shadow(ctx, x, y + 7, 14);
      rect(ctx, x - 3, y - 5, 6, 12, ['#fffbe8', '#e8dcc0', '#b0a080', '#2b1d14']);
      sphere(ctx, x, y - 8, 9, 6, TINTS[color]);
      for (const [dx, dy] of [[-4, -8], [3, -10], [2, -5]]) oval(ctx, x + dx, y + dy, 1.4, 1.1, lit ? '#ffffff' : '#fffbe0');
      if (lit) star(ctx, x + 9, y - 14, f);
    }
    function shieldArt(ctx, x, y, w, h) {
      oval(ctx, x, y, w + 1, h + 1, '#2b1d14'); sphere(ctx, x, y, w, h, SHELL);
      ctx.strokeStyle = '#a8507a'; ctx.lineWidth = 0.8;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x, y + h * 0.8); ctx.lineTo(x + i * w * 0.4, y - h * 0.7); ctx.stroke(); }
    }
    function jarArt(ctx, x, y, bright) {
      glow(ctx, x, y, bright ? 30 : 11, '190,255,150', bright ? 0.7 : 0.45);
      rect(ctx, x - 3, y - 3, 6, 7, GLASS); rect(ctx, x - 2.5, y - 5, 5, 2, CART);
      oval(ctx, x - 0.8, y, 1, 1, '#d6ff7a'); oval(ctx, x + 1.2, y + 1.6, 0.9, 0.9, '#d6ff7a');
    }
    function lizardArt(ctx, e, state, f, done) {
      const x = cx(e.body[0]) + 16, y = OY + (e.body[1] + e.body[3] + 1) * T / 2;
      const breathe = state === 'snore' ? Math.sin(f / 22) * 1.5 : 0, roll = state === 'splash' ? Math.sin(f / 5) * 2 : 0;
      shadow(ctx, x, y + 26, 60);
      ctx.strokeStyle = '#2a6a58'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + 10, y + 14); ctx.quadraticCurveTo(x + 44, y + 40, x + 2, y + 30); ctx.stroke();
      sphere(ctx, x + 8 + roll, y, 24, 22 + breathe, LIZ);
      for (let i = 0; i < 4; i++) { const a = -2.3 + i * 0.5, bx = x + 8 + roll + Math.cos(a) * 20, by = y + Math.sin(a) * 19; poly(ctx, [[bx - 5, by + 3], [bx + 1, by - 11], [bx + 5, by + 3]], '#1f8ab0'); poly(ctx, [[bx - 3, by + 2], [bx + 1, by - 8], [bx + 2, by + 2]], '#8feaff'); }
      sphere(ctx, x - 14 + roll, y + 10, 13, 10, LIZ);
      oval(ctx, x - 25 + roll, y + 11, 1.2, 1, '#2b1d14');
      if (state === 'peek' && !done) { oval(ctx, x - 16 + roll, y + 6, 3.4, 3.4, '#fff2a0'); oval(ctx, x - 16 + roll, y + 6, 1, 3, '#2b1d14'); }
      else if (state === 'twitch') { ctx.fillStyle = '#fff2a0'; ctx.fillRect(x - 19 + roll, y + 5 + (f % 10 < 5 ? 1 : 0), 6, 2); }
      else { ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x - 16 + roll, y + 5, 3, 0.3, 2.8); ctx.stroke(); }
      if (state === 'snore' && !done) { ctx.font = UI_FONT(7, true); for (let k = 0; k < 2; k++) { const u = ((f + k * 40) % 80) / 80; ctx.globalAlpha = 1 - u; label(ctx, 'z', x - 24 - u * 10, y - 4 - u * 18, '#fffbe0'); } ctx.globalAlpha = 1; ctx.font = UI_FONT(8); }
    }

    function draw(ctx, items, f) {
      const r = rt();
      for (const e of ents('cap')) items.push({ y: 1, draw: () => {
        const x = cx(e.col), y = cy(e.row), down = r.caps[e.id];
        oval(ctx, x, y + 2, 9, down ? 5 : 7, '#2b1d14'); sphere(ctx, x, y + (down ? 3 : 1), 8, down ? 4 : 6, TINTS.gold);
        for (const dx of [-3, 3]) oval(ctx, x + dx, y + 1, 1.3, 1, '#fffbe0');
      } });
      const pic = one('picture');
      if (pic) items.push({ y: 0, draw: () => {
        const x = cx(pic.col), y = OY + pic.row * T + 8;
        panel(ctx, x - 14, y - 9, 44, 17, '#d8c890');
        pic.order.forEach((c, i) => sphere(ctx, x - 4 + i * 13, y, 4.5, 3.5, TINTS[c]));
      } });
      for (const e of ents('shroom')) items.push({ y: OY + e.row * T + 15, draw: () => {
        const at = pic.order.indexOf(e.color);
        shroom(ctx, cx(e.col), cy(e.row), e.color, flag(pic.flag) || at < r.order, f);
      } });
      for (const e of ents('spark')) items.push({ y: OY + e.row * T + 15, draw: () => crystal(ctx, cx(e.col), cy(e.row), 'blue', flag(e.id), f) });
      const song = one('song');
      if (song) song.at.forEach(([c, row], i) => items.push({ y: OY + row * T + 15, draw: () => crystal(ctx, cx(c), cy(row), song.hues[i], r.song.flash[i] > 0 || flag(song.flag), f) }));
      for (const e of ents('falls')) if (!flag(e.off)) items.push({ y: 996, draw: () => {
        const x = e.col * T, y = OY + e.rows[0] * T, h = e.rows.length * T, on = r.shield !== e.id;
        if (on) {
          ctx.fillStyle = 'rgba(90,190,240,0.75)'; ctx.fillRect(x + 1, y - 6, T - 2, h + 6);
          ctx.fillStyle = '#e8ffff'; for (let k = 0; k < h; k += 9) ctx.fillRect(x + 3 + (k * 7) % 9, y + (k + f * 2) % h, 1.4, 6);
          for (let i = 0; i < 4; i++) oval(ctx, x + 3 + i * 4, y + h - 1 + (f + i * 5) % 3, 3, 2, '#e8ffff');
        } else { shieldArt(ctx, x + 8, y - 2, 13, 8); ctx.fillStyle = 'rgba(190,240,255,0.6)'; ctx.fillRect(x - 7, y - 2, 2, h); ctx.fillRect(x + T + 5, y - 2, 2, h); }
      } });
      for (const e of ents('rails')) items.push({ y: 0, draw: () => {
        const c = one('cart');
        for (let i = 0; i + 1 < c.path.length; i++) {
          const ax = cx(c.path[i][0]), ay = cy(c.path[i][1]) + 5, bx = cx(c.path[i + 1][0]), by = cy(c.path[i + 1][1]) + 5;
          ctx.strokeStyle = '#5e3a1e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          ctx.strokeStyle = '#c8c8d8'; ctx.lineWidth = 1.4; for (const o of [-3, 3]) { const h = ay === by; ctx.beginPath(); ctx.moveTo(ax + (h ? 0 : o), ay + (h ? o : 0)); ctx.lineTo(bx + (h ? 0 : o), by + (h ? o : 0)); ctx.stroke(); }
        }
        for (const [at, sw] of c.stops) if (!flag(sw)) { const [px, py] = c.path[at]; oval(ctx, cx(px), cy(py) + 5, 4, 4, '#2b1d14'); oval(ctx, cx(px), cy(py) + 5, 3, 3, '#e0484a'); }
      } });
      for (const e of ents('switch')) items.push({ y: OY + e.row * T + 14, draw: () => {
        const x = cx(e.col), y = cy(e.row), on = flag(e.id);
        rect(ctx, x - 5, y + 2, 10, 5, ROCKS); ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 1 + (on ? 2 : -2), y - 5, 2, 8);
        sphere(ctx, x + (on ? 2 : -2), y - 5, 2.6, 2.6, on ? TINTS.green : TINTS.pink);
        if (!on && f % 50 < 30) star(ctx, x + 6, y - 7, f);
      } });
      const cart = one('cart');
      if (cart) { const [x, y] = cartPos(cart); items.push({ y: y + 9, draw: () => {
        shadow(ctx, x, y + 10, 18); rect(ctx, x - 9, y - 3, 18, 10, CART);
        for (const d of [-6, 6]) sphere(ctx, x + d, y + 8, 3, 3, ROCKS);
        rect(ctx, x - 6, y - 8, 12, 6, TINTS.gold); ctx.fillStyle = '#2b1d14'; ctx.fillRect(x - 1, y - 6, 2, 3);
      } }); }
      const guard = one('guard');
      if (guard) {
        const done = flag(guard.flag);
        if (!flag('snuck')) items.push({ y: -1, draw: () => {           // the noisy pebbles
          for (let c = guard.from; c < guard.to; c++) for (let row = 1; row <= 9; row++) for (let i = 0; i < 3; i++) oval(ctx, c * T + 3 + (c * 5 + row * 3 + i * 5) % 11, OY + row * T + 3 + (c * 3 + row * 7 + i * 4) % 11, 1.8, 1.2, i ? '#8a8aa0' : '#b8b8cc');
        } });
        const state = done || flag('splashDone') ? 'snore' : flag('snuck') ? (r.guard.t % SPLASH.every >= SPLASH.every - SPLASH.warn ? 'splash' : 'snore') : snoreState();
        // the quiet path shows only while the Son holds up the jar
        if (!flag('snuck') && E.holding(E.sonP) && E.hasTool('jar')) items.push({ y: 0, draw: () => { for (const [c, row] of guard.path) { ctx.fillStyle = 'rgba(190,255,150,' + (0.32 + 0.1 * Math.sin(f / 9 + c)).toFixed(2) + ')'; ctx.fillRect(c * T + 2, OY + row * T + 2, 12, 12); } } });
        items.push({ y: OY + (guard.body[3] + 1) * T - 6, draw: () => lizardArt(ctx, guard, state, f, done) });
        if (!done) items.push({ y: OY + guard.gem[1] * T + 14, draw: () => { const x = cx(guard.gem[0]), y = cy(guard.gem[1]) - r.guard.lift / LIFT * 14; glow(ctx, x, y, 24, '130,240,255', 0.7); shadow(ctx, x, cy(guard.gem[1]) + 8, 16); poly(ctx, [[x - 9, y - 2], [x, y - 11], [x + 9, y - 2], [x, y + 9]], '#2b1d14'); poly(ctx, [[x - 7.4, y - 2], [x, y - 9.4], [x + 7.4, y - 2], [x, y + 7.4]], GEM[1]); poly(ctx, [[x - 5, y - 2], [x, y - 7], [x, y + 3]], GEM[0]); star(ctx, x + 10, y - 10, f); } });
        if (r.guard.wave > 0) items.push({ y: 995, draw: () => { const x = guard.edge * T - r.guard.wave * 3; for (let y = 22; y < 160; y += 9) oval(ctx, x + Math.sin(f / 4 + y) * 2, y, 4, 6, 'rgba(140,230,255,0.85)'); } });
      }
      for (const e of ents('raft')) if (flag(e.id)) items.push({ y: 0, draw: () => shieldArt(ctx, cx(e.col), cy(e.row) + Math.sin(f / 14) * 1.5, 18, 11) });
      const river = one('river');
      if (river) {
        const q = r.river;
        items.push({ y: 0, draw: () => {
          ctx.fillStyle = '#1f5f9a'; ctx.fillRect(16, 18, 288, 144);
          ctx.fillStyle = 'rgba(190,240,255,0.35)'; for (let i = 0; i < 26; i++) ctx.fillRect(16 + ((i * 67 - q.d * 1.4) % 280 + 280) % 280, 24 + (i * 41) % 132, 8, 1);
          glow(ctx, BOAT + 100, q.light, 38, '220,255,150', 0.55);
          ctx.fillStyle = 'rgba(230,255,170,0.14)'; ctx.fillRect(BOAT + 14, q.light - 18, 220, 36);
          river.rocks.forEach(([at, y], i) => {
            const x = BOAT + at - q.d; if (x < 20 || x > 300) return;
            if (q.seen[i]) { shadow(ctx, x, y + 6, 18); sphere(ctx, x, y, 9, 8, ROCKS); oval(ctx, x, y + 6, 10, 2, 'rgba(230,250,255,0.7)'); }
            else if (Options.difficulty() === 'easy' && f % 40 < 20) oval(ctx, x, y + 4, 6, 1.4, 'rgba(230,250,255,0.4)');
          });
          const end = BOAT + river.length - q.d;
          if (end < 304) { ctx.fillStyle = 'rgba(255,240,180,0.55)'; ctx.fillRect(Math.max(16, end), 18, 304 - Math.max(16, end), 144); }
          ctx.fillStyle = '#2b1d14'; ctx.fillRect(100, 22, 124, 6); ctx.fillStyle = '#ffd23e'; ctx.fillRect(101, 23, 122 * Math.min(1, q.d / river.length), 4);
        } });
        items.push({ y: q.y - 2, draw: () => shieldArt(ctx, BOAT, q.y + 7, 22, 10) });
      }
      for (const e of ents('flood')) if (r.flood && r.flood.x > -30) items.push({ y: 996, draw: () => {
        const x = r.flood.x;
        ctx.fillStyle = 'rgba(80,220,255,0.72)'; ctx.fillRect(0, 18, Math.max(0, x - 6), 146);
        for (let y = 22; y < 162; y += 10) oval(ctx, x - 6 + Math.sin(f / 6 + y / 9) * 4, y, 7, 8, 'rgba(140,240,255,0.9)');
        glow(ctx, x - 4, 90, 60, '120,240,255', 0.4);
      } });
    }
    // Over the top of everybody: what they carry.
    function drawOver(ctx, f) {
      const dad = E.dadP, son = E.sonP, r = rt();
      if (E.hasTool('jar') && !son.zip) jarArt(ctx, son.x + 7, son.y - 10, E.holding(son));
      if (E.hasTool('shell') && !one('river')) {
        if (r.shield === 'guard') shieldArt(ctx, dad.x + 9, dad.y - 11, 6, 14);
        else if (!r.shield) shieldArt(ctx, dad.x - 7, dad.y - 10, 4, 5);
        if (r.guard && r.guard.dome) { ctx.fillStyle = 'rgba(244,166,192,0.22)'; ctx.fillRect(r.guard.dome[0] - 40, r.guard.dome[1] - 18, 40, 22); }
      }
    }

    return { enter, act, update, solidRects, prompt, draw, drawOver, locked, riding };
  }
  return { make, SNORE, TWITCH, PEEK, SPLASH, LIFT };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Cave;
