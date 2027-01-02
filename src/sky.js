// The new things of Chapter Six. adventure.js owns the players and the room; this file owns the rules and pictures of:
//   updraft  a swirl of rising wind: the son HOLDS his action key there to glide over open sky
//   vane     a weather vane: Dad puffs it with the bellows to aim the wind
//   lane     a stream of wind that carries a glider a long way, blowing only when its vane points the right way
//   cloud    a cloud raft (tiles 'k' while it is parked) that Dad puffs from one side of a gap to the other
//   gust, shadow, perch   the Cranky Storm Condor making trouble in every level
//   feather  a storm feather, one in each level
//   eggnest  the nest at the end, where both heroes put the egg back
//   condor   the last battle: Dad blows his storm clouds away, then the son glides up with seven feathers
// Nothing here can be spoiled for good: a glide that runs out floats the son back to where he took off.
const Sky = (() => {
  const T = 16, OY = 2;
  const GLIDE = 95;                                 // steps a glide lasts outside a wind stream (about 7 tiles)
  const REACH = 130, RIDE = 100;                    // how far the bellows reach; steps a cloud takes to cross
  const GUST = { every: 600, warn: 150 };           // the condor's gust, with 2.5 seconds of notice
  const cx = c => c * T + 8, cy = r => OY + r * T + 8;
  const ARROW = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const BIRD = ['#8a8ea8', '#54587a', '#30324e', '#14142a'];
  const HEAD = ['#ffc0b0', '#f08a7a', '#b8544a', '#2b1d14'];
  const CLOUD = ['#ffffff', '#eef4ff', '#b8c8e8', '#54648a'];

  function feather(ctx, x, y, s) {
    const k = s || 1;
    poly(ctx, [[x - 6 * k, y + 5 * k], [x - 1 * k, y - 4 * k], [x + 6 * k, y - 6 * k], [x + 2 * k, y + 2 * k]], '#14142a');
    poly(ctx, [[x - 4.6 * k, y + 3.8 * k], [x - 0.6 * k, y - 3 * k], [x + 4.6 * k, y - 5 * k], [x + 1.4 * k, y + 1.4 * k]], '#a8b8ff');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.6 * k; ctx.beginPath(); ctx.moveTo(x - 6 * k, y + 5 * k); ctx.lineTo(x + 4 * k, y - 4.4 * k); ctx.stroke();
  }
  function crystal(ctx, x, y, t) {
    glow(ctx, x, y, 14, '120,220,255', 0.55 + 0.2 * Math.sin(t / 10));
    poly(ctx, [[x, y - 8], [x + 5, y - 2], [x, y + 8], [x - 5, y - 2]], '#1f3f7a');
    poly(ctx, [[x, y - 6.5], [x + 3.8, y - 2], [x, y + 6], [x - 3.8, y - 2]], '#8fe8ff');
    poly(ctx, [[x, y - 6.5], [x - 3.8, y - 2], [x, y - 1]], '#ffffff');
  }
  // A California condor made of storm cloud: very wide flat wings with finger feathers, a white patch under
  // each, a ruff, and a bald pink head. It soars; it hardly ever flaps. x, y = the ground under it.
  function birdArt(ctx, x, y, size, t, opt) {
    const o = opt || {}, k = size, by = y - 22 * k + Math.sin(t / 30) * 2 * k, tip = Math.sin(t / 45) * 2.5 * k;
    const dark = o.flash ? '#ffe36e' : '#30324e';
    for (const d of [-1, 1]) {
      poly(ctx, [[x, by - 4 * k], [x + d * 22 * k, by - 11 * k + tip], [x + d * 34 * k, by - 8 * k + tip], [x + d * 30 * k, by - 2 * k + tip], [x + d * 14 * k, by + 5 * k], [x, by + 6 * k]], dark);
      for (let i = 0; i < 4; i++) poly(ctx, [[x + d * (27 - i * 3) * k, by - (8 - i * 2) * k + tip], [x + d * (41 - i * 3) * k, by - (12 - i * 4) * k + tip], [x + d * (26 - i * 3) * k, by - (3 - i * 2) * k + tip]], dark);
      poly(ctx, [[x + d * 5 * k, by + 1 * k], [x + d * 22 * k, by - 4 * k + tip], [x + d * 14 * k, by + 3 * k]], '#eef4ff');
    }
    sphere(ctx, x, by + 2 * k, 8 * k, 11 * k, o.flash ? ['#fff6a8', '#ffd23e', '#c9901a', '#2b1d14'] : BIRD);
    for (let i = -2; i <= 2; i++) sphere(ctx, x + i * 3 * k, by - 6 * k, 2.6 * k, 2.4 * k, ['#6a6e90', '#30324e', '#14142a', '#14142a']);
    sphere(ctx, x, by - 12 * k, 4.6 * k, 5 * k, HEAD);
    for (const d of [-1, 1]) {
      oval(ctx, x + d * 1.9 * k, by - 13 * k, 1.3 * k, 1.3 * k, '#ffffff'); oval(ctx, x + d * 1.9 * k, by - 13 * k, 0.7 * k, 0.7 * k, '#c0202a');
      if (!o.calm) { ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 0.9 * k; ctx.beginPath(); ctx.moveTo(x + d * 3.6 * k, by - 16 * k); ctx.lineTo(x + d * 0.8 * k, by - 14.6 * k); ctx.stroke(); }
    }
    poly(ctx, [[x - 2 * k, by - 11 * k], [x + 2 * k, by - 11 * k], [x, by - 6.4 * k]], '#f4ead0');
    if (!o.calm && t % 90 < 8) for (const d of [-1, 1]) { ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + d * 16 * k, by + 4 * k); ctx.lineTo(x + d * 12 * k, by + 11 * k); ctx.lineTo(x + d * 17 * k, by + 11 * k); ctx.lineTo(x + d * 13 * k, by + 19 * k); ctx.stroke(); }
  }
  // The boss. Same shape of call as the other bosses in adventure.js.
  function condorArt(ctx, x, y, t, stunned, jump, flash, guard) {
    shadow(ctx, x, y + 2, 44);
    birdArt(ctx, x, y - 6, 1, t, { flash });
    crystal(ctx, x, y - 12, t);
    if (guard) {                                                          // he is ruffled: wait for his lightning
      ctx.fillStyle = 'rgba(150,215,255,0.14)'; ctx.strokeStyle = 'rgba(190,230,255,0.85)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y - 30, 32 + Math.sin(t / 8), 0, 6.3); ctx.fill(); ctx.stroke();
    }
  }
  // The family's balloon in its frame, bottom middle at x, y. have = which pieces are on.
  function balloonArt(ctx, x, y, have, t) {
    shadow(ctx, x, y, 34);
    const bob = Math.sin(t / 40) * 1.5;
    if (have('silk')) { sphere(ctx, x, y - 38 + bob, 16, 18, ['#ff9a9a', '#e0484a', '#9a1f24', '#2b1d14']); for (const d of [-8, 0, 8]) oval(ctx, x + d, y - 38 + bob, 2, 15, '#ffe36e'); }
    else { ctx.strokeStyle = 'rgba(40,40,60,0.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y - 38, 16, 0, 6.3); ctx.stroke(); }
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 0.8; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 10, y - 26 + bob); ctx.lineTo(x + d * 8, y - 10); ctx.stroke(); }
    if (have('basket')) { rect(ctx, x - 9, y - 11, 18, 11, ['#c58a52', '#9a6234', '#64391a', '#2b1d14']); ctx.fillStyle = '#64391a'; ctx.fillRect(x - 8, y - 6, 16, 1); }
    else { ctx.strokeStyle = 'rgba(40,40,60,0.45)'; ctx.strokeRect(x - 9, y - 11, 18, 11); }
    if (have('ember')) { glow(ctx, x, y - 18, 11, '255,150,40', 0.8); oval(ctx, x, y - 17, 2.6, 3.6 + Math.sin(t / 5), '#ffb020'); oval(ctx, x, y - 16.4, 1.2, 2, '#fff2a0'); }
  }
  function eggArt(ctx, x, y) { sphere(ctx, x, y, 6, 8, ['#f4fffa', '#bfe8d8', '#7ab8a8', '#2b1d14']); for (const [dx, dy] of [[-2, -2], [2, 1], [-1, 4]]) oval(ctx, x + dx, y + dy, 1, 1, '#5a9a8a'); }
  function nestArt(ctx, x, y, full, t) {
    shadow(ctx, x, y - 2, 34);
    sphere(ctx, x, y - 8, 17, 8, ['#c9a066', '#9a7440', '#64461e', '#2b1d14']);
    oval(ctx, x, y - 12, 12, 4, '#4a3418');
    ctx.strokeStyle = '#e8c890'; ctx.lineWidth = 0.8; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 5 - 3, y - 4); ctx.lineTo(x + i * 5 + 4, y - 11); ctx.stroke(); }
    if (full) { eggArt(ctx, x, y - 16); if (t % 60 < 40) { ctx.fillStyle = '#fffbe0'; ctx.fillRect(x + 8, y - 24, 1, 5); ctx.fillRect(x + 6, y - 22, 5, 1); } }
  }
  // The things carried to the balloon and the nest.
  function cargoArt(ctx, kind, x, y) {
    if (kind === 'basket') { rect(ctx, x - 7, y - 4, 14, 9, ['#c58a52', '#9a6234', '#64391a', '#2b1d14']); oval(ctx, x - 2, y - 6, 4, 2, '#cfe4f2'); }
    else if (kind === 'silk') { sphere(ctx, x, y, 7, 6, ['#ff9a9a', '#e0484a', '#9a1f24', '#2b1d14']); ctx.fillStyle = '#ffd0d0'; ctx.fillRect(x - 4, y - 2, 8, 1); ctx.fillRect(x - 3, y + 1, 6, 1); }
    else if (kind === 'ember') { glow(ctx, x, y, 11, '255,150,40', 0.8); sphere(ctx, x, y, 5, 5, ['#fff2a0', '#ffb020', '#e8501a', '#7a2a10']); }
    else if (kind === 'egg') eggArt(ctx, x, y);
    else return false;
    return true;
  }

  function make(E) {
    const room = () => E.room(), rt = () => E.rt(), s = () => E.s();
    const ents = t => room().ents.filter(e => e.t === t);
    const flag = k => !!s().flags[k];
    const inSky = () => room().theme === 'sky';
    const feetTile = p => [Math.floor(p.x / T), Math.floor((p.y - 3 - OY) / T)];
    const near = (p, c, r, d) => Math.hypot(p.x - cx(c), p.y - 3 - cy(r)) < (d || 20);
    const holding = p => p.act.some(k => E.keys()[k]);
    const condor = () => { const bo = rt().boss; return bo && bo.kind === 'condor' && bo.state !== 'dead' ? bo : null; };

    const vaneDir = id => { const e = ents('vane').find(v => v.id === id); return e ? e.dirs[rt().vane[id]] : null; };
    const blowing = e => (!e.after || flag(e.after)) && (!e.on || vaneDir(e.on) === e.dir);
    const deck = (e, at) => { const out = []; for (let c = 0; c < (e.w || 2); c++) for (let r = 0; r < (e.h || 3); r++) out.push([at[0] + c, at[1] + r]); return out; };
    const onDeck = (p, e, at) => { const [c, r] = feetTile(p); return c >= at[0] && c < at[0] + (e.w || 2) && r >= at[1] && r < at[1] + (e.h || 3); };
    const dock = (e, side) => (side ? e.b : e.a);
    const toDeck = (p, e, at) => {                        // how far someone is from a cloud parked at `at`
      const x0 = at[0] * T, y0 = OY + at[1] * T, x1 = x0 + (e.w || 2) * T, y1 = y0 + (e.h || 3) * T;
      return Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(y0 - (p.y - 3), 0, p.y - 3 - y1));
    };

    function enter() {
      const r = rt();
      r.vane = {}; r.cloud = {}; r.spoil = 0;
      for (const e of ents('vane')) r.vane[e.id] = 0;
      for (const e of ents('cloud')) { r.cloud[e.id] = { side: 0, t: null, riders: [], back: 0 }; park(e); }
      E.sonP.gliding = false; E.dadP.ride = E.sonP.ride = false;
    }
    function park(e) { for (const [c, r] of deck(e, dock(e, rt().cloud[e.id].side))) rt().grid[r][c] = 'k'; }
    // Off goes a cloud, with whoever is standing on it.
    function sail(e) {
      const c = rt().cloud[e.id], at = dock(e, c.side);
      c.riders = [E.dadP, E.sonP].filter(p => !p.fly && !p.drift && onDeck(p, e, at)).map(p => ({ p, x: p.x, y: p.y }));
      for (const q of c.riders) { q.p.ride = true; q.p.grab = null; q.p.kb = null; }
      for (const [col, row] of deck(e, at)) rt().grid[row][col] = 'C';
      for (const p of [E.dadP, E.sonP]) if (!p.ride && !p.fly && !p.drift) nudge(p);   // half on, half off: step onto firm ground
      c.side = 1 - c.side; c.t = 0; Sound.play('swing');
    }
    function nudge(p) {
      if (!E.blocked(p.who, p.x, p.y)) return;
      for (let d = 1; d <= 8; d++) for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d]]) {
        if (!E.blocked(p.who, p.x + dx, p.y + dy)) { p.x += dx; p.y += dy; return; }
      }
    }

    // The action keys. Returns true if it did something.
    function act(p) {
      if (!inSky()) return false;
      if (p === E.sonP) {
        if (nest(p)) return true;
        if (!E.hasTool('glider')) return false;
        const up = ents('updraft').find(e => near(p, e.col, e.row, 14));
        if (!up) return false;
        if (!blowing(up)) { E.say(up.after && !flag(up.after) ? 'No wind here yet. Something is in the way of it...' : 'No wind here! Dad: puff the weather vane to aim it.', 200); return true; }
        p.fly = true; p.gliding = true; p.fuel = GLIDE; Sound.play('throw');
        return true;
      }
      if (nest(p)) return true;
      if (!E.hasTool('bellows')) return false;
      const bo = condor();
      if (bo && bo.hp > 7 && Math.hypot(p.x - bo.x, p.y - bo.y) < REACH) {
        if (bo.guard) { E.say('Wait! Let his lightning land first, then puff.', 160); return true; }
        if (bo.hitCd > 0) return true;
        E.burst(bo.x, bo.y - 24, '#ffffff', 26); E.hurtBoss(bo); ruffle(bo);
        E.say(bo.hp > 7 ? 'POOF! A storm cloud blows off him! ' + (bo.hp - 7) + ' to go.' : 'His storm is gone! Dad: aim the wind. Son: glide up and give him a storm feather!', 260);
        return true;
      }
      for (const e of ents('vane')) if (near(p, e.col, e.row, 24)) {
        rt().vane[e.id] = (rt().vane[e.id] + 1) % e.dirs.length; Sound.play('click'); E.burst(cx(e.col), cy(e.row) - 8, '#ffffff', 10);
        if (e.spoil && !flag('spoiled') && ents('lane').concat(ents('updraft')).some(w => w.on === e.id && blowing(w))) rt().spoil = 150;
        if (!flag('vaneHint')) { s().flags.vaneHint = true; E.say('PUFF! The vane turns, and the wind goes where it points.', 220); }
        return true;
      }
      // the nearest cloud: stand on it, or by either of its two landing places
      const gapTo = e => Math.min(toDeck(p, e, e.a), toDeck(p, e, e.b));
      const e = ents('cloud').filter(x => gapTo(x) < 40 || onDeck(p, x, dock(x, rt().cloud[x.id].side))).sort((a, b) => gapTo(a) - gapTo(b))[0];
      if (!e) return false;
      if (rt().cloud[e.id].t !== null) return true;
      if (e.tied && !flag(e.tied)) { E.say('The cloud is tied down! Son: glide to the star and set it free.', 220); return true; }
      sail(e); E.burst(p.x, p.y - 8, '#ffffff', 16);
      return true;
    }
    // Both heroes put the egg back together.
    function nest(p) {
      for (const e of ents('eggnest')) {
        if (!flag(e.after) || flag('eggHome') || !near(p, e.col, e.row, 34)) continue;
        const tug = rt().egg || (rt().egg = { dad: -999, son: -999 }); tug[p.who] = E.f();
        const other = p === E.dadP ? E.sonP : E.dadP;
        if (Math.abs(tug.dad - tug.son) <= 90 && near(other, e.col, e.row, 34)) {
          s().flags.eggHome = true; Sound.play('victory'); E.burst(cx(e.col), cy(e.row), '#ffe36e', 30);
          E.say('ACHOO! The egg hatches! The condor gives you back the storm crystal.', 320);
        } else { Sound.play('thunk', 0.3); E.say('Careful... lift it together! Both stand by the egg and press your key.', 180); }
        return true;
      }
      return false;
    }

    // A hit condor ruffles up until his next lightning lands, and the wind is knocked off its vane.
    function ruffle(bo) { if (bo.state === 'dead') return; bo.state = 'walk'; bo.cd = 50; bo.guard = true; }

    function update() {
      if (!inSky() && !ents('feather').length) return;
      const r = rt(), son = E.sonP, f = E.f();
      if (!son.fly) son.gliding = false;
      // wind streams carry a glider along without using up the glide
      if (son.fly && son.gliding) {
        const [c, row] = feetTile(son);
        for (const e of ents('lane')) if (blowing(e) && e.tiles.some(([a, b]) => a === c && b === row)) {
          const [dx, dy] = ARROW[e.dir];
          son.fuel = Math.max(son.fuel, 60);
          if (!E.blocked('son', son.x + dx * 0.6, son.y + dy * 0.6)) { son.x += dx * 0.6; son.y += dy * 0.6; }
        }
        if (f % 5 === 0) E.burst(son.x - 2, son.y - 6, '#ffffff', 1);
      }
      // clouds
      for (const e of ents('cloud')) {
        const c = r.cloud[e.id];
        if (c.back > 0 && c.t === null && --c.back === 0) { sail(e); E.say('WHOOSH! The condor blows your cloud back! Puff it again.', 240); continue; }
        if (c.t === null) continue;
        c.t++;
        const k = Math.min(1, c.t / RIDE), from = dock(e, 1 - c.side), to = dock(e, c.side);
        for (const q of c.riders) { q.p.x = q.x + (to[0] - from[0]) * T * k; q.p.y = q.y + (to[1] - from[1]) * T * k; }
        if (k < 1) continue;
        c.t = null; for (const q of c.riders) q.p.ride = false; c.riders = []; park(e); Sound.play('thunk');
        if (c.side === 1 && e.flag) s().flags[e.flag] = true;
        if (c.side === 1 && e.blows && !flag('blown')) { s().flags.blown = true; c.back = 60; }
      }
      // the condor turns a vane back, once
      if (r.spoil > 0 && --r.spoil === 0 && !son.fly) {
        s().flags.spoiled = true; for (const e of ents('vane')) if (e.spoil) r.vane[e.id] = 0;
        Sound.play('swing'); E.say('The condor swoops by and spins your vane back! Puff it again.', 240);
      }
      // gusts: a long warning, then a push. The wind never pushes anyone off an island.
      for (const g of ents('gust')) {
        const u = f % GUST.every, at = GUST.every - GUST.warn;
        if (u === at) { Sound.play('warn'); E.say('The condor flaps! A big gust is coming...', 150); }
        if (u !== 0 || f < GUST.every) continue;
        Sound.play('swing');
        for (const p of [E.dadP, son]) if (!p.fly && !p.ride && !p.zip) { p.kb = { vx: g.dir * 2.2, vy: 0, t: 12 }; p.grab = null; E.burst(p.x, p.y - 8, '#ffffff', 8); }
      }
      // storm feathers
      for (const e of ents('feather')) if (!flag('feather') && (!e.after || flag(e.after))) for (const p of [E.dadP, son]) {
        if (flag('feather') || !near(p, e.col, e.row, 12)) continue;
        s().flags.feather = true; Sound.play('item'); E.burst(cx(e.col), cy(e.row), '#a8b8ff', 20);
        E.say('A storm feather! ' + e.n + ' of 7.', 220);
      }
      // the battle: glide up to him with a feather
      const bo = condor();
      if (bo) {
        if (bo.hp <= 7 && son.fly && son.gliding && !(bo.hitCd > 0) && Math.abs(son.x - bo.x) < 22 && Math.abs(son.y - bo.y + 8) < 30) {
          if (bo.guard) { if (f - bo.clangAt > 120) { bo.clangAt = f; Sound.play('clang'); E.say('Too ruffled! Wait for his lightning to land.', 180); } }
          else {
            E.hurtBoss(bo); ruffle(bo);
            for (const v of ents('vane')) r.vane[v.id] = 0;
            if (bo.state !== 'dead') E.say('A feather is back! ' + bo.hp + ' to go. His wings spun the vane: Dad, aim it again!', 240);
          }
        }
      }
    }

    function prompt() {
      if (!inSky()) return null;
      const son = E.sonP, dad = E.dadP;
      if (E.hasTool('glider') && !son.fly && ents('updraft').some(e => blowing(e) && near(son, e.col, e.row, 14))) return ['Son: HOLD ' + son.actName + ' to glide', '#ffe36e'];
      if (E.hasTool('bellows')) {
        if (ents('vane').some(e => near(dad, e.col, e.row, 24))) return ['Dad: press ' + dad.actName + ' to puff the weather vane', '#ffe36e'];
        for (const e of ents('cloud')) { const c = rt().cloud[e.id]; if (c.t === null && (onDeck(dad, e, dock(e, c.side)) || toDeck(dad, e, e.a) < 40 || toDeck(dad, e, e.b) < 40)) return ['Dad: press ' + dad.actName + ' to puff the cloud', '#ffe36e']; }
      }
      if (ents('eggnest').some(e => flag(e.after) && !flag('eggHome'))) return ['Both stand by the egg and press your action key', '#ffe36e'];
      return null;
    }

    function puff(ctx, x, y, w, h) {
      for (let i = 0; i < 5; i++) sphere(ctx, x + w * (0.15 + i * 0.175), y + h * (i % 2 ? 0.34 : 0.62), w * 0.2, h * 0.28, CLOUD);
      pill(ctx, x + 1, y + h * 0.25, w - 2, h * 0.55, 7, '#eef4ff');
    }
    function draw(ctx, items, f) {
      const r = rt();
      for (const e of ents('lane')) if (blowing(e)) items.push({ y: 1, draw: () => {
        const [dx, dy] = ARROW[e.dir];
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
        e.tiles.forEach(([c, row], i) => { if (i % 3 !== Math.floor(f / 8) % 3) return; const x = cx(c), y = cy(row) + (i % 2 ? 3 : -3); ctx.beginPath(); ctx.moveTo(x - dx * 6, y - dy * 6); ctx.lineTo(x + dx * 6, y + dy * 6); ctx.lineTo(x + dx * 2 - dy * 3, y + dy * 2 - dx * 3); ctx.stroke(); });
      } });
      for (const e of ents('cloud')) {
        const c = r.cloud[e.id], from = dock(e, c.t === null ? c.side : 1 - c.side), to = dock(e, c.side), k = c.t === null ? 0 : Math.min(1, c.t / RIDE);
        items.push({ y: 2, draw: () => {
          const x = (from[0] + (to[0] - from[0]) * k) * T, y = OY + (from[1] + (to[1] - from[1]) * k) * T;
          puff(ctx, x, y, (e.w || 2) * T, (e.h || 3) * T);
          if (e.tied && !flag(e.tied)) { ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x - 5, y + 2); ctx.moveTo(x, y + 40); ctx.lineTo(x - 5, y + 46); ctx.stroke(); }
        } });
      }
      for (const e of ents('updraft')) if (!e.after || flag(e.after)) items.push({ y: 3, draw: () => {
        const x = cx(e.col), y = cy(e.row), on = blowing(e);
        oval(ctx, x, y + 3, 9, 5, on ? 'rgba(160,230,255,0.55)' : 'rgba(90,100,130,0.35)');
        ctx.strokeStyle = on ? '#ffffff' : '#8a90a8'; ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) { const u = on ? ((f + i * 14) % 42) / 42 : i / 3; ctx.beginPath(); ctx.ellipse(x, y + 4 - u * 16, 7 - u * 4, 2.4, 0, u * 6, u * 6 + 4); ctx.stroke(); }
      } });
      for (const e of ents('vane')) items.push({ y: cy(e.row) + 6, draw: () => {
        const x = cx(e.col), y = cy(e.row), [dx, dy] = ARROW[e.dirs[r.vane[e.id]]];
        shadow(ctx, x, y + 8, 10); rect(ctx, x - 1.5, y - 6, 3, 14, ['#c58a52', '#9a6234', '#64391a', '#2b1d14']);
        ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - dx * 8, y - 9 - dy * 8); ctx.lineTo(x + dx * 6, y - 9 + dy * 6); ctx.stroke();
        poly(ctx, [[x + dx * 11, y - 9 + dy * 11], [x + dx * 4 - dy * 5, y - 9 + dy * 4 - dx * 5], [x + dx * 4 + dy * 5, y - 9 + dy * 4 + dx * 5]], '#ffd34d');
      } });
      for (const e of ents('perch')) items.push({ y: cy(e.row) + 6, draw: () => birdArt(ctx, cx(e.col), cy(e.row) + 10, 0.7, f, { calm: e.calm }) });
      for (const e of ents('feather')) if (!flag('feather') && (!e.after || flag(e.after))) items.push({ y: cy(e.row) + 4, draw: () => {
        const x = cx(e.col), y = cy(e.row) + Math.sin(f / 14) * 2; glow(ctx, x, y, 13, '150,170,255', 0.6); feather(ctx, x, y, 1.1);
      } });
      for (const e of ents('eggnest')) items.push({ y: cy(e.row) + 10, draw: () => {
        if (flag(e.after)) nestArt(ctx, cx(e.col), cy(e.row) + 14, true, f);
        if (flag(e.after)) birdArt(ctx, cx(e.col) + 46, cy(e.row) + 20, 0.9, f, { calm: true });
        if (flag('eggHome')) { sphere(ctx, cx(e.col), cy(e.row) - 10, 4, 4, ['#d0d4e0', '#9a9eb8', '#6a6e88', '#2b1d14']); crystal(ctx, cx(e.col) - 24, cy(e.row), f); }
      } });
    }
    // Over the top of everybody: the condor's shadow passing by, and the streaks that warn of a gust.
    function drawOver(ctx) {
      const f = E.f();
      for (const e of ents('shadow')) {
        const u = f % 700;
        if (u > 220) continue;
        const x = -60 + u * 2, y = 50 + (Math.floor(f / 700) % 2) * 60, dark = 'rgba(20,16,50,0.28)';
        oval(ctx, x, y, 42, 7, dark); oval(ctx, x, y, 9, 17, dark);
        for (const d of [-1, 1]) for (let i = 0; i < 4; i++) oval(ctx, x + d * 42, y - 6 + i * 4, 9, 1.6, dark);
      }
      for (const g of ents('gust')) {
        const u = f % GUST.every;
        if (u < GUST.every - GUST.warn || u % 30 < 10) continue;
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2;
        for (let i = 0; i < 12; i++) { const x = ((i * 67 + f * 3 * g.dir) % 320 + 320) % 320, y = 20 + (i * 41) % 140; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y); ctx.stroke(); }
        const ax = g.dir > 0 ? 24 : 296;
        poly(ctx, [[ax + g.dir * 12, 90], [ax - g.dir * 4, 80], [ax - g.dir * 4, 100]], '#ff5a64');
      }
    }
    // The glide gauge, on the back wall.
    function drawGauge(ctx) {
      if (!inSky() || !E.hasTool('glider') || !E.sonP.gliding) return;
      const k = Math.max(0, Math.min(1, E.sonP.fuel / GLIDE));
      panel(ctx, 210, 3, 46, 12, k < 0.25 ? '#e0605c' : '#8fd8ff'); feather(ctx, 217, 9, 0.7);
      pill(ctx, 224, 7, 28, 4, 2, '#2b1d14'); if (k > 0) pill(ctx, 224, 7, 28 * k, 4, 2, k < 0.25 ? '#ff6a5a' : '#bff0ff');
    }
    // A glider over the son's head while he is in the air.
    function wing(ctx, x, y) {
      poly(ctx, [[x - 17, y - 24], [x, y - 33], [x + 17, y - 24], [x, y - 28]], '#14142a');
      poly(ctx, [[x - 15, y - 24.6], [x, y - 31.6], [x + 15, y - 24.6], [x, y - 28.6]], '#ff9a5a');
      ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 0.7; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 12, y - 25); ctx.lineTo(x + d * 3, y - 13); ctx.stroke(); }
    }

    return { enter, act, update, prompt, draw, drawOver, drawGauge, wing, state: () => ({ vane: Object.assign({}, rt().vane), cloud: Object.fromEntries(Object.entries(rt().cloud).map(([k, c]) => [k, { side: c.side, moving: c.t !== null || c.back > 0 }])) }) };
  }
  return { make, condorArt, birdArt, balloonArt, nestArt, cargoArt, feather, GLIDE };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Sky;
