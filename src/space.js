// The new things of Chapter Five. adventure.js owns the players and the room; this file owns the rules and pictures of:
//   pot      a cheese pot that fills the son's jetpack
//   jetpack  the son HOLDS his action key to fly over chasms and up onto high ledges (tile H)
//   part, rocket   carry rocket pieces (and then stinky cheese) to the rocket
//   cblock   floating cheese: the son flies into it, then Dad lassos it into a bridge
//   swing    a swinging lift that is only still (and safe to land on) while Dad holds it with the lasso
//   flip     a star switch the son presses by reaching it
//   owl      the boss: flip his eye patch from the air, then lasso his rocket. After a hit he hides in a
//            bubble until his next rockets land, and he gets angrier as his hearts run out
// Nothing here can be spoiled for good: an empty jetpack floats the son back to where he took off.
const Space = (() => {
  const T = 16, OY = 2;
  const FUEL = 420, REACH = 120;                 // 7 seconds of flying; how far the lasso goes
  const cx = c => c * T + 8, cy = r => OY + r * T + 8;
  const CHEESE = ['#fff6a8', '#ffd23e', '#c9901a', '#2b1d14'];
  const METAL = ['#e8eef8', '#a8b4c8', '#66708a', '#2b1d14'];
  const MOUSE_FUR = ['#e0e0ea', '#b4b4c4', '#80809a', '#2b1d14'];
  const OWL = ['#b890e0', '#7a50a8', '#4c2e70', '#2b1d14'];

  function star(ctx, x, y, r, color) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    poly(ctx, pts, color);
  }
  function cheeseArt(ctx, x, y, w, h) {
    rect(ctx, x - w / 2, y - h / 2, w, h, CHEESE);
    for (const [dx, dy, r] of [[-0.25, -0.1, 0.11], [0.2, 0.2, 0.08], [0.25, -0.22, 0.06]]) oval(ctx, x + dx * w, y + dy * h, r * w, r * w * 0.8, '#c9901a');
  }
  function wingArt(ctx, x, y, side) { poly(ctx, [[x, y - 9], [x + side * 9, y + 6], [x, y + 5]], '#2b1d14'); poly(ctx, [[x, y - 7], [x + side * 7, y + 5], [x, y + 4]], '#ffd23e'); }
  // One rocket piece, centred on x, y.
  function partArt(ctx, kind, x, y) {
    if (typeof Sky !== 'undefined' && Sky.cargoArt(ctx, kind, x, y)) return;
    if (kind === 'nose') { poly(ctx, [[x - 7, y + 5], [x, y - 8], [x + 7, y + 5]], '#2b1d14'); poly(ctx, [[x - 5.6, y + 4], [x, y - 6.4], [x + 5.6, y + 4]], '#ffb020'); }
    else if (kind === 'engine') { rect(ctx, x - 7, y - 6, 14, 9, METAL); poly(ctx, [[x - 6, y + 2], [x + 6, y + 2], [x + 8, y + 7], [x - 8, y + 7]], '#66708a'); }
    else if (kind === 'wingL') wingArt(ctx, x + 4, y, -1);
    else if (kind === 'wingR') wingArt(ctx, x - 4, y, 1);
    else cheeseArt(ctx, x, y, 12, 10);
  }
  // The family's cheese rocket, standing with its bottom middle at x, y. have = which pieces are on.
  function rocketArt(ctx, x, y, have, t) {
    shadow(ctx, x, y, 34);
    if (!have('nose') || !have('engine') || !have('wingL') || !have('wingR')) {       // the frame still to be filled
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; ctx.strokeRect(x - 9, y - 38, 18, 30);
    }
    if (have('wingL')) wingArt(ctx, x - 8, y - 10, -1);
    if (have('wingR')) wingArt(ctx, x + 8, y - 10, 1);
    cheeseArt(ctx, x, y - 23, 20, 32);
    oval(ctx, x, y - 28, 5.5, 5.5, '#2b1d14'); oval(ctx, x, y - 28, 4.2, 4.2, '#9fdcff');
    if (have('nose')) { poly(ctx, [[x - 11, y - 38], [x, y - 56], [x + 11, y - 38]], '#2b1d14'); poly(ctx, [[x - 9.4, y - 39], [x, y - 54], [x + 9.4, y - 39]], '#ffb020'); }
    if (have('engine')) { rect(ctx, x - 7, y - 8, 14, 5, METAL); poly(ctx, [[x - 6, y - 3], [x + 6, y - 3], [x + 8, y + 1], [x - 8, y + 1]], '#66708a'); }
    if (t % 90 < 30) star(ctx, x + 14, y - 44, 2.5, '#fffbe0');
  }
  function mouseArt(ctx, x, y, look, t) {
    shadow(ctx, x, y, 12);
    const suit = look === 'brie' ? ['#ffc8e0', '#f07ab0', '#a83a74', '#2b1d14'] : ['#ffffff', '#dfe8f4', '#98a8c4', '#2b1d14'];
    ctx.strokeStyle = '#80809a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 4, y - 4); ctx.quadraticCurveTo(x + 12, y - 2, x + 11, y - 10 - Math.sin(t / 20) * 2); ctx.stroke();
    rect(ctx, x - 5, y - 11, 10, 10, suit);
    for (const d of [-1, 1]) { sphere(ctx, x + d * 6, y - 21, 3.6, 3.6, MOUSE_FUR); oval(ctx, x + d * 6, y - 21, 1.8, 1.8, '#ffb0c0'); }
    sphere(ctx, x, y - 16, 5.5, 5, MOUSE_FUR); eyes(ctx, x, y - 17); oval(ctx, x, y - 14, 1.2, 0.9, '#ff7a9a');
    ctx.strokeStyle = 'rgba(190,230,255,0.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y - 17, 10, 0, 6.3); ctx.stroke();   // the space helmet
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x - 6, y - 23, 3, 1.2);
  }
  // The owl in his big rocket. Stunned = the patch is over his good eye and the rocket wobbles.
  function owlArt(ctx, x, y, t, stunned, jump, flash, guard) {
    const wob = stunned ? Math.sin(t / 3) * 2 : Math.sin(t / 22);
    const bx = x + (stunned ? wob : 0), by = y - 8 + (stunned ? 0 : wob);
    shadow(ctx, x, y + 2, 34);
    for (let i = 0; i < 3; i++) oval(ctx, bx - 8 + i * 8, by + 6 + (t + i * 4) % 8 / 2, 3, 4, i % 2 ? '#ffb020' : '#fff2a0');
    wingArt(ctx, bx - 13, by - 4, -1); wingArt(ctx, bx + 13, by - 4, 1);
    sphere(ctx, bx, by - 17, 15, 21, flash ? CHEESE : ['#c8d0e8', '#8890b8', '#565c80', '#2b1d14']);
    poly(ctx, [[bx - 9, by - 34], [bx, by - 48], [bx + 9, by - 34]], '#e0484a');
    oval(ctx, bx, by - 19, 11, 11, '#2b1d14'); oval(ctx, bx, by - 19, 9.6, 9.6, '#1a2148');
    sphere(ctx, bx, by - 17, 7.5, 7.5, OWL);
    for (const d of [-1, 1]) { poly(ctx, [[bx + d * 7, by - 27], [bx + d * 2, by - 23], [bx + d * 7, by - 20]], '#4c2e70'); oval(ctx, bx + d * 3, by - 19, 2.8, 2.8, '#fff2a0'); oval(ctx, bx + d * 3, by - 19, 1.2, 1.4, '#2b1d14'); }
    poly(ctx, [[bx - 1.6, by - 16], [bx + 1.6, by - 16], [bx, by - 13]], '#ffb020');
    const eye = stunned ? 1 : -1;                                                 // the patch: on one eye, or flipped onto the good one
    ctx.strokeStyle = '#111111'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(bx - 7.5, by - 23); ctx.lineTo(bx + 7.5, by - 23 + eye); ctx.stroke();
    oval(ctx, bx + eye * 3, by - 19, 3.2, 3.2, '#111111');
    if (guard) {                                                                  // his bubble: dodge his rockets first
      ctx.fillStyle = 'rgba(150,215,255,0.16)'; ctx.strokeStyle = 'rgba(190,230,255,0.85)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(bx, by - 20, 27 + Math.sin(t / 8), 0, 6.3); ctx.fill(); ctx.stroke();
    }
    if (stunned) for (let i = 0; i < 3; i++) star(ctx, bx + Math.cos(t / 12 + i * 2.1) * 16, by - 44 + Math.sin(t / 12 + i * 2.1) * 4, 3, '#ffe36e');
  }
  // A little rocket on its way to a red circle.
  function missileArt(ctx, x, y) { sphere(ctx, x, y, 3, 5, ['#ff9a9a', '#e0484a', '#9a1f24', '#2b1d14']); flame(ctx, x, y - 7); }
  function flame(ctx, x, y) { oval(ctx, x, y, 2, 3.4, '#ffb020'); oval(ctx, x, y + 0.6, 1, 1.8, '#fff2a0'); }

  function make(E) {
    const room = () => E.room(), rt = () => E.rt(), s = () => E.s();
    const ents = t => room().ents.filter(e => e.t === t);
    const flag = k => !!s().flags[k];
    const feetTile = p => [Math.floor(p.x / T), Math.floor((p.y - 3 - OY) / T)];
    const tileAt = p => { const [c, r] = feetTile(p); return (rt().grid[r] || [])[c]; };
    const touching = p => [[-4, -6], [3.9, -6], [-4, -0.1], [3.9, -0.1]].some(([dx, dy]) => (rt().grid[Math.floor((p.y + dy - OY) / T)] || [])[Math.floor((p.x + dx) / T)] === 'H');
    const inSpace = () => room().theme === 'moon';
    const canFly = () => E.hasTool('jetpack') && inSpace();
    const holding = p => p.act.some(k => E.keys()[k]);

    function enter() {
      const r = rt(), son = E.sonP;
      r.cheese = {}; r.lift = null; r.rope = null;
      for (const e of ents('cblock')) r.cheese[e.id] = { t: flag(e.id + '_loose') || e.loose ? 1 : 0 };
      for (const e of ents('swing')) setLift(e, false);
      for (const e of ents('cblock')) if (flag(e.id)) lay(e);
      son.fly = false; son.drift = null; son.fuel = FUEL; son.ground = [son.x, son.y];
    }
    function setLift(e, held) { for (const [c, r] of e.tiles) rt().grid[r][c] = held ? 'H' : 'C'; }
    function lay(e) { for (const [c, r] of e.tiles) rt().grid[r][c] = 'b'; }

    // Is this tile no barrier (or a barrier) for this person? undefined = the usual rules.
    function solid(ch, who) {
      const son = E.sonP;
      if (ch === 'H') return !(who === 'son' && (son.fly || touching(son)));
      if (ch === 'C' && who === 'son' && son.fly) return false;
      return undefined;
    }
    // Float gently back to the last bit of plain floor.
    function float(msg) {
      const p = E.sonP;
      p.fly = false; p.drift = { x0: p.x, y0: p.y, x1: p.ground[0], y1: p.ground[1], t: 0 };
      if (msg) E.say(msg, 220);
    }
    // The jetpack stops. If that is over a chasm, he floats back.
    function land(msg) {
      const p = E.sonP;
      p.fly = false;
      if (!E.blocked('son', p.x, p.y)) { if (msg) E.say(msg, 220); return; }
      const [c, r] = feetTile(p), x = cx(c), y = OY + r * T + 11;          // only clipping an edge: step onto this tile
      if (tileAt(p) !== 'C') {
        const old = [p.x, p.y]; p.x = x; p.y = y;
        if (!E.blocked('son', x, y)) { if (msg) E.say(msg, 220); return; }
        p.x = old[0]; p.y = old[1];
      }
      float(msg || 'Wheee... floating back. Keep holding ' + p.actName + ' to stay up!');
    }

    // The son's action key with nothing else to do: take off. Returns true if it did something.
    function fly(p) {
      if (p !== E.sonP || !canFly()) return false;
      if (p.drift) return true;
      if (p.fuel <= 0) {
        if (tileAt(p) === 'H') float('Out of cheese! Floating back down.');
        else E.say('Out of cheese! Walk to a cheese pot to fill up.', 200);
        return true;
      }
      p.fly = true; Sound.play('throw');
      return true;
    }

    const dist = (p, x, y) => Math.hypot(p.x - x, p.y - 8 - y);
    function throwRope(x, y) { rt().rope = { x, y, t: 20 }; Sound.play('hook'); }
    // Dad's action key: the lasso. Returns true if it did something.
    function act(p) {
      if (p !== E.dadP || !E.hasTool('lasso')) return false;
      const bo = rt().boss;
      if (bo && bo.kind === 'owl' && bo.state !== 'dead' && dist(p, bo.x, bo.y - 14) < REACH) {
        if (bo.state !== 'stun') { E.say('His rocket is too steady! Son: fly up and flip his eye patch first.', 200); return true; }
        if (bo.hitCd > 0) return true;
        throwRope(bo.x, bo.y - 20); E.hurtBoss(bo);
        if (bo.state !== 'dead') anger(bo);
        return true;
      }
      for (const e of ents('cblock')) {
        if (flag(e.id)) continue;
        const c = rt().cheese[e.id];
        if (c.t >= 1 && dist(p, cx(e.drop[0]), cy(e.drop[1])) < 56) {
          throwRope(cx(e.drop[0]), cy(e.drop[1])); s().flags[e.id] = true; lay(e); E.repaint(); Sound.play('solved');
          for (const [col, row] of e.tiles) E.burst(cx(col), cy(row), '#ffe36e', 3);
          E.say(e.msg, 240); return true;
        }
        if (c.t === 0 && dist(p, cx(e.col), cy(e.row)) < 64) { E.say('Too high and stuck fast! Son: fly into it to knock it loose.', 200); return true; }
      }
      for (const e of ents('swing')) {
        const [c, r] = e.tiles[0];
        if (ents('flip').every(x => x.on !== e.id || flag(x.id))) continue;       // its switch is done: leave ACTION for other jobs
        if (dist(p, cx(c) + 8, cy(r) + 8) < REACH) {
          rt().lift = e.id; setLift(e, true); Sound.play('hook');
          if (!flag('liftHint')) { s().flags.liftHint = true; E.say('Got it! Keep HOLDING ' + p.actName + '. Son: fly over to the switch!', 260); }
          return true;
        }
      }
      return false;
    }

    // A hit owl pops into a bubble and fires straight away. He is faster for every three hearts he has lost.
    function anger(bo) {
      bo.state = 'walk'; bo.cd = 45; bo.guard = true;
      if (bo.hp === 6) { bo.speed = 0.6; E.say('Six hearts left! The owl is cross. He flies faster now!', 220); }
      if (bo.hp === 3) { bo.speed = 0.85; E.say('Three hearts left! Now he throws TWO rockets at once!', 220); }
    }

    function update() {
      const r = rt(), son = E.sonP, dad = E.dadP, f = E.f();
      if (r.rope && --r.rope.t <= 0) r.rope = null;
      // the lift is held only while Dad holds the key
      if (r.lift) {
        const e = ents('swing').find(x => x.id === r.lift);
        if (!holding(dad)) { r.lift = null; setLift(e, false); }
      }
      // the jetpack
      if (son.drift) {
        const d = son.drift, k = Math.min(1, ++d.t / 45);
        son.x = d.x0 + (d.x1 - d.x0) * k; son.y = d.y0 + (d.y1 - d.y0) * k;
        if (k >= 1) son.drift = null;
      } else if (son.fly) {
        son.fuel--;
        if (f % 4 === 0) E.burst(son.x - 3, son.y - 8, '#ffd23e', 1);
        if (son.fuel <= 0) land(son.gliding ? 'The wind ran out! Start again from the swirl.' : 'Out of cheese! Walk to a cheese pot to fill up.');
        else if (!holding(son)) land();
      } else if (tileAt(son) === 'C' && !son.zip && !son.ride) float();                  // the lift was let go from under him
      else if ('.,b'.includes(tileAt(son)) && !E.blocked('son', son.x, son.y) && !son.zip && !(son.kb && son.kb.t > 0)) son.ground = [son.x, son.y];
      for (const e of ents('pot')) if (son.fuel < FUEL && Math.hypot(son.x - cx(e.col), son.y - 3 - cy(e.row)) < 14 && E.hasTool('jetpack')) {
        son.fuel = FUEL; Sound.play('item'); E.burst(cx(e.col), cy(e.row) - 6, '#ffd23e', 12);
      }
      // floating cheese
      for (const e of ents('cblock')) {
        const c = r.cheese[e.id];
        if (c.t > 0 && c.t < 1) c.t = Math.min(1, c.t + 0.025);
        else if (c.t === 0 && son.fly && dist(son, cx(e.col), cy(e.row)) < 16) {
          c.t = 0.025; s().flags[e.id + '_loose'] = true; Sound.play('bonk'); E.burst(cx(e.col), cy(e.row), '#ffe36e', 16);
          E.say('BONK! It drops by Dad\'s side. Dad: walk up to it and lasso!', 220);
        }
      }
      // star switches
      for (const e of ents('flip')) if (!flag(e.id) && (!e.on || r.lift === e.on) && Math.hypot(son.x - cx(e.col), son.y - 3 - cy(e.row)) < 11) {
        s().flags[e.id] = true; Sound.play('solved'); E.burst(cx(e.col), cy(e.row), '#ffe36e', 24); E.say(e.msg, 220);
      }
      // rocket pieces
      for (const p of [dad, son]) {
        if (s().cargo[p.who]) continue;
        for (const e of ents('part')) if (!flag('got_' + e.id) && (!e.hidden || flag(e.hidden)) && Math.hypot(p.x - cx(e.col), p.y - 3 - cy(e.row)) < 11) {
          if (e.who !== p.who) { if (f % 90 === 0) E.say(e.who === 'dad' ? 'Too heavy! That one is for Dad.' : 'Too fiddly for big hands! That one is for Son.', 120); continue; }
          s().flags['got_' + e.id] = true; s().cargo[p.who] = { id: e.id, part: e.part }; Sound.play('item'); E.say(p.name + ' picked up ' + e.name + '. Take it to the ' + (e.goal || 'rocket') + '!', 200); break;
        }
      }
      for (const e of ents('rocket')) for (const p of [dad, son]) {
        const c = s().cargo[p.who];
        if (!c || !e.needs.includes(c.id) || Math.abs(p.x - cx(e.col) - 8) > 30 || Math.abs(p.y - (OY + (e.row + 3) * T)) > 30) continue;
        s().flags['in_' + c.id] = true; s().cargo[p.who] = null; Sound.play('thunk'); E.burst(cx(e.col) + 8, cy(e.row) + 8, '#ffe36e', 20);
        if (e.needs.every(k => flag('in_' + k))) { Sound.play('solved'); E.say(e.done, 300); }
        else E.say('Clunk! In it goes.', 120);
      }
      // the owl: fly up to his window to flip the patch
      const bo = r.boss;
      if (bo && bo.kind === 'owl' && bo.state !== 'dead' && bo.state !== 'stun' && !(bo.hitCd > 0) && son.fly && Math.abs(son.x - bo.x) < 20 && Math.abs(son.y - bo.y + 8) < 30) {
        if (bo.guard) { if (f - bo.clangAt > 120) { bo.clangAt = f; Sound.play('clang'); E.say('Boing! He is in a bubble. Wait for his rockets to land, then flip!', 180); } return; }
        bo.state = 'stun'; bo.stunT = 420; bo.flash = 10; Sound.play('bonk'); E.burst(bo.x, bo.y - 26, '#fffbe0', 18);
        E.say('FLIP! He can\'t see a thing! Dad, lasso the rocket now!', 260);
      }
    }

    const solidRects = () => ents('rocket').map(e => ({ x: e.col * T + 3, y: OY + (e.row + 2) * T, w: 26, h: 12 }));

    function prompt() {
      const son = E.sonP, dad = E.dadP;
      if (canFly() && son.fuel <= 0) return ['Out of cheese! Walk onto a cheese pot to fill up', '#ffe36e'];
      if (E.hasTool('lasso')) {
        for (const e of ents('cblock')) if (!flag(e.id) && rt().cheese[e.id].t >= 1 && dist(dad, cx(e.drop[0]), cy(e.drop[1])) < 56) return ['Dad: press ' + dad.actName + ' to lasso the cheese', '#ffe36e'];
        for (const e of ents('swing')) if (!flag('liftHint') && dist(dad, cx(e.tiles[0][0]) + 8, cy(e.tiles[0][1]) + 8) < REACH) return ['Dad: HOLD ' + dad.actName + ' to lasso the lift', '#ffe36e'];
      }
      return null;
    }

    // Things on the floor and in the air. items are drawn back to front.
    function draw(ctx, items, f) {
      const r = rt(), held = r.lift;
      for (const e of ents('pot')) items.push({ y: OY + e.row * T + 8, draw: () => {
        const x = cx(e.col), y = cy(e.row);
        shadow(ctx, x, y + 7, 14); rect(ctx, x - 7, y - 1, 14, 9, METAL); oval(ctx, x, y - 1, 7, 3, '#2b1d14'); oval(ctx, x, y - 1.4, 5.6, 2.2, '#ffd23e');
        if (f % 50 < 30) star(ctx, x + 6, y - 6, 2.2, '#fffbe0');
      } });
      for (const e of ents('swing')) {
        const xs = e.tiles.map(t => t[0]), ys = e.tiles.map(t => t[1]);
        const x = Math.min(...xs) * T, y = OY + Math.min(...ys) * T, w = (Math.max(...xs) - Math.min(...xs) + 1) * T, h = (Math.max(...ys) - Math.min(...ys) + 1) * T;
        items.push({ y: 1, draw: () => {
          const sway = held === e.id ? 0 : Math.sin(f / 28) * 7;
          ctx.strokeStyle = '#c9a866'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 2 + sway * 0.3, y - 12); ctx.lineTo(x + 2 + sway, y + 2); ctx.moveTo(x + w - 2 + sway * 0.3, y - 12); ctx.lineTo(x + w - 2 + sway, y + 2); ctx.stroke();
          ctx.globalAlpha = held === e.id ? 1 : 0.7; rect(ctx, x + sway, y, w, h, METAL); ctx.globalAlpha = 1;
          if (held === e.id) star(ctx, x + 3, y + 3, 3, '#ffe36e');
        } });
      }
      for (const e of ents('flip')) items.push({ y: 2, draw: () => {
        const sway = e.on && held !== e.on ? Math.sin(f / 28) * 7 : 0, x = cx(e.col) + sway, y = cy(e.row), on = flag(e.id);
        glow(ctx, x, y, 12, on ? '120,255,150' : '255,230,120', 0.5); oval(ctx, x, y, 7, 7, '#2b1d14'); oval(ctx, x, y, 5.8, 5.8, on ? '#3fd06a' : '#1a2148'); star(ctx, x, y, 4.6, on ? '#d8ffd8' : '#ffe36e');
      } });
      for (const e of ents('cblock')) if (!flag(e.id)) items.push({ y: 998, draw: () => {
        const k = r.cheese[e.id].t, ax = cx(e.col), ay = cy(e.row), bx = cx(e.drop[0]), by = cy(e.drop[1]);
        const x = ax + (bx - ax) * k, y = ay + (by - ay) * k - Math.sin(k * Math.PI) * 14 + (k === 0 ? Math.sin(f / 20) * 1.5 : 0);
        shadow(ctx, x, y + (k === 0 ? 14 : 8), 14); cheeseArt(ctx, x, y, 15, 12);
        if (f % 40 < 26) star(ctx, x + 9, y - 8, 3, '#fffbe0');
      } });
      for (const e of ents('rocket')) items.push({ y: OY + (e.row + 3) * T - 4, draw: () => {
        const x = cx(e.col) + 8, y = OY + (e.row + 3) * T - 4, have = k => e.built || flag('in_' + k);
        if (e.look === 'balloon') Sky.balloonArt(ctx, x, y, have, f);
        else if (e.look === 'nest') Sky.nestArt(ctx, x, y, have('egg'), f);
        else rocketArt(ctx, x, y, have, f);
      } });
      for (const e of ents('part')) if (!flag('got_' + e.id) && (!e.hidden || flag(e.hidden))) items.push({ y: cy(e.row) + 4, draw: () => {
        const x = cx(e.col), y = cy(e.row) + Math.sin(f / 14 + e.col) * 1.2; shadow(ctx, x, y + 8, 12); partArt(ctx, e.part, x, y);
        if (f % 50 < 30) star(ctx, x + 7, y - 8, 2.4, '#fffbe0');
      } });
    }
    // Carried pieces and the lasso rope, over the top of everybody.
    function drawOver(ctx) {
      const r = rt(), dad = E.dadP;
      for (const p of [dad, E.sonP]) { const c = s().cargo[p.who]; if (c) partArt(ctx, c.part, p.x, p.y - 34); }
      let to = r.rope ? [r.rope.x, r.rope.y] : null;
      if (r.lift) { const e = ents('swing').find(x => x.id === r.lift); to = [cx(e.tiles[0][0]) + 8, cy(e.tiles[0][1]) + 8]; }
      if (!to) return;
      ctx.strokeStyle = '#ffe36e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(dad.x, dad.y - 12);
      ctx.quadraticCurveTo((dad.x + to[0]) / 2, Math.min(dad.y - 12, to[1]) - 18, to[0], to[1]); ctx.stroke();
      star(ctx, to[0], to[1], 4, '#fffbe0'); glow(ctx, to[0], to[1], 10, '255,230,120', 0.6);
    }
    // The fuel gauge, on the back wall.
    function drawGauge(ctx) {
      if (!canFly()) return;
      const k = Math.max(0, E.sonP.fuel / FUEL);
      panel(ctx, 210, 3, 46, 12, k < 0.25 ? '#e0605c' : '#c9a45c'); cheeseArt(ctx, 217, 9, 8, 7);
      pill(ctx, 224, 7, 28, 4, 2, '#2b1d14'); if (k > 0) pill(ctx, 224, 7, 28 * k, 4, 2, k < 0.25 ? '#ff6a5a' : '#ffd23e');
    }

    return { enter, solid, fly, act, update, solidRects, prompt, draw, drawOver, drawGauge };
  }
  return { make, mouseArt, owlArt, missileArt, partArt, cheeseArt, FUEL };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Space;
