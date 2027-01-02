// Chapter Six content: the sky (stages 37 to 44, except 42, the Long Glide, which is in sled.js). Data only;
// adventure.js runs it, and the glider, the bellows, the clouds and the condor are in sky.js.
// The Cranky Storm Condor lost its egg, so it stole the storm crystal that keeps the weather calm.
(() => {
  const C = typeof Chapter1 !== 'undefined' ? Chapter1 : require('./chapter1.js');
  const { COLS, ROWS, px, py, grid } = C;
  const all = (s, list) => list.every(k => s.flags[k]);
  const count = (s, list) => list.filter(k => s.flags[k]).length;
  const start = (dc, dr, sc, sr) => ({ dad: [px(dc), py(dr)], son: [px(sc), py(sr)] });
  const doorway = g => g.rect(COLS - 1, 4, COLS - 1, 6, '.');
  const gap = (g, c0, c1) => g.rect(c0, 1, c1, ROWS - 2, 'C');
  const strip = (c0, c1) => Array.from({ length: c1 - c0 + 1 }, (_, i) => c0 + i).flatMap(c => [4, 5, 6].map(r => [c, r]));
  const home = (id, name, build, ents, extra) => Object.assign({ id, name, start: start(2, 5, 2, 6), ents, grid: grid('.', 'T', g => { doorway(g); build(g); }) }, extra);
  // A floating island: open sky all round it.
  const isle = (id, name, build, ents, extra) => Object.assign({ id, name, theme: 'sky', start: start(2, 5, 2, 6), ents, grid: grid('.', 'C', g => { doorway(g); build(g); }) }, extra);
  const exit = (to, need, msg) => ({ t: 'exit', zone: [18, 4, 19, 6], to, need, msg });
  const feather = (col, row, n, after) => ({ t: 'feather', col, row, n, after });
  const updraft = (col, row, extra) => Object.assign({ t: 'updraft', col, row }, extra);
  const vane = (id, col, row, extra) => Object.assign({ t: 'vane', id, col, row, dirs: ['up', 'down', 'right'] }, extra);
  const lane = (on, c0, c1) => ({ t: 'lane', on, dir: 'right', tiles: strip(c0, c1) });
  const flip = (id, col, row, msg) => ({ t: 'flip', id, col, row, msg });

  // ---------------------------------------------------------------- Stage 37: the Storm Returns
  const PARTS = ['basket', 'silk', 'ember'];
  const IN = PARTS.map(p => 'in_' + p);
  const v1 = home('V1', 'The Stormy Village', g => {
    g.rect(15, 7, 18, 7, 'T'); g.set(15, 9, 'T');                                     // behind the cracked rocks
    g.rect(15, 1, 15, 2, 'T'); g.set(15, 2, 'g'); g.rect(15, 3, 18, 3, 'T');          // only the son squeezes in here
  }, [
    { t: 'shop', col: 2, row: 1 },
    { t: 'shadow' },
    { t: 'npc', id: 'fm6', kind: 'fishmonger', name: 'Stinky Fishmonger', col: 6, row: 3,
      mark: s => !s.flags.mission,
      talk: s => s.flags.mission ? { lines: ['The basket is behind the cracked rocks. It only smells a LITTLE.'] } : {
        lines: ['My cart! The wind just blew my CART into the sky!',
          'A giant condor stole the storm crystal. That crystal keeps the weather calm!',
          'Somebody has to fly up there. Your friends will help you build a balloon.',
          'My old fish crate will make a fine basket. Look behind the cracked rocks!'],
        done: api => { api.flag('mission'); api.toast('New goal: build the balloon!'); },
      } },
    { t: 'npc', id: 'mitten6', kind: 'snowman', look: 'mitten', name: 'Mitten', col: 13, row: 2,
      talk: () => ({ lines: ['Click, click, click. I knitted you a whole balloon!', 'Then I dropped it and it got buried. Dig at the sparkle!'] }) },
    { t: 'npc', id: 'ember6', kind: 'ember', name: 'Big Ember', col: 13, row: 8,
      talk: () => ({ lines: ['I am much calmer now. Take a little ember for your balloon.', 'I keep it in the tiny nook up there. Only somebody small fits.'] }) },
    { t: 'npc', id: 'munchkin6', kind: 'mouse', name: 'Munchkin', col: 4, row: 8,
      talk: () => ({ lines: ['Squeak! I packed you a cheese snack for the trip.', 'Birds that big are VERY bad news for mice. Be careful!'] }) },
    { t: 'rocket', look: 'balloon', col: 9, row: 3, needs: PARTS, done: 'The balloon is built!' },
    { t: 'wall', id: 'rk6', kind: 'rock', col: 15, rows: [8] },
    { t: 'part', id: 'basket', part: 'basket', who: 'dad', col: 17, row: 9, hidden: 'mission', name: 'the fish crate basket', goal: 'balloon' },
    { t: 'mound', id: 'mSilk', col: 3, row: 3, real: true, gives: 'silkDug', found: 'Son dug up the knitted balloon!' },
    { t: 'part', id: 'silk', part: 'silk', who: 'son', col: 5, row: 3, hidden: 'silkDug', name: 'the knitted balloon', goal: 'balloon' },
    { t: 'part', id: 'ember', part: 'ember', who: 'son', col: 17, row: 1, hidden: 'mission', name: 'the warm ember', goal: 'balloon' },
    feather(11, 8, 1, 'mission'),
    exit('done', s => all(s, IN) && s.flags.feather, 'The balloon is not ready yet, or the feather is still lying there!'),
  ], {
    goal: s => !s.flags.mission ? 'Goal: talk to the Fishmonger' : !all(s, IN) ? 'Goal: build the balloon (' + count(s, IN) + ' of 3 pieces)' : !s.flags.feather ? 'Goal: pick up the storm feather' : 'Goal: both walk to the right edge',
    intro: 'The storm is back! The Fishmonger is shouting about something.',
    hint: 'Hint: Dad smashes the cracked rocks. Son digs, and squeezes into the nook.',
  });

  // ---------------------------------------------------------------- Stage 38: Up, Up, Up
  const v2 = home('V2', 'The Launch Field', g => { g.rect(15, 1, 15, ROWS - 2, 'T'); g.rect(15, 4, 15, 6, '.'); }, [
    { t: 'gust', dir: -1 },
    { t: 'rocket', look: 'balloon', col: 9, row: 3, needs: PARTS, built: true, done: '' },
    { t: 'torch', id: 'fireA', col: 6, row: 2 },
    { t: 'torch', id: 'fireB', col: 13, row: 8 },
    { t: 'tug', id: 'anchor', col: 15, rows: [4, 5, 6], at: [[14, 5]], msg: 'HEAVE! The anchor rope comes free. Up, up, up!' },
    feather(3, 8, 2),
    exit('done', s => s.flags.anchor && s.flags.feather, 'Do not forget the storm feather!'),
  ], {
    goal: s => !all(s, ['fireA', 'fireB']) ? 'Goal: warm the air: light both lamps (' + count(s, ['fireA', 'fireB']) + ' of 2)' : !s.flags.anchor ? 'Goal: both pull the anchor rope together' : !s.flags.feather ? 'Goal: pick up the storm feather' : 'Goal: both walk to the right edge',
    intro: 'Dad: light the lamps with FIRE. Then you both pull the anchor rope.',
  });

  // ---------------------------------------------------------------- Stage 39: the First Island
  const f1 = isle('F1', 'The First Island', g => { gap(g, 8, 13); g.rect(10, 1, 11, 2, '.'); }, [
    { t: 'npc', id: 'beetle6', kind: 'beetle', name: 'Golden Beetle', col: 3, row: 8,
      talk: () => ({ lines: ['Bzz! Welcome to the sky. Take the glider and the bellows.', 'Son glides from the swirls. Dad puffs clouds and weather vanes!'] }) },
    { t: 'perch', col: 17, row: 2 },
    { t: 'pickup', id: 'glider', tool: 'glider', col: 4, row: 7, msg: 'THE FEATHER GLIDER! Son: stand on a swirl and HOLD your ACTION key.' },
    { t: 'pickup', id: 'bellows', tool: 'bellows', col: 4, row: 3, msg: 'THE WIND BELLOWS! Dad: press ACTION by a cloud to puff it across.' },
    updraft(7, 2),
    updraft(10, 2),                                            // and the way back off the little island
    flip('tryGlide', 11, 1, 'DING! Lovely gliding!'),
    { t: 'cloud', id: 'raft', a: [8, 4], b: [12, 4], flag: 'tryPuff' },
    feather(16, 8, 3),
    exit('done', s => all(s, ['tryGlide', 'tryPuff', 'feather']), 'Try the glider on the star, puff the cloud across, and take the feather!'),
  ], {
    goal: s => !all(s, ['tryGlide', 'tryPuff']) ? 'Goal: glide to the star, and puff the cloud across' : !s.flags.feather ? 'Goal: pick up the storm feather' : 'Goal: both walk to the right edge',
    intro: 'Islands in the sky! Pick up your new gear.',
    hint: 'Hint: Son holds ACTION on the swirl and steers to the star. Dad presses ACTION next to the cloud.',
  });

  // ---------------------------------------------------------------- Stage 40: Weather Vane Gardens
  const g1 = isle('G1', 'The First Garden', g => { gap(g, 7, 15); }, [
    vane('va', 4, 3, { spoil: true }),
    updraft(6, 5),
    lane('va', 7, 15),
    flip('swA', 17, 2, 'CLUNK! A bridge slides out for Dad!'),
    { t: 'bridge', id: 'br6a', needs: ['swA'], tiles: strip(7, 15), ch: 'b', msg: 'Walk across, Dad!' },
    exit('G2'),
  ], {
    goal: s => !s.flags.swA ? 'Goal: aim the wind, then glide to the star' : 'Goal: both walk to the right edge',
    intro: 'Too far to glide alone! Dad: puff the vane until the wind blows right.',
  });
  const g2 = isle('G2', 'The Windy Garden', g => { gap(g, 8, 15); g.set(4, 1, 'T'); g.set(4, 3, 'T'); g.rect(1, 3, 3, 3, 'T'); g.rect(0, 8, 0, 9, '.'); }, [
    { t: 'hidden', id: 'hdK', col: 0, rows: [8, 9], to: 'KS', msg: 'Whoosh! A rainbow leads to a hidden island!' },
    { t: 'wall', id: 'rk7', kind: 'rock', col: 4, rows: [2] },
    vane('vb', 2, 1),
    { t: 'mound', id: 'mWind', col: 5, row: 7, real: true, gives: 'windDug', found: 'Son dug, and WHOOSH! Wind comes rushing out!' },
    updraft(7, 5, { after: 'windDug' }),
    lane('vb', 8, 15),
    flip('swB', 17, 8, 'CLUNK! Another bridge slides out!'),
    { t: 'bridge', id: 'br6b', needs: ['swB'], tiles: strip(8, 15), ch: 'b', msg: 'Come on over, Dad!' },
    feather(17, 2, 4),
    exit('done', s => s.flags.feather, 'Do not forget the storm feather!'),
  ], {
    goal: s => !s.flags.windDug ? 'Goal: find the buried wind' : !s.flags.swB ? 'Goal: aim the wind, then glide to the star' : !s.flags.feather ? 'Goal: pick up the storm feather' : 'Goal: both walk to the right edge',
    intro: 'No wind here at all! Something sparkles in the dirt.',
    hint: 'Hint: Son digs. Dad smashes the cracked rock and puffs the vane behind it.',
  });
  const ks = {
    id: 'KS', name: 'The Rainbow Island', theme: 'sky', hidden: true, music: 'garden', glitter: [[4, 2], [9, 8], [13, 3], [6, 6]],
    grid: grid('.', 'C', g => { g.rect(19, 4, 19, 6, '.'); }),
    start: start(16, 5, 16, 6),
    ents: [{ t: 'pickup', id: 'rainbow-kite', col: 6, row: 5 }, { t: 'exit', zone: [18, 4, 19, 6], to: 'back' }],
    goal: s => s.inv && s.inv.collectibles.includes('rainbow-kite') ? 'Goal: both head back (right edge)' : 'Goal: a secret island! Look around',
  };

  // ---------------------------------------------------------------- Stage 41: Cloud Ferry
  const h1 = isle('H1', 'The Cloud Harbour', g => { gap(g, 5, 9); gap(g, 12, 16); g.rect(14, 1, 15, 2, '.'); }, [
    { t: 'cloud', id: 'ferryA', a: [5, 4], b: [8, 4], blows: true },
    updraft(11, 2),
    updraft(15, 2),                                            // ways back, so a glide never strands anyone
    updraft(17, 2),
    flip('untie', 14, 1, 'SNAP! The second cloud is free!'),
    { t: 'cloud', id: 'ferryB', a: [12, 4], b: [15, 4], tied: 'untie' },
    feather(17, 8, 5),
    exit('done', s => s.flags.feather, 'Do not forget the storm feather!'),
  ], {
    goal: s => !s.flags.untie ? 'Goal: ferry across, then glide to the star' : !s.flags.feather ? 'Goal: pick up the storm feather' : 'Goal: both walk to the right edge',
    intro: 'Stand on a cloud together. Dad: press ACTION to puff it along!',
    hint: 'Hint: stand on the cloud, then Dad presses ACTION. If it blows back, puff again.',
  });

  // ---------------------------------------------------------------- Stage 43: the Empty Nest
  const n1 = isle('N1', 'The Empty Nest', g => { gap(g, 8, 12); }, [
    { t: 'gust', dir: -1 },
    { t: 'rocket', look: 'nest', col: 3, row: 3, needs: ['egg'], done: 'The egg is safe in the nest! But it will only hatch with its parent there...' },
    { t: 'cloud', id: 'ferryN', a: [8, 4], b: [11, 4] },
    { t: 'mound', id: 'shell1', col: 14, row: 2, real: false, joke: 'A bit of eggshell! The egg came this way.' },
    { t: 'mound', id: 'shell2', col: 17, row: 3, real: false, joke: 'More eggshell... and an old sock. Keep looking!' },
    { t: 'mound', id: 'mEgg', col: 14, row: 8, real: true, gives: 'eggDug', found: 'Son dug up the EGG! It is warm and safe.' },
    { t: 'part', id: 'egg', part: 'egg', who: 'dad', col: 16, row: 8, hidden: 'eggDug', name: 'the big egg', goal: 'nest' },
    feather(16, 1, 7),
    exit('done', s => s.flags.in_egg && s.flags.feather, 'The egg must be in the nest, and do not forget the feather!'),
  ], {
    goal: s => !s.flags.eggDug ? 'Goal: follow the eggshells and dig out the egg' : !s.flags.in_egg ? 'Goal: Dad carries the egg to the nest' : !s.flags.feather ? 'Goal: pick up the storm feather' : 'Goal: both walk to the right edge',
    intro: 'An empty nest! So THAT is why the condor is so cranky.',
    hint: 'Hint: puff across on the cloud. Son digs at the sparkles. The egg is heavy: that is Dad\'s job.',
  });

  // ---------------------------------------------------------------- Stage 44: Eye of the Storm
  const boss = isle('EY', 'Eye of the Storm', () => {}, [
    { t: 'vane', id: 'vz', col: 9, row: 8, dirs: ['up', 'left', 'right'] },
    updraft(4, 8, { on: 'vz', dir: 'left' }),
    updraft(15, 8, { on: 'vz', dir: 'right' }),
    { t: 'eggnest', col: 9, row: 2, after: 'condorCalm' },
    { t: 'boss', id: 'condorFight', kind: 'condor', name: 'Cranky Condor', a: [6, 4], b: [13, 4], hp: 10, speed: 0.35, flag: 'condorCalm' },
    exit('finish', s => s.flags.eggHome, 'Not until the egg is home with the condor!'),
  ], {
    start: start(3, 7, 2, 7),
    goal: s => s.flags.eggHome ? 'Goal: both walk to the right edge to fly home' : s.flags.condorCalm ? 'Goal: put the egg back together' : 'Goal: Dad puffs the storm away, Son brings feathers',
    intro: 'The Cranky Storm Condor! Dad: puff him with the bellows to blow his storm away.',
    hint: 'Hint: dodge the red circles. Puff the vane, then Son glides from the swirl up to the condor.',
  });

  Object.assign(C.stages, {
    37: { name: 'The Storm Returns', start: 'V1', rooms: { V1: v1 } },
    38: { name: 'Up, Up, Up', start: 'V2', rooms: { V2: v2 } },
    39: { name: 'The First Island', start: 'F1', rooms: { F1: f1 } },
    40: { name: 'Weather Vane Gardens', start: 'G1', rooms: { G1: g1, G2: g2, KS: ks } },
    41: { name: 'Cloud Ferry', start: 'H1', rooms: { H1: h1 } },
    43: { name: 'The Empty Nest', start: 'N1', rooms: { N1: n1 } },
    44: { name: 'Eye of the Storm', start: 'EY', rooms: { EY: boss },
      finale: { title: 'Chapter Six complete!', lines: ['The sky is calm again. The condor flies you home,', 'then points its beak at a dark cave', 'in the mountain. What is down there?'] } },
  });
  Object.assign(C.COLLECTIBLES, {
    'rainbow-kite': { name: 'A kite that caught a rainbow', text: 'It refuses to let go. The rainbow does not seem to mind.' },
  });
})();
