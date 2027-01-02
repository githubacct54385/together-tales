// Replaying a chapter: the real menu code (main.js) with a pretend page, and pretend engines that only note what was started.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Stages = require('../src/stages.js');
const Save = require('../src/save.js');

function boot(saved) {
  const el = () => {
    const e = { children: [], hidden: false, disabled: false, className: '', text: '', focus() {}, click() {}, setAttribute() {},
      appendChild(c) { e.children.push(c); return c; },
      get textContent() { return e.text; }, set textContent(v) { e.text = v; e.children = []; } };
    return e;
  };
  const byId = {}, started = [], store = new Map([['villageGame.save', '']]);
  const engine = () => ({ hooks: {}, stop() {}, start(id) { started.push(id); } });
  const Adventure = engine(), Sled = engine(), Raft = engine();
  Raft.start = () => started.push(7);
  const box = vm.createContext({
    document: { getElementById: id => byId[id] || (byId[id] = el()), createElement: el, querySelectorAll: () => [] },
    location: { search: '' }, URLSearchParams,
    localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v) },
    Adventure, Sled, Raft, Stages,
    Save: Object.assign({}, Save, { load: () => saved, write() {} }),
    Options: { controls: () => ({}) }, Wallet: { load() {} }, Sound: { music() {} },
    Chests: { waiting: () => [], LIST: [] }, Scarabs: { waiting: () => [], LIST: [] },
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'main.js'), 'utf8'), box);
  const rows = () => byId.selectList.children.filter(c => c.className === 'row');
  return {
    started, rows,
    open: () => byId.selectBtn.onclick(),
    chapter: n => rows()[n - 1].children[0].onclick(),
    stages: n => rows()[n - 1].children[1].onclick(),
    single: id => byId.selectList.children.find(c => c.textContent.startsWith('Stage ' + id + ':')).onclick(),
    labels: () => rows().map(r => r.children[0].textContent),
    onSelect: () => byId.select.hidden === false,
    // Finish the stage being played, the way its engine would report it.
    finishStage() {
      const id = started[started.length - 1];
      if (id === 7) Raft.hooks.onComplete();
      else if ([8, 13, 19, 28, 36, 44, 52].includes(id)) Adventure.hooks.onFinish(id);
      else if (Stages.byId(id).sled) Sled.hooks.onComplete(id);
      else Adventure.hooks.onComplete(id);
    },
  };
}
const family = extra => Object.assign(Save.blank(), extra);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

test('replaying a chapter plays all its stages in order, then stops, and progress stays put', () => {
  for (const c of Stages.CHAPTERS) {
    const saved = family({ stage: 52, checkpoint: 1 });
    const g = boot(saved);
    g.open(); g.chapter(c.n);
    for (let id = c.first; id <= c.last; id++) g.finishStage();
    assert.deepEqual(g.started, range(c.first, c.last), 'chapter ' + c.n);
    assert.equal(saved.stage, 52);
    assert.equal(saved.checkpoint, 1);
  }
});

test('picking one stage plays only that stage, even after a chapter replay was left early', () => {
  const g = boot(family({ stage: 36, checkpoint: 1 }));
  g.open(); g.chapter(3); g.finishStage();
  g.open(); g.stages(3); g.single(16); g.finishStage();
  assert.deepEqual(g.started, [14, 15, 16]);
  assert.ok(g.onSelect());
});

test('a chapter the story is still in replays only the stages already finished', () => {
  const g = boot(family({ stage: 16, checkpoint: 0 }));
  g.open();
  assert.equal(g.labels().length, 3);
  assert.match(g.labels()[2], /Chapter 3: The Frozen Tundra \(so far\)/);
  g.chapter(3); g.finishStage(); g.finishStage();
  assert.deepEqual(g.started, [14, 15]);
  assert.ok(g.onSelect());
});

test('a chapter with no finished stage is not offered yet', () => {
  assert.deepEqual(Stages.replayable(family({ stage: 9, checkpoint: 0 })).map(c => c.n), [1]);
});
