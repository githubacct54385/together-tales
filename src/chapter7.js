// Chapter Seven content: the Glowing Cave (stages 45 to 52). Data only; adventure.js runs it, and the Glow Jar, the
// Shell Shield, the river, the cart, the lizard and the flood are in cave.js.
// Son digs up a treasure map torn in three. The other two pieces are deeper in the cave.
(() => {
  const C = typeof Chapter1 !== 'undefined' ? Chapter1 : require('./chapter1.js');
  const { COLS, ROWS, px, py, grid } = C;
  const keys = who => (typeof Options !== 'undefined' ? Options.controls(who) : { actName: 'ACTION' });
  const start = (dc, dr, sc, sr) => ({ dad: [px(dc), py(dr)], son: [px(sc), py(sr)] });
  const doorway = g => g.rect(COLS - 1, 4, COLS - 1, 6, '.');
  const room = (id, name, build, ents, extra) => Object.assign({ id, name, start: start(2, 5, 2, 6), ents, grid: grid('.', '#', g => { doorway(g); build(g); }) }, extra);
  const exit = (to, need, msg) => ({ t: 'exit', zone: [18, 4, 19, 6], to, need, msg });
  const rect = (c0, c1, r0, r1) => { const out = []; for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) out.push([c, r]); return out; };

  // ---------------------------------------------------------------- Stage 45: the Cave Mouth
  const a1 = room('A1', 'The Cave Mouth', g => { g.rect(12, 1, 12, ROWS - 2, '#'); g.set(12, 5, '.'); }, [
    { t: 'shop', col: 2, row: 1 },
    { t: 'mound', id: 'mMap', col: 6, row: 8, real: true, gives: 'map1', found: 'Son dug up a treasure map, torn in three! This is piece one.' },
    { t: 'block', id: 'door', col: 12, row: 5, who: 'dad' },
    { t: 'bell', col: 7, row: 2 },
    exit('done', s => s.flags.map1, 'Wait! Something is buried here. Son: dig at the sparkle.'),
  ], {
    goal: s => !s.flags.map1 ? 'Goal: dig at the sparkle' : 'Goal: move the big stone and walk to the right edge',
    intro: 'A dark cave mouth, and something sparkling in the dirt...',
    hint: 'Hint: Dad holds ACTION next to the stone, then walks into it to push.',
  });

  // ---------------------------------------------------------------- Stage 46: Mushroom Grotto
  const b1 = room('B1', 'Mushroom Grotto', g => { g.rect(6, 1, 7, ROWS - 2, 'W'); g.rect(12, 1, 13, ROWS - 2, 'W'); }, [
    { t: 'pickup', id: 'jar', tool: 'jar', col: 3, row: 3, msg: 'THE GLOW JAR! It is full of friendly glowbugs. Son: press ACTION to light things.' },
    { t: 'picture', col: 2, row: 0, order: ['green', 'blue', 'pink'], flag: 'shrooms', msg: 'All three glow! The mushroom bridges grow strong and stay.' },
    { t: 'cap', id: 'capA', col: 4, row: 8, tiles: rect(6, 7, 5, 5), flag: 'shrooms' },
    { t: 'cap', id: 'capB', col: 2, row: 8, tiles: rect(12, 13, 5, 5), flag: 'shrooms' },
    { t: 'shroom', color: 'blue', col: 9, row: 2 },
    { t: 'shroom', color: 'green', col: 16, row: 2 },
    { t: 'shroom', color: 'pink', col: 16, row: 8 },
    exit('done', s => s.flags.shrooms, 'Light all three mushrooms first!'),
  ], {
    goal: s => s.flags.shrooms ? 'Goal: both walk to the right edge' : 'Goal: light the mushrooms in the painted order',
    intro: 'Dad: stand on a golden cap to grow a bridge. Son: take the jar and cross!',
    hint: 'Hint: each golden cap grows a different bridge. Look at the painting on the top wall.',
  });

  // ---------------------------------------------------------------- Stage 47: Dripping Falls
  const divider = (g, col) => { g.rect(col, 1, col, ROWS - 2, '#'); g.rect(col, 5, col, 5, '.'); };
  const d1 = room('D1', 'Dripping Falls', g => { divider(g, 7); divider(g, 13); }, [
    { t: 'pickup', id: 'shell', tool: 'shell', col: 3, row: 2, msg: 'THE SHELL SHIELD! Dad: HOLD ACTION beside the waterfall.' },
    { t: 'falls', id: 'fall1', col: 7, rows: [5], off: 'stop1' },
    { t: 'spark', id: 'stop1', col: 10, row: 2, msg: 'The crystal hums, and the first waterfall stops! Come on, Dad.' },
    { t: 'falls', id: 'fall2', col: 13, rows: [5], off: 'stop2' },
    { t: 'spark', id: 'stop2', col: 16, row: 8, msg: 'The second waterfall stops too!' },
    { t: 'slime', id: 'sD', a: [10, 7], b: [10, 9], speed: 0.25 },
    exit('done', s => s.flags.stop2, 'Stop both waterfalls first!'),
  ], {
    goal: s => !s.flags.stop1 ? 'Goal: Dad holds back the water, Son slips through' : !s.flags.stop2 ? 'Goal: do it again at the second waterfall' : 'Goal: both walk to the right edge',
    intro: 'Water pours across the way. That big shell might hold it back...',
    hint: 'Hint: while Dad HOLDS ACTION, Son walks through and lights the crystal with ACTION.',
  });

  // ---------------------------------------------------------------- Stage 48: Crystal Echo Hall
  const e1 = room('Q1', 'Crystal Echo Hall', g => { g.rect(16, 1, 16, ROWS - 2, '#'); g.rect(16, 4, 16, 6, '.'); g.rect(0, 8, 0, 9, '#'); }, [
    { t: 'hidden', id: 'hdQ', col: 0, rows: [8, 9], to: 'QS', msg: 'Crumble! A tiny room full of sparkles!' },
    { t: 'song', flag: 'songDone', rounds: [3, 4, 5], at: [[5, 3], [8, 7], [11, 3], [14, 7]], hues: ['pink', 'blue', 'green', 'gold'], msg: 'BRAVO! The whole hall rings, and the second map piece floats down!' },
    { t: 'pickup', id: 'map-two', flag: 'map2', hidden: 'songDone', col: 9, row: 5, msg: 'Map piece two! It shows the way to an underground river.' },
    { t: 'seal', id: 'songDoor', col: 16, rows: [4, 5, 6], needs: ['map2'], msg: 'The way opens!' },
    exit('done'),
  ], {
    goal: s => !s.flags.songDone ? 'Goal: sing with the crystals (song ' + ((s.flags.songRound || 0) + 1) + ' of 3)' : !s.flags.map2 ? 'Goal: pick up the map piece' : 'Goal: both walk to the right edge',
    intro: 'The crystals sing! Son: light any three. Dad: tap them back in the same order.',
    hint: 'Hint: if Dad forgets the tune, Son can press ACTION on a crystal to hear it again.',
  });
  const qs = {
    id: 'QS', name: 'The Sparkle Nook', hidden: true, music: 'garden', glitter: [[4, 2], [9, 8], [13, 3], [6, 6]],
    grid: grid('.', '#', g => { g.rect(19, 4, 19, 6, '.'); }),
    start: start(16, 5, 16, 6),
    ents: [{ t: 'pickup', id: 'singing-geode', col: 6, row: 5 }, { t: 'exit', zone: [18, 4, 19, 6], to: 'back' }],
    goal: s => s.inv && s.inv.collectibles.includes('singing-geode') ? 'Goal: both head back (right edge)' : 'Goal: a secret room! Look around',
  };

  // ---------------------------------------------------------------- Stage 49: the Underground River
  const r1 = { id: 'RV', name: 'The Underground River', grid: grid('.', '#', () => {}), start: start(3, 5, 4, 5),
    ents: [{ t: 'river', flag: 'rode', length: 2200,
      rocks: [[300, 60], [430, 120], [560, 90], [700, 45], [700, 100], [850, 135], [980, 70], [1100, 110], [1100, 45], [1260, 90], [1400, 130], [1400, 72], [1550, 50], [1680, 105], [1820, 140], [1820, 80], [1960, 60], [2080, 115]] }],
    goal: () => 'Goal: ride the shell boat down the river',
    intro: 'Dad: steer the boat. Son: move your light to find the hidden rocks!',
  };

  // ---------------------------------------------------------------- Stage 50: Mine Cart Rails
  const PATH = [[2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 5], [14, 5], [15, 5], [16, 5]];
  const k1 = room('K1', 'Mine Cart Rails', g => {
    g.rect(1, 3, 18, 3, '#'); g.rect(1, 7, 18, 7, '#'); g.rect(19, 4, 19, 6, '.');
    g.set(3, 3, 'g'); g.set(16, 3, '.');                       // up into the top tunnel
    g.set(8, 7, 'g'); g.set(13, 7, 'g');                       // down into the bottom tunnel
    g.rect(10, 1, 10, 2, '#'); g.set(10, 1, 'g');
  }, [
    { t: 'rails' },
    { t: 'cart', path: PATH, stops: [[4, 'swA'], [8, 'swB'], [11, 'swC']], flag: 'cartIn', msg: 'THUNK! The cart hits the end and the chest pops open: the last map piece!' },
    { t: 'switch', id: 'swA', col: 8, row: 1, msg: 'Click! The first points swing round.' },
    { t: 'switch', id: 'swB', col: 10, row: 9, msg: 'Click! The second points swing round.' },
    { t: 'switch', id: 'swC', col: 14, row: 1, msg: 'Click! That is the last switch.' },
    { t: 'slime', id: 'sK', a: [3, 9], b: [6, 9], speed: 0.2 },
    exit('done', s => s.flags.cartIn, 'The cart is not there yet!'),
  ], {
    start: start(1, 4, 1, 6),
    goal: s => s.flags.cartIn ? 'Goal: both walk to the right edge' : 'Goal: Dad pushes the cart, Son flips the switches',
    intro: 'Dad: HOLD ACTION by the cart to push. Son: squeeze into the tiny gaps!',
    hint: 'Hint: red dots on the track are points. Each one has a switch in a tunnel.',
  });

  // ---------------------------------------------------------------- Stage 51: the Sleeping Guardian
  // The quiet path across the pebbles, from the left side to the lizard's end of the cave.
  const QUIET = [...rect(4, 6, 5, 5), ...rect(6, 6, 2, 5), ...rect(6, 9, 2, 2), ...rect(9, 9, 2, 8), ...rect(9, 10, 8, 8), [4, 6]];
  const g1 = room('G1', 'The Sleeping Guardian', () => {}, [
    { t: 'guard', flag: 'gemGot', path: QUIET.concat(rect(10, 13, 1, 9)), from: 4, to: 10, begin: [2, 5], line: 10, close: 13, edge: 15,
      body: [15, 3, 17, 7], face: [14, 7], gem: [14, 3], msg: 'YOU DID IT! The giant glowing gem is yours! But... did the lizard just open one eye?' },
    exit('done', s => s.flags.gemGot, 'Not without the treasure!'),
  ], {
    goal: s => s.flags.gemGot ? 'Goal: both walk to the right edge' : s.flags.splashDone ? 'Goal: dazzle it and lift the gem, together' : s.flags.snuck ? 'Goal: hide from the splashes and creep closer' : 'Goal: sneak along the quiet path',
    intro: 'Shhh! A crystal lizard is asleep around the treasure. Son: HOLD ACTION to see the quiet path.',
    hint: 'Hint: stand still when it peeks. Only the glowing squares are quiet.',
  });

  // ---------------------------------------------------------------- Stage 52: the Glowing Water Escape
  const tunnel = (id, to, build, ents, extra) => room(id, 'The Glowing Water Escape', g => {
    g.rect(1, 1, 18, 2, '#'); g.rect(1, 8, 18, 9, '#'); g.rect(19, 3, 19, 7, '.'); build(g);
  }, [
    { t: 'flood', delay: 600, speed: 0.28 },
    ...ents,
    { t: 'exit', zone: [18, 3, 19, 7], to, need: extra.need, msg: extra.msg },
  ], Object.assign({ start: start(3, 4, 3, 6), goal: () => 'Goal: get out! Both to the right edge', music: 'boss' }, extra));
  const x1 = tunnel('X1', 'X2', g => { g.rect(8, 3, 9, 7, 'C'); }, [
    { t: 'post', col: 10, row: 5, from: [6, 3, 7, 7], land: [11, 5], home: [7, 5], back: [10, 3, 11, 7] },
  ], { intro: 'RUMBLE! The lizard is awake and the water is rising! Son: hook across!' });
  const x2 = tunnel('X2', 'X3', g => { g.rect(9, 3, 10, 7, 'W'); }, [
    { t: 'freeze', id: 'fzX', water: true, at: [[8, 4], [8, 5], [8, 6]], tiles: rect(9, 10, 3, 7) },
  ], { intro: 'A waterfall blocks the way. Dad: ICE hammer! It will make steps.' });
  const x3 = tunnel('X3', 'X4', g => { g.rect(9, 4, 18, 6, '#'); g.rect(17, 3, 18, 7, '.'); g.rect(12, 3, 12, 3, '.'); }, [
    { t: 'spark', id: 'fork', col: 7, row: 5, msg: 'Your light catches a footprint: the TOP tunnel is the way out!' },
    { t: 'seal', id: 'forkTop', col: 10, rows: [3], needs: ['fork'], msg: null },
    { t: 'wall', id: 'dead', kind: 'rock', col: 12, rows: [7] },
  ], { intro: 'A fork! Which tunnel? Son: light the crystal with your jar.' });
  const x4 = tunnel('X4', 'finish', () => {}, [
    { t: 'raft', id: 'boatDown', col: 14, row: 5 },
  ], { intro: 'The last wave! Dad: set the shell down as a boat.', need: s => s.flags.boatDown, msg: 'Dad: put the shell boat in the water first!' });
  // the wrong tunnel is a dead end: a wall of rock that nothing opens
  x3.grid = x3.grid.map((line, r) => r === 7 ? line.slice(0, 16) + '#' + line.slice(17) : line);
  x3.ents = x3.ents.filter(e => e.id !== 'dead');

  Object.assign(C.stages, {
    45: { name: 'The Cave Mouth', start: 'A1', rooms: { A1: a1 } },
    46: { name: 'Mushroom Grotto', start: 'B1', rooms: { B1: b1 } },
    47: { name: 'Dripping Falls', start: 'D1', rooms: { D1: d1 } },
    48: { name: 'Crystal Echo Hall', start: 'Q1', rooms: { Q1: e1, QS: qs } },
    49: { name: 'The Underground River', start: 'RV', rooms: { RV: r1 } },
    50: { name: 'Mine Cart Rails', start: 'K1', rooms: { K1: k1 } },
    51: { name: 'The Sleeping Guardian', start: 'G1', rooms: { G1: g1 } },
    52: { name: 'The Glowing Water Escape', start: 'X1', rooms: { X1: x1, X2: x2, X3: x3, X4: x4 },
      finale: { title: 'Chapter Seven complete!', lines: ['You splash out into the sunshine with the giant', 'glowing gem! Far below, a sleepy lizard', 'yawns and goes back to bed. Thank you, heroes!'] } },
  });
  Object.assign(C.COLLECTIBLES, {
    'singing-geode': { name: 'A singing geode', text: 'It hums when you are not looking. Stop looking. There it goes.' },
  });
})();
