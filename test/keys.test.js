const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// options.js is where Keys lives; load it the way the browser does, with a window we can fire events at.
function load() {
  const heard = {};
  const sandbox = { window: { addEventListener: (type, fn) => { (heard[type] = heard[type] || []).push(fn); } } };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'options.js'), 'utf8') + '\nglobalThis.Keys = Keys;', sandbox);
  return { Keys: sandbox.Keys, fire: (type, e) => (heard[type] || []).forEach(fn => fn(e || {})) };
}

test('when both opposite arrows are down, the newest press wins', () => {
  const { Keys } = load(), held = {};
  const x = () => Keys.axis(held, 'ArrowLeft', 'ArrowRight');
  assert.equal(x(), 0);
  Keys.down(held, 'ArrowLeft'); assert.equal(x(), -1);
  Keys.down(held, 'ArrowRight'); assert.equal(x(), 1);
  Keys.down(held, 'ArrowLeft'); assert.equal(x(), 1, 'a key repeating while held is not a new press');
  held.ArrowRight = 0; assert.equal(x(), -1, 'letting go goes back to the key still held');
});

test('keys are forgotten when the browser can no longer report them being let go', () => {
  const { Keys, fire } = load();
  let forgotten = 0;
  Keys.onLost(() => forgotten++);
  fire('blur'); fire('contextmenu'); fire('keyup', { code: 'MetaLeft' });
  assert.equal(forgotten, 3);
  fire('keyup', { code: 'ArrowLeft' });
  assert.equal(forgotten, 3, 'an ordinary key being let go forgets nothing');
});

test('all three game screens move with Keys and forget keys on focus loss', () => {
  for (const f of ['adventure', 'raft', 'sled']) {
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8');
    assert.match(src, /Keys\.down\(KEYS, e\.code\)/, f);
    assert.match(src, /Keys\.axis\(KEYS/, f);
    assert.match(src, /Keys\.onLost\(/, f);
  }
});
