// Plays Chapter Six (the sky) from the first room to the condor with the real engine (no browser: the drawing calls do nothing).
// The walkers only ever take steps the game's own collision allows, so a passing run means the chapter can be finished.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load() {
  const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {}, width: 40 }), set: (t, k, v) => { t[k] = v; return true; } });
  const canvas = () => ({ width: 320, height: 180, getContext: () => ctx });
  const store = {};
  const box = vm.createContext({
    document: { getElementById: canvas, createElement: canvas, addEventListener() {} },
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    performance: { now: () => 0 }, requestAnimationFrame() {}, Math,
  });
  for (const f of ['art', 'scenery', 'sound', 'save', 'options', 'shop', 'stages', 'map', 'pause', 'chapter1', 'chapter2', 'chapter3', 'chapter4', 'chests', 'scarabs', 'chapter5', 'chapter6', 'chapter7', 'puzzles', 'space', 'sky', 'cave', 'adventure', 'sled']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), box, { filename: f + '.js' });
  }
  return vm.runInContext('({ Adventure, Sled, Stages, Chapter1, Save, Puzzles, Scarabs })', box);
}

const DAD = 'ShiftRight', SON = 'KeyE', MOOD = 'Enter';
const OY = 2, T = 16;

function game(stageId, extra) {
  const { Adventure, Stages, Save, Puzzles } = load();
  const done = { completed: false, finished: null, got: [] };
  Adventure.hooks.onComplete = () => { done.completed = true; };
  Adventure.hooks.onFinish = id => { done.finished = id; };
  Adventure.hooks.onCollect = id => { done.got.push(id); };
  Adventure.hooks.onGrant = (kind, id) => { done.got.push(id); };
  Adventure.start(stageId, false, false, { tools: [...Stages.byId(stageId).grants.tools, ...(extra || [])], helped: [], collectibles: [], quests: [], scarabs: [] });
  const d = Adventure._debug;
  d.step(1);
  const at = who => d.state()[who];

  function walk(who, c, r) {
    d.killEnemies();
    const goal = [c * T + 8, OY + r * T + 11], start = at(who), room = d.state().room;
    const seen = new Map([[start.join(), null]]), queue = [start];
    let end = null;
    while (queue.length && !end) {
      const p = queue.shift();
      if (Math.abs(p[0] - goal[0]) <= 4 && Math.abs(p[1] - goal[1]) <= 4) { end = p; break; }
      for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
        const n = [p[0] + dx, p[1] + dy];
        if (!seen.has(n.join()) && !d.blocked(who, ...n) && !d.blocked(who, p[0] + dx / 2, p[1] + dy / 2)) { seen.set(n.join(), p); queue.push(n); }
      }
    }
    if (!end) return false;
    const way = [];
    for (let p = end; p; p = seen.get(p.join())) way.unshift(p);
    for (const p of way) { d.put(who, ...p); d.step(1); if (d.state().room !== room || d.state().mode !== 'play') break; }
    return true;
  }
  const where = () => ' in room ' + d.state().room + ' (' + d.state().toast + ')';
  const go = (who, c, r) => assert.ok(walk(who, c, r), who + ' can reach ' + c + ',' + r + where());
  const cant = (who, c, r) => assert.equal(walk(who, c, r), false, who + ' must not reach ' + c + ',' + r + where());
  const press = code => { d.key(code); d.step(60); };
  const talk = code => { d.key(code); for (let i = 0; i < 8 && d.state().mode === 'talk'; i++) d.key(code); d.step(2); };
  const flag = k => assert.ok(d.state().flags[k], k + ' happened' + where());
  const mood = m => { if (d.state().hammer !== m) d.key(MOOD); assert.equal(d.state().hammer, m); };
  const both = (c, r, r2) => { go('dad', c, r); go('son', c, r2 === undefined ? r : r2); d.step(3); };
  const inRoom = id => assert.equal(d.state().room, id);
  const scoop = (c, r) => { go('son', c, r); d.key(SON); d.step(2); assert.equal(d.state().ammo, 5, 'scooped' + where()); };
  // press until something is true (turning things round, aiming a beam)
  const until = (code, done_, n) => { for (let i = 0; i < (n || 4) && !done_(); i++) press(code); assert.ok(done_(), code + ' got there' + where()); };
  const has = k => !!d.state().flags[k];
  return { d, done, at, go, cant, press, talk, flag, mood, both, inRoom, scoop, until, has, Save, Puzzles };
}



const run = (g, n) => g.d.step(n);
const sky = g => g.d.state().sky;
// The son holds his key on a swirl, and the test steers him to a spot, then he lets go.
function glide(g, from, to) {
  g.go('son', ...from); g.d.key(SON); g.d.hold(SON, true); g.d.step(1);
  assert.ok(g.d.state().fly, 'gliding from ' + from + ' (' + g.d.state().toast + ')');
  for (let c = from[0], r = from[1]; c !== to[0] || r !== to[1];) {
    if (c !== to[0]) c += Math.sign(to[0] - c); else r += Math.sign(to[1] - r);
    assert.ok(g.d.state().fly, 'still in the air at ' + c + ',' + r + ' (' + g.d.state().toast + ')');
    g.d.put('son', c * T + 8, OY + r * T + 11); g.d.step(6);
  }
  g.d.hold(SON, false); g.d.step(2);
}
const puff = g => { g.d.key(DAD); g.d.step(2); };
const ferry = (g) => { puff(g); g.d.step(110); };
const end = (g) => { g.both(18, 5, 6); assert.equal(g.d.state().mode, 'complete', g.d.state().toast); };

test('stage 37: build the balloon and find the first feather', () => {
  const g = game(37);
  g.go('dad', 6, 4); g.talk(DAD); g.flag('mission');
  g.go('dad', 14, 8); g.press(DAD); g.go('dad', 17, 9); run(g, 2); g.flag('got_basket'); g.go('dad', 9, 6); run(g, 2); g.flag('in_basket');
  g.go('son', 3, 3); g.press(SON); g.flag('silkDug');
  g.go('son', 5, 3); run(g, 2); g.go('son', 9, 6); run(g, 2); g.flag('in_silk');
  g.cant('dad', 17, 1);
  g.go('son', 17, 1); run(g, 2); g.flag('got_ember'); g.go('son', 9, 6); run(g, 2); g.flag('in_ember');
  g.go('son', 11, 8); run(g, 2); g.flag('feather');
  end(g);
});

test('stage 38: light the lamps and pull the anchor together', () => {
  const g = game(38);
  g.cant('dad', 18, 5);
  g.go('dad', 6, 3); g.press(DAD); g.flag('fireA');
  g.go('dad', 13, 7); g.press(DAD); g.flag('fireB');
  g.go('dad', 14, 4); g.go('son', 14, 6); g.d.key(DAD); g.d.key(SON); g.d.step(2); g.flag('anchor');
  g.go('son', 3, 8); run(g, 2); g.flag('feather');
  end(g);
});

test('stage 39: pick up the glider and the bellows and try both', () => {
  const g = game(39);
  g.go('son', 4, 7); run(g, 3); g.go('dad', 4, 3); run(g, 3);
  assert.ok(g.d.state().inv.tools.includes('glider') && g.d.state().inv.tools.includes('bellows'));
  g.cant('son', 11, 1); g.cant('dad', 18, 5);
  glide(g, [7, 2], [11, 1]); g.flag('tryGlide'); run(g, 60);
  glide(g, [10, 2], [7, 2]); run(g, 60);                           // and back again
  g.go('dad', 8, 5); ferry(g); g.flag('tryPuff');
  assert.ok(g.at('dad')[0] > 11 * T, 'the cloud carried Dad over');
  g.go('dad', 14, 5); ferry(g); g.go('son', 8, 5); ferry(g);      // Dad sends it back for the son
  g.go('son', 16, 8); run(g, 2); g.flag('feather');
  end(g);
});

test('a glide that runs out floats the son back, and he can try again', () => {
  const g = game(40);
  g.go('son', 6, 5);
  g.d.key(SON); g.d.step(2); assert.ok(!g.d.state().fly, 'no wind until the vane points right');
  g.go('dad', 4, 4); puff(g); puff(g); assert.equal(sky(g).vane.va, 2);
  g.go('son', 6, 5); g.d.key(SON); g.d.hold(SON, true); g.d.step(1);
  g.d.put('son', 10 * T + 8, OY + 2 * T + 11); g.d.step(200);       // out over the sky, away from the wind stream
  assert.ok(!g.d.state().fly, 'landed'); g.d.hold(SON, false); g.d.step(60);
  assert.ok(g.at('son')[0] < 7 * T, 'floated back to the island');
});

test('stage 40: aim the vanes, ride the wind, and find the rainbow island', () => {
  const g = game(40);
  g.cant('dad', 18, 5); g.cant('son', 18, 5);
  g.go('dad', 4, 4); puff(g); puff(g);
  glide(g, [6, 5], [17, 5]);
  g.go('son', 17, 2); run(g, 2); g.flag('swA');
  run(g, 200);                                                     // the condor may have spun the vane by now
  g.both(18, 5, 6); g.inRoom('G2');
  g.cant('dad', 18, 5);
  g.go('dad', 5, 2); g.press(DAD); g.flag('rk7');
  g.go('dad', 2, 2); puff(g); puff(g);
  g.go('son', 7, 5); g.d.key(SON); g.d.step(2); assert.ok(!g.d.state().fly, 'the wind is still buried');
  g.go('son', 5, 7); g.press(SON); g.flag('windDug');
  glide(g, [7, 5], [16, 5]); g.go('son', 17, 8); run(g, 2); g.flag('swB');
  g.go('son', 17, 2); run(g, 2); g.flag('feather');
  g.go('son', 1, 8); g.press(SON); g.flag('hdK');
  g.both(0, 8, 9); g.inRoom('KS');
  g.go('son', 6, 5); run(g, 3); assert.ok(g.done.got.includes('rainbow-kite'));
  g.both(18, 5, 6); g.inRoom('G2');
  end(g);
});

test('stage 41: ferry each other, free the second cloud, and ferry again', () => {
  const g = game(41);
  g.cant('dad', 18, 5); g.cant('son', 18, 5);
  g.go('dad', 5, 5); g.go('son', 6, 5); ferry(g);
  run(g, 200); assert.equal(sky(g).cloud.ferryA.side, 0, 'the condor blew it back');
  g.go('dad', 4, 5); g.go('son', 4, 6);
  g.go('dad', 5, 5); g.go('son', 6, 5); ferry(g); run(g, 200);
  assert.equal(sky(g).cloud.ferryA.side, 1, 'only once');
  g.go('dad', 11, 5); puff(g); assert.equal(sky(g).cloud.ferryB.side, 0, 'tied down');
  glide(g, [11, 2], [14, 1]); g.flag('untie'); run(g, 60);
  glide(g, [15, 2], [11, 2]); run(g, 60);
  g.go('dad', 12, 5); g.go('son', 13, 5); ferry(g);
  assert.equal(sky(g).cloud.ferryB.side, 1);
  g.go('son', 17, 8); run(g, 2); g.flag('feather');
  end(g);
});

test('stage 42: the long glide can be finished, and a bump only bumps', () => {
  const { Sled, Stages } = load();
  let completed = 0, halfway = 0;
  Sled.hooks.onComplete = id => { completed = id; };
  Sled.hooks.onCheckpoint = () => { halfway++; };
  assert.equal(Stages.byId(42).sled, 'glide');
  Sled.start(42, false, false, { tools: [], collectibles: [] });
  Sled._debug.step(40); Sled._debug.key(DAD);
  for (let i = 0; i < 400 && Sled._debug.state().state === 'play'; i++) Sled._debug.step(30);
  assert.equal(Sled._debug.state().state, 'won');
  assert.equal(halfway, 1);
  Sled._debug.step(70); Sled._debug.key(DAD);
  assert.equal(completed, 42);
});

test('stage 43: dig out the egg and carry it to the nest', () => {
  const g = game(43);
  g.cant('dad', 16, 8);
  g.go('dad', 8, 5); g.go('son', 9, 5); ferry(g);
  g.go('son', 14, 8); g.press(SON); g.flag('eggDug');
  g.go('dad', 16, 8); run(g, 2); g.flag('got_egg');
  g.go('dad', 12, 5); ferry(g);
  g.go('dad', 3, 6); run(g, 2); g.flag('in_egg');
  assert.equal(g.d.state().cargo.dad, null);
  g.go('son', 16, 1); run(g, 2); g.flag('feather');
  g.go('dad', 8, 5); ferry(g);                                      // Dad rides back over to join him
  end(g);
});

test('stage 44: blow the storm away, give seven feathers back, and put the egg home', () => {
  const g = game(44);
  const boss = () => g.d.state().boss;
  const waitFor = (what, ok) => { for (let i = 0; i < 900 && !ok(); i++) run(g, 1); assert.ok(ok(), what + ' ' + g.d.state().toast); };
  g.cant('dad', 19, 0);
  assert.equal(boss().hp, 10);
  for (let hit = 0; hit < 3; hit++) {
    waitFor('no guard', () => !boss().guard);
    g.d.put('dad', boss().x, boss().y + 40); g.d.step(1); g.d.key(DAD); g.d.step(2);
    assert.equal(boss().hp, 9 - hit);
    assert.ok(boss().guard); run(g, 70); g.d.put('dad', boss().x, boss().y + 40); g.d.key(DAD); g.d.step(2);
    assert.equal(boss().hp, 9 - hit, 'ruffled until his lightning lands');
  }
  for (let hit = 0; hit < 7; hit++) {
    waitFor('no guard', () => !boss().guard);
    g.go('dad', 9, 7); for (let i = 0; i < 3 && sky(g).vane.vz !== 1; i++) puff(g);
    assert.equal(sky(g).vane.vz, 1, 'wind from the left swirl');
    g.go('son', 4, 8); g.d.key(SON); g.d.hold(SON, true); g.d.step(1); assert.ok(g.d.state().fly, g.d.state().toast);
    g.d.put('son', boss().x, boss().y + 10); g.d.step(2);
    assert.equal(boss().hp, 6 - hit);
    g.d.hold(SON, false); g.d.step(60);
  }
  g.flag('condorCalm');
  assert.equal(boss().state, 'dead', 'the fight is over, and stays over');
  g.go('dad', 8, 3); g.go('son', 11, 3); g.d.key(DAD); g.d.step(2); assert.ok(!g.has('eggHome'), 'one alone cannot lift it');
  g.d.key(SON); g.d.key(DAD); g.d.step(2); g.flag('eggHome');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'finish');
  g.d.step(70); g.d.key(DAD);
  assert.equal(g.done.finished, 44);
  const save = Object.assign(g.Save.blank(), { chapter: 6, stage: 44, tools: g.d.state().inv.tools.slice(), collectibles: ['rainbow-kite'] });
  const check = g.Save.validate(JSON.parse(JSON.stringify(save)));
  assert.ok(check.ok, check.error);
});
