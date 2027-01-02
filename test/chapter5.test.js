// Plays Chapter Five (the Cheesy Moon) from the first room to the owl with the real engine (no browser: the drawing calls do nothing).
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
  return vm.runInContext('({ Adventure, Stages, Chapter1, Save, Puzzles, Scarabs })', box);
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


// Take off (a key press), then keep the key held so the jetpack stays on.
const takeOff = g => { g.d.key(SON); g.d.hold(SON, true); g.d.step(1); assert.ok(g.d.state().fly, 'the son is flying'); };
const stop = g => { g.d.hold(SON, false); g.d.step(2); };
const rope = g => { g.d.key(DAD); g.d.hold(DAD, true); g.d.step(2); };
const drop = g => { g.d.hold(DAD, false); g.d.step(2); };
const run = (g, n) => g.d.step(n);

test('stage 29: Munchkin asks for help, and both walk out', () => {
  const g = game(29);
  g.cant('dad', 19, 0);
  g.go('dad', 9, 4); g.talk(DAD); g.flag('mission');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test('stage 30: the four rocket pieces, each by the right person', () => {
  const g = game(30);
  g.cant('dad', 17, 1);
  g.go('son', 17, 1); run(g, 2); g.flag('got_nose'); g.go('son', 9, 6); run(g, 2); g.flag('in_nose');
  g.go('dad', 14, 8); g.press(DAD); g.go('dad', 17, 9); run(g, 2); g.flag('got_wingL'); g.go('dad', 9, 6); run(g, 2); g.flag('in_wingL');
  g.cant('dad', 2, 1);
  g.go('dad', 7, 7); run(g, 3); g.go('dad', 2, 1); run(g, 2); g.flag('got_engine'); g.go('dad', 9, 6); run(g, 2); g.flag('in_engine');
  assert.ok(!g.has('got_wingR'), 'still buried');
  g.go('son', 3, 8); g.press(SON); g.flag('wingDug');
  g.go('son', 5, 8); run(g, 2); g.flag('got_wingR'); g.go('son', 9, 6); run(g, 2); g.flag('in_wingR');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test('stage 31: three stinky cheeses fill the tank', () => {
  const g = game(31);
  g.go('dad', 14, 8); g.mood('fire'); g.press(DAD); g.flag('boards');
  g.go('dad', 17, 9); run(g, 2); g.go('dad', 9, 6); run(g, 2); g.flag('in_cheeseA');
  g.cant('son', 15, 1);
  g.go('son', 12, 2); g.press(SON);
  g.go('son', 15, 1); run(g, 2); g.flag('got_cheeseB');
  g.go('son', 14, 3); g.press(SON); assert.ok(g.at('son')[0] < 220, 'back across the gap');
  g.go('son', 9, 6); run(g, 2); g.flag('in_cheeseB');
  g.go('son', 3, 8); g.press(SON); g.flag('cheeseDug');
  g.go('son', 5, 8); run(g, 2); g.go('son', 9, 6); run(g, 2); g.flag('in_cheeseC');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test('stage 32: pick up the jetpack and the lasso, and try each one', () => {
  const g = game(32);
  g.go('son', 8, 8); run(g, 3); g.go('dad', 11, 8); run(g, 3);
  assert.ok(g.d.state().inv.tools.includes('jetpack') && g.d.state().inv.tools.includes('lasso'));
  g.cant('son', 11, 1);
  g.go('son', 9, 2); takeOff(g); g.go('son', 11, 1); run(g, 2); g.flag('tryFly');
  g.go('son', 9, 3); stop(g);
  g.cant('dad', 18, 5);
  g.go('dad', 10, 4); g.press(DAD); g.flag('tryRope');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test('the jetpack runs out, floats the son home, and a cheese pot fills it', () => {
  const g = game(33);
  g.go('son', 6, 2); run(g, 2);
  takeOff(g); g.go('son', 8, 6); run(g, 500);                   // hovering over the chasm until the cheese is gone
  assert.ok(!g.d.state().fly, 'landed');
  assert.ok(g.at('son')[0] < 7 * T, 'floated back to the floor');
  stop(g);
  assert.equal(g.d.state().fuel, 0);
  g.press(SON); assert.ok(!g.d.state().fly, 'no cheese, no flying');
  g.go('son', 3, 8); run(g, 2);
  assert.equal(g.d.state().fuel, 420);
  takeOff(g); g.go('son', 7, 5); stop(g); run(g, 60);           // letting go over the chasm also floats back
  assert.ok(g.at('son')[0] < 7 * T);
});

test('stage 33: two floating cheeses become two bridges, and there is a secret room', () => {
  const g = game(33);
  g.cant('dad', 18, 5); g.cant('son', 18, 5);
  g.go('dad', 4, 3); g.press(DAD); assert.ok(!g.has('br1'), 'stuck fast until the son knocks it loose');
  takeOff(g); g.go('son', 8, 2); run(g, 2); g.flag('br1_loose'); g.go('son', 5, 6); stop(g); run(g, 45);
  g.go('dad', 4, 3); g.press(DAD); g.flag('br1');
  g.go('dad', 11, 7); g.go('son', 10, 8); run(g, 2);
  takeOff(g); g.go('son', 14, 8); run(g, 2); g.flag('br2_loose'); g.go('son', 10, 8); stop(g); run(g, 45);
  g.press(DAD); g.flag('br2');
  g.go('son', 1, 8); g.press(SON); g.flag('hdM');
  g.both(0, 8, 9); g.inRoom('MS');
  g.go('son', 6, 5); run(g, 3); assert.ok(g.done.got.includes('space-cheese'));
  g.both(18, 5, 6); g.inRoom('M5');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test('stage 34: hold the lift still, fly to the switch, cross the bridge', () => {
  const g = game(34);
  g.cant('dad', 18, 5);
  g.go('son', 8, 2); takeOff(g); g.go('son', 11, 2); run(g, 2); assert.ok(!g.has('sw1'), 'the switch swings out of reach'); stop(g);
  run(g, 60); assert.ok(g.at('son')[0] < 9 * T, 'and he floats back');
  g.go('dad', 7, 4); rope(g);
  g.go('son', 8, 2); takeOff(g); g.go('son', 11, 2); run(g, 2); g.flag('sw1'); stop(g);
  drop(g); run(g, 60);                                                // letting go floats the son back, never stuck
  assert.ok(g.at('son')[0] < 9 * T);
  g.both(18, 5, 6); g.inRoom('L2');
  g.cant('dad', 18, 5);
  g.go('son', 3, 2); run(g, 2);
  g.go('son', 7, 2); takeOff(g); g.go('son', 11, 1); run(g, 2); g.flag('sw2'); g.go('son', 7, 2); stop(g);
  g.go('son', 3, 2); run(g, 2);
  g.go('dad', 6, 6); rope(g);
  g.go('son', 7, 8); takeOff(g); g.go('son', 11, 8); run(g, 2); g.flag('sw3'); g.go('son', 7, 8); stop(g); drop(g);
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test("stage 35: into the owl's hideout with old tools and new", () => {
  const g = game(35);
  g.cant('dad', 8, 5);
  g.go('dad', 4, 5); g.press(DAD); g.flag('door1');
  g.go('son', 8, 1); takeOff(g); g.go('son', 11, 1); run(g, 2); g.flag('br3_loose'); g.go('son', 8, 2); stop(g); run(g, 45);
  g.go('dad', 8, 7); g.press(DAD); g.flag('br3');
  g.both(18, 5, 6); g.inRoom('O2');
  g.go('dad', 6, 6); rope(g);
  g.go('son', 7, 8); takeOff(g); g.go('son', 10, 8); run(g, 2); g.flag('sw4'); g.go('son', 7, 8); stop(g); drop(g);
  g.go('dad', 14, 5); g.mood('fire'); g.press(DAD); g.flag('icy');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'complete');
});

test('stage 36: flip the patch from the air, lasso the rocket, nine times, and fly home', () => {
  const g = game(36);
  const boss = () => g.d.state().boss;
  const waitFor = (what, ok) => { for (let i = 0; i < 600 && !ok(); i++) run(g, 1); assert.ok(ok(), what); };
  const flyUp = () => { g.go('son', 2, 8); run(g, 2); g.d.put('son', boss().x, boss().y + 12); g.d.step(1); takeOff(g); g.d.step(2); };
  g.cant('dad', 19, 0);
  assert.equal(boss().hp, 9);
  for (let hit = 0; hit < 9; hit++) {
    g.d.put('dad', boss().x, boss().y + 40); g.d.step(1);
    if (!hit) { g.d.key(DAD); assert.equal(boss().hp, 9, 'too steady until the patch is flipped'); }
    flyUp();
    assert.equal(boss().state, 'stun', 'flipped');
    stop(g); run(g, 30);
    g.d.put('dad', boss().x, boss().y + 40); g.d.key(DAD); g.d.step(2);
    assert.equal(boss().hp, 8 - hit);
    if (hit === 8) break;
    assert.ok(boss().guard, 'in his bubble');
    run(g, 40); flyUp();
    assert.notEqual(boss().state, 'stun', 'cannot flip him again before his rockets land');
    stop(g);
    waitFor('he fires', () => boss().state === 'telegraph');
    assert.equal(boss().second, boss().hp <= 3, 'two rockets for the last three hearts');
    waitFor('the bubble pops', () => !boss().guard);
  }
  assert.equal(boss().speed, 0.85);
  g.flag('owlDown');
  g.both(18, 5, 6);
  assert.equal(g.d.state().mode, 'finish');
  g.d.step(70); g.d.key(DAD);
  assert.equal(g.done.finished, 36);
  const save = Object.assign(g.Save.blank(), { chapter: 5, stage: 36, tools: g.d.state().inv.tools.slice(), collectibles: ['space-cheese'] });
  const check = g.Save.validate(JSON.parse(JSON.stringify(save)));
  assert.ok(check.ok, check.error);
});
