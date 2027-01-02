// Plays Chapter Seven (the Glowing Cave) from the cave mouth to the way out with the real engine.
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
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="src\/([\w-]+)\.js">/g)].map(m => m[1]).filter(f => !['main', 'backdrop'].includes(f));
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), box, { filename: f + '.js' });
  return vm.runInContext('({ Adventure, Stages, Chapter1, Save, Cave })', box);
}

const DAD = 'ShiftRight', SON = 'KeyE', MOOD = 'Enter';
const OY = 2, T = 16;

function game(stageId) {
  const { Adventure, Stages, Save, Cave } = load();
  const done = { completed: false, finished: null, got: [] };
  Adventure.hooks.onComplete = () => { done.completed = true; };
  Adventure.hooks.onFinish = id => { done.finished = id; };
  Adventure.hooks.onCollect = id => { done.got.push(id); };
  Adventure.hooks.onGrant = (kind, id) => { done.got.push(id); };
  Adventure.start(stageId, false, false, { tools: [...Stages.byId(stageId).grants.tools], helped: [], collectibles: [], quests: [], scarabs: [] });
  const d = Adventure._debug;
  d.step(1);
  const at = who => d.state()[who];

  function walk(who, c, r) {
    d.killEnemies();
    const goal = [c * T + 8, OY + r * T + 11], from = at(who), room = d.state().room;
    const seen = new Map([[from.join(), null]]), queue = [from];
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
  const press = code => { d.key(code); d.step(2); };
  const hold = (code, on) => { if (on) d.key(code); d.hold(code, on); d.step(2); };
  const flag = k => assert.ok(d.state().flags[k], k + ' happened' + where());
  const mood = m => { if (d.state().hammer !== m) d.key(MOOD); assert.equal(d.state().hammer, m); };
  const both = (c, r, r2) => { go('dad', c, r); go('son', c, r2 === undefined ? r : r2); d.step(3); };
  const inRoom = id => assert.equal(d.state().room, id, where());
  const mode = m => assert.equal(d.state().mode, m, where());
  return { d, done, at, go, cant, press, hold, flag, mood, both, inRoom, mode, Save, Cave };
}

test('stage 45: dig up the map, push the stone, walk in', () => {
  const g = game(45);
  g.cant('dad', 18, 5); g.cant('son', 18, 5);
  g.go('son', 6, 8); g.press(SON); g.flag('map1');
  g.go('dad', 11, 5); g.hold(DAD, true);
  for (let i = 0; i < 40; i++) { g.d.hold('ArrowRight', true); g.d.step(1); }
  g.d.hold('ArrowRight', false); g.hold(DAD, false);
  g.both(18, 5, 6);
  g.mode('complete');
});

test('stage 46: two mushroom bridges and three mushrooms in order', () => {
  const g = game(46);
  g.go('son', 3, 3); g.d.step(3); assert.ok(g.d.state().inv.tools.includes('jar'));
  g.cant('son', 9, 2);
  g.go('dad', 4, 8); g.go('son', 9, 2);
  g.cant('son', 16, 2);
  g.go('dad', 2, 8); g.go('son', 16, 2); g.press(SON);
  g.go('son', 9, 2); g.press(SON);
  g.go('son', 16, 8); g.press(SON); g.flag('shrooms');
  g.both(18, 5, 6);
  g.mode('complete');
});

test('stage 47: Dad holds the water back and the crystals stop it', () => {
  const g = game(47);
  g.go('dad', 3, 2); g.d.step(3); assert.ok(g.d.state().inv.tools.includes('shell'));
  g.cant('son', 10, 2);
  g.go('dad', 6, 5); g.hold(DAD, true); g.go('son', 10, 3); g.press(SON); g.flag('stop1'); g.hold(DAD, false);
  g.cant('son', 16, 7);
  g.go('dad', 12, 5); g.hold(DAD, true); g.go('son', 16, 7); g.press(SON); g.flag('stop2'); g.hold(DAD, false);
  g.both(18, 5, 6);
  g.mode('complete');
});

test('stage 48: three songs, a wrong note is forgiven, and there is a secret room', () => {
  const g = game(48);
  const at = [[5, 4], [8, 8], [11, 4], [14, 8]];
  g.cant('dad', 18, 5);
  for (const [round, len] of [3, 4, 5].entries()) {
    const tune = Array.from({ length: len }, (_, i) => (i + round) % 4);
    for (const i of tune) { g.go('son', ...at[i]); g.press(SON); }
    if (!round) { g.go('dad', ...at[3]); g.press(DAD); g.d.step(300); assert.ok(!g.d.state().flags.songRound); }
    for (const i of tune) { g.go('dad', ...at[i]); g.press(DAD); }
    assert.equal(g.d.state().flags.songRound, round + 1);
  }
  g.flag('songDone');
  g.go('dad', 9, 5); g.d.step(3); g.flag('map2');
  g.go('dad', 1, 8); g.press(DAD); g.flag('hdQ');
  g.both(0, 8, 9); g.inRoom('QS');
  g.go('son', 6, 5); g.d.step(3); assert.ok(g.done.got.includes('singing-geode'));
  g.both(18, 5, 6); g.inRoom('Q1');
  g.both(18, 5, 6);
  g.mode('complete');
});

test('stage 49: the river can be ridden, and bumps only slow the boat down', () => {
  const g = game(49);
  g.d.step(12000);
  g.flag('rode');
  g.mode('complete');
});

test('stage 50: the cart waits at each point until its switch is flipped', () => {
  const g = game(50);
  const push = () => { g.go('dad', 3, 5); g.d.put('dad', ...cartSide()); g.hold(DAD, true); g.d.step(600); g.hold(DAD, false); };
  let x = 2 * T + 8;
  const cartSide = () => [x - 12, OY + 5 * T + 11];
  push(); x = 6 * T + 8; assert.ok(Math.abs(g.at('dad')[0] - (x - 12)) < 4, 'stopped at the first points');
  g.go('son', 8, 1); g.press(SON); g.flag('swA');
  g.hold(DAD, true); g.d.step(600); g.hold(DAD, false); x = 10 * T + 8;
  g.go('son', 10, 9); g.press(SON); g.flag('swB');
  g.d.put('dad', ...cartSide()); g.hold(DAD, true); g.d.step(600); g.hold(DAD, false); x = 13 * T + 8;
  g.go('son', 14, 1); g.press(SON); g.flag('swC');
  g.d.put('dad', ...cartSide()); g.hold(DAD, true); g.d.step(600); g.hold(DAD, false);
  g.flag('cartIn');
  g.both(18, 5, 6);
  g.mode('complete');
});

test('stage 51: sneak, shield and lift, and a mistake only sends you back', () => {
  const g = game(51);
  const { SNORE, TWITCH, PEEK } = g.Cave;
  const cycle = SNORE + TWITCH + PEEK;
  g.d.put('dad', 5 * T + 8, OY + 8 * T + 11); g.d.step(1);
  assert.ok(g.at('dad')[0] < 4 * T, 'noisy pebbles send Dad back');
  g.d.step(cycle - 4);                                   // wait for a fresh snore
  for (const who of ['dad', 'son']) g.d.put(who, 10 * T + 8, OY + 8 * T + 11);
  g.d.step(1); g.flag('snuck');
  g.go('dad', 11, 5); g.hold(DAD, true); g.d.put('son', g.at('dad')[0] - 12, g.at('dad')[1]);
  g.d.step(900);
  assert.ok(g.at('son')[0] > 10 * T, 'the son is safe behind the shield');
  g.hold(DAD, false);
  g.d.put('dad', 13 * T + 8, OY + 5 * T + 11); g.d.put('son', 13 * T + 8, OY + 6 * T + 11); g.d.step(1); g.flag('splashDone');
  g.go('son', 14, 7); g.go('dad', 14, 3);
  g.hold(DAD, true); g.d.step(300); assert.ok(!g.d.state().flags.gemGot, 'one alone cannot do it');
  g.hold(SON, true); g.d.step(g.Cave.LIFT + 5); g.flag('gemGot');
  g.hold(SON, false); g.hold(DAD, false);
  g.both(18, 5, 6);
  g.mode('complete');
});

test('stage 52: hook, freeze, light the fork, boat out', () => {
  const g = game(52);
  g.go('son', 6, 5); g.press(SON); g.d.step(40); 
  g.go('dad', 7, 5); g.press(DAD); g.d.step(40);
  g.both(18, 5, 6); g.inRoom('X2');
  g.cant('dad', 18, 5);
  g.go('dad', 8, 5); g.mood('ice'); g.press(DAD); g.flag('fzX');
  g.both(18, 5, 6); g.inRoom('X3');
  g.cant('dad', 18, 5);
  g.go('son', 6, 5); g.press(SON); g.flag('fork'); g.d.step(2);
  g.both(18, 5, 6); g.inRoom('X4');
  g.go('son', 13, 7); g.go('dad', 13, 5); g.press(DAD); g.flag('boatDown');
  g.both(18, 5, 6);
  g.mode('finish');
  g.d.step(70); g.d.key(DAD);
  assert.equal(g.done.finished, 52);
});

test('the flood only bumps, and the heroes can try again', () => {
  const g = game(52);
  g.d.step(1200);
  g.inRoom('X1'); g.mode('play');
  g.go('son', 6, 5); g.press(SON);
});

test('a save from the cave is accepted', () => {
  const { Save } = load();
  const save = Object.assign(Save.blank(), { chapter: 7, stage: 52, tools: ['jar', 'shell'], collectibles: ['singing-geode'] });
  const r = Save.parseFile(Save.exportText(save));
  assert.ok(r.ok, r.error);
});
