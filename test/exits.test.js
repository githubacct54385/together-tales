// The squares where both heroes stand to move on: touching the painted square counts, one hero alone does not move.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function start() {
  const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {}, width: 40 }), set: (t, k, v) => { t[k] = v; return true; } });
  const canvas = () => ({ width: 320, height: 180, getContext: () => ctx });
  const box = vm.createContext({
    document: { getElementById: canvas, createElement: canvas, addEventListener() {} },
    localStorage: { getItem: () => null, setItem() {} },
    performance: { now: () => 0 }, requestAnimationFrame() {}, Math,
  });
  for (const f of ['art', 'scenery', 'sound', 'save', 'options', 'shop', 'stages', 'map', 'pause', 'chapter1', 'chapter2', 'chapter3', 'chapter4', 'chests', 'scarabs', 'chapter5', 'chapter6', 'chapter7', 'puzzles', 'space', 'sky', 'cave', 'adventure']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), box, { filename: f + '.js' });
  }
  const { Adventure } = vm.runInContext('({ Adventure })', box);
  Adventure.start(1, false, false, { tools: [], helped: [], collectibles: [], quests: [] });
  const d = Adventure._debug;
  d.step(1);
  d.room('B');   // the square is columns 12 to 15, rows 4 to 6: x 192 to 256, y 66 to 114
  return d;
}

test('both heroes barely touching the square move on', () => {
  const d = start();
  d.put('dad', 189, 68); d.put('son', 259, 119); d.step(1);
  assert.equal(d.state().room, 'C');
});

test('just off the square does not count, and one hero alone waits', () => {
  const d = start();
  d.put('dad', 200, 90); d.put('son', 187, 90); d.step(200);
  assert.equal(d.state().room, 'B');
  d.put('son', 200, 123); d.step(1);
  assert.equal(d.state().room, 'B');
  d.put('son', 200, 100); d.step(1);
  assert.equal(d.state().room, 'C');
});
