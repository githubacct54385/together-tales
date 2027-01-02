// Chapter Five content: the Cheesy Moon (stages 29 to 36). Data only; adventure.js runs it, and the jetpack, the star
// lasso, the rocket and the owl are in space.js.
// The moon has lost its cheesiness. Munchkin the Moon Mouse asks for help.
(() => {
  const C = typeof Chapter1 !== 'undefined' ? Chapter1 : require('./chapter1.js');
  const { COLS, ROWS, px, py, grid } = C;
  const MOUSE = 'Munchkin';                    // the mouse's short name: "Munchkin the Moon Mouse"
  const keys = who => (typeof Options !== 'undefined' ? Options.controls(who) : { actName: 'ACTION' });
  const all = (s, list) => list.every(k => s.flags[k]);
  const count = (s, list) => list.filter(k => s.flags[k]).length;
  const start = (dc, dr, sc, sr) => ({ dad: [px(dc), py(dr)], son: [px(sc), py(sr)] });
  const doorway = g => g.rect(COLS - 1, 4, COLS - 1, 6, '.');
  const chasm = (g, c0, c1) => g.rect(c0, 1, c1, ROWS - 2, 'C');
  const block = (c0, c1) => [c0, c1].flatMap(c => [4, 5, 6].map(r => [c, r]));
  const strip = (c0, c1) => Array.from({ length: c1 - c0 + 1 }, (_, i) => c0 + i).flatMap(c => [4, 5, 6].map(r => [c, r]));
  const home = (id, name, build, ents, extra) => Object.assign({ id, name, start: start(2, 5, 2, 6), ents, grid: grid('.', 'T', g => { doorway(g); build(g); }) }, extra);
  const moon = (id, name, build, ents, extra) => Object.assign({ id, name, theme: 'moon', start: start(2, 5, 2, 6), ents, grid: grid('.', '#', g => { doorway(g); build(g); }) }, extra);
  const exit = (to, need, msg) => ({ t: 'exit', zone: [18, 4, 19, 6], to, need, msg });
  const pot = (col, row) => ({ t: 'pot', col, row });

  // ---------------------------------------------------------------- Stage 29: the Mouse's Message
  const m1 = home('M1', 'Home', () => {}, [
    { t: 'shop', col: 2, row: 1 },
    { t: 'npc', id: 'munchkin0', kind: 'mouse', name: MOUSE + ' the Moon Mouse', col: 10, row: 4,
      mark: s => !s.flags.mission,
      talk: s => s.flags.mission ? { lines: ['Both of you, walk to the right edge. We have a rocket to build!'] } : {
        lines: ['Squeak! I am ' + MOUSE + ' the Moon Mouse, and I have TERRIBLE news.',
          'The moon has lost its cheesiness! It is just... rocks now. Boring rocks!',
          'A space owl with an eye patch took it. Owls are very bad news for mice.',
          'Will you help me? First we need a rocket. A CHEESE rocket, of course.'],
        done: api => { api.flag('mission'); api.toast('New goal: build a cheese rocket!'); },
      } },
    exit('done', s => s.flags.mission, 'Talk to ' + MOUSE + ' first!'),
  ], {
    goal: s => s.flags.mission ? 'Goal: both walk to the right edge' : 'Goal: talk to ' + MOUSE,
    intro: 'Somebody small is waiting for you. Walk up and press your ACTION key.',
  });

  // ---------------------------------------------------------------- Stage 30: Build the Rocket
  const PARTS = ['nose', 'engine', 'wingL', 'wingR'];
  const IN = PARTS.map(p => 'in_' + p);
  const m2 = home('M2', 'The Rocket Field', g => {
    g.rect(15, 1, 15, 2, 'T'); g.set(15, 2, 'g'); g.rect(15, 3, 18, 3, 'T');          // only the son squeezes in here
    g.rect(15, 7, 18, 7, 'T'); g.set(15, 9, 'T');                                     // behind the cracked rocks
    g.rect(5, 1, 5, 3, 'T'); g.set(5, 2, '.'); g.rect(1, 3, 4, 3, 'T');               // behind the plate gate
  }, [
    { t: 'rocket', col: 9, row: 3, needs: PARTS, done: 'The rocket is built! It is a very fine cheese rocket.' },
    { t: 'part', id: 'nose', part: 'nose', who: 'son', col: 17, row: 1, name: 'the nose cone' },
    { t: 'wall', id: 'rk', kind: 'rock', col: 15, rows: [8] },
    { t: 'part', id: 'wingL', part: 'wingL', who: 'dad', col: 17, row: 9, name: 'a big cheese wing' },
    { t: 'plate', id: 'p1', col: 7, row: 7 },
    { t: 'gate', id: 'g1', col: 5, rows: [2], by: ['p1'], latch: true },
    { t: 'part', id: 'engine', part: 'engine', who: 'dad', col: 2, row: 1, name: 'the heavy engine' },
    { t: 'mound', id: 'mWing', col: 3, row: 8, real: true, gives: 'wingDug', found: 'Son dug up the other wing!' },
    { t: 'part', id: 'wingR', part: 'wingR', who: 'son', col: 5, row: 8, hidden: 'wingDug', name: 'the little wing' },
    exit('done', s => all(s, IN), 'The rocket is not finished yet!'),
  ], {
    goal: s => all(s, IN) ? 'Goal: both walk to the right edge' : 'Goal: build the rocket (' + count(s, IN) + ' of 4 pieces)',
    intro: 'Find the cheese pieces and carry each one to the rocket.',
    hint: 'Hint: Dad carries big pieces, the little one carries small ones. Dig, smash and squeeze!',
  });

  // ---------------------------------------------------------------- Stage 31: Stinky Fuel
  const CHEESE = ['cheeseA', 'cheeseB', 'cheeseC'];
  const FULL = CHEESE.map(p => 'in_' + p);
  const m3 = home('M3', 'Stinky Fuel', g => {
    g.rect(13, 1, 13, 3, 'C'); g.rect(13, 4, 15, 4, 'C'); g.rect(16, 1, 16, 4, 'T');  // a ledge across a gap
    g.rect(15, 7, 18, 7, 'T'); g.set(15, 9, 'T');                                     // behind the boards
  }, [
    { t: 'rocket', col: 9, row: 3, needs: CHEESE, built: true, done: '3... 2... 1... BLAST OFF! To the moon!' },
    { t: 'wall', id: 'boards', kind: 'wood', col: 15, rows: [8] },
    { t: 'part', id: 'cheeseA', part: 'cheese', who: 'dad', col: 17, row: 9, name: 'a giant stinky wheel' },
    { t: 'post', col: 14, row: 2, from: [11, 1, 12, 3], land: [14, 3], home: [12, 3], back: [14, 1, 15, 3] },
    { t: 'part', id: 'cheeseB', part: 'cheese', who: 'son', col: 15, row: 1, name: 'a very smelly cheese' },
    { t: 'mound', id: 'mCheese', col: 3, row: 8, real: true, gives: 'cheeseDug', found: 'PHEW! Son dug up the stinkiest cheese ever!' },
    { t: 'part', id: 'cheeseC', part: 'cheese', who: 'son', col: 5, row: 8, hidden: 'cheeseDug', name: 'the stinkiest cheese' },
    exit('done', s => all(s, FULL), 'The tank is not full yet!'),
  ], {
    goal: s => all(s, FULL) ? 'Goal: both walk to the right edge to blast off' : 'Goal: fill the tank with stinky cheese (' + count(s, FULL) + ' of 3)',
    intro: 'The rocket runs on STINKY cheese. Find the three smelliest ones!',
    hint: 'Hint: burn the boards, hook across the gap, and dig at the sparkle.',
  });

  // ---------------------------------------------------------------- Stage 32: Moon Landing
  const m4 = moon('M4', 'Moon Landing', g => {
    g.rect(10, 1, 11, 2, 'H');                                                        // a high ledge: only a jetpack gets up
    chasm(g, 14, 15);
  }, [
    pot(4, 8),
    { t: 'npc', id: 'munchkin1', kind: 'mouse', name: MOUSE, col: 5, row: 2,
      talk: () => ({ lines: ['We made it! Grab the gear: a cheese jetpack and a star lasso.', 'The jetpack drinks cheese. Fill up at any cheese pot!'] }) },
    { t: 'npc', id: 'brie', kind: 'mouse', look: 'brie', name: 'Brie', col: 5, row: 6,
      talk: () => ({ lines: ['The moon tastes of NOTHING since that owl came. Nothing!', 'He flew off that way, in a very big rocket.'] }) },
    { t: 'pickup', id: 'jetpack', tool: 'jetpack', col: 8, row: 8, msg: 'THE CHEESE JETPACK! Son: HOLD your ACTION key to fly.' },
    { t: 'pickup', id: 'lasso', tool: 'lasso', col: 11, row: 8, msg: 'THE STAR LASSO! Dad: press ACTION to grab floating cheese.' },
    { t: 'flip', id: 'tryFly', col: 11, row: 1, msg: 'DING! Great flying!' },
    { t: 'cblock', id: 'tryRope', col: 12, row: 3, drop: [12, 3], tiles: block(14, 15), loose: true, msg: 'YEEHAW! The cheese block makes a bridge!' },
    exit('done', s => all(s, ['tryFly', 'tryRope']), 'Try your new gear first: fly to the star, and lasso the cheese block!'),
  ], {
    goal: s => !all(s, ['tryFly', 'tryRope']) ? 'Goal: fly to the high star, and lasso the cheese' : 'Goal: both walk to the right edge',
    intro: 'The MOON! Say hello, then pick up your new gear.',
    hint: 'Hint: Son holds ACTION to fly up to the ledge. Dad presses ACTION near the cheese block.',
  });

  // ---------------------------------------------------------------- Stage 33: Cheese Bridge
  const m5 = moon('M5', 'Cheese Bridge', g => { chasm(g, 7, 8); chasm(g, 13, 14); g.rect(0, 8, 0, 9, '#'); }, [
    { t: 'hidden', id: 'hdM', col: 0, rows: [8, 9], to: 'MS', msg: 'Crumble! A tiny room that smells amazing!' },
    pot(3, 8), pot(10, 8),
    { t: 'cblock', id: 'br1', col: 8, row: 2, drop: [5, 3], tiles: block(7, 8), msg: 'The first bridge! Walk across, Dad.' },
    { t: 'cblock', id: 'br2', col: 14, row: 8, drop: [11, 7], tiles: block(13, 14), msg: 'The second bridge! Cheese engineering!' },
    { t: 'slime', id: 'sM', a: [11, 2], b: [11, 5], speed: 0.25 },
    exit('done'),
  ], {
    goal: s => !all(s, ['br1', 'br2']) ? 'Goal: build the cheese bridges (' + count(s, ['br1', 'br2']) + ' of 2)' : 'Goal: both walk to the right edge',
    intro: 'Son: fly INTO a floating cheese to knock it loose. Dad: lasso it!',
    hint: 'Hint: hold ' + keys('son').actName + ' to fly. When the cheese drops, Dad presses ACTION near it.',
  });
  const ms = {
    id: 'MS', name: 'The Secret Cheese Cellar', theme: 'moon', hidden: true, music: 'garden', glitter: [[4, 2], [9, 8], [13, 3], [6, 6]],
    grid: grid('.', '#', g => { g.rect(19, 4, 19, 6, '.'); }),
    start: start(16, 5, 16, 6),
    ents: [{ t: 'pickup', id: 'space-cheese', col: 6, row: 5 }, { t: 'exit', zone: [18, 4, 19, 6], to: 'back' }],
    goal: s => s.inv && s.inv.collectibles.includes('space-cheese') ? 'Goal: both head back (right edge)' : 'Goal: a secret room! Look around',
  };

  // ---------------------------------------------------------------- Stage 34: Crater Lift
  const l1 = moon('L1', 'The First Lift', g => { chasm(g, 9, 12); }, [
    pot(3, 8),
    { t: 'swing', id: 'lift1', tiles: [[10, 2], [11, 2], [10, 3], [11, 3]] },
    { t: 'flip', id: 'sw1', col: 11, row: 2, on: 'lift1', msg: 'CLUNK! A bridge slides out for Dad!' },
    { t: 'bridge', id: 'lb1', needs: ['sw1'], tiles: strip(9, 12), ch: 'b', msg: 'Walk across, Dad!' },
    exit('L2'),
  ], {
    goal: s => !s.flags.sw1 ? 'Goal: hold the lift still, then fly up to the switch' : 'Goal: both walk to the right edge',
    intro: 'Dad: press and HOLD ACTION to lasso the swinging lift. Son: fly to its switch!',
    hint: 'Hint: the lift only stays still while Dad keeps holding ACTION.',
  });
  const l2 = moon('L2', 'The Double Lift', g => { chasm(g, 8, 13); g.rect(10, 1, 11, 2, 'H'); }, [
    pot(3, 2),
    { t: 'flip', id: 'sw2', col: 11, row: 1, msg: 'CLICK! One switch down.' },
    { t: 'swing', id: 'lift2', tiles: [[10, 8], [11, 8], [10, 9], [11, 9]] },
    { t: 'flip', id: 'sw3', col: 11, row: 8, on: 'lift2', msg: 'CLICK! Another switch down.' },
    { t: 'bridge', id: 'lb2', needs: ['sw2', 'sw3'], tiles: strip(8, 13), ch: 'b', msg: 'Both switches! The long bridge slides out!' },
    exit('done'),
  ], {
    goal: s => !all(s, ['sw2', 'sw3']) ? 'Goal: press both switches (' + count(s, ['sw2', 'sw3']) + ' of 2)' : 'Goal: both walk to the right edge',
    intro: 'Two switches this time. One is up high, and one is on a swinging lift.',
  });

  // ---------------------------------------------------------------- Stage 35: the Owl's Hideout
  const o1 = moon('O1', "The Owl's Front Door", g => { g.rect(5, 1, 5, ROWS - 2, '#'); g.rect(5, 4, 5, 6, '.'); chasm(g, 10, 11); }, [
    { t: 'wall', id: 'door1', kind: 'rock', col: 5, rows: [4, 5, 6] },
    pot(7, 2),
    { t: 'cblock', id: 'br3', col: 11, row: 1, drop: [8, 8], tiles: block(10, 11), msg: 'A cheese bridge, right into the hideout!' },
    { t: 'slime', id: 'sO1', a: [14, 2], b: [14, 8], speed: 0.3 },
    exit('O2'),
  ], {
    goal: s => !s.flags.door1 ? 'Goal: smash the cracked rocks' : !s.flags.br3 ? 'Goal: build a cheese bridge' : 'Goal: both walk to the right edge',
    intro: 'Feathers everywhere... this is the owl\'s hideout!',
  });
  const o2 = moon('O2', 'The Rocket Hangar', g => { chasm(g, 8, 11); g.rect(15, 1, 15, ROWS - 2, '#'); g.rect(15, 4, 15, 6, '.'); }, [
    pot(3, 8),
    { t: 'swing', id: 'lift3', tiles: [[9, 8], [10, 8], [9, 9], [10, 9]] },
    { t: 'flip', id: 'sw4', col: 10, row: 8, on: 'lift3', msg: 'CLUNK! The bridge slides out!' },
    { t: 'bridge', id: 'lb3', needs: ['sw4'], tiles: strip(8, 11), ch: 'b', msg: 'Across you go!' },
    { t: 'wall', id: 'icy', kind: 'ice', col: 15, rows: [4, 5, 6] },
    { t: 'slime', id: 'sO2', a: [13, 2], b: [13, 8], speed: 0.3 },
    exit('done'),
  ], {
    goal: s => !s.flags.sw4 ? 'Goal: lasso the lift and flip its switch' : !s.flags.icy ? 'Goal: melt the icy door' : 'Goal: both walk to the right edge',
    intro: 'One more lift, and a frozen door. Your old tools still work!',
  });

  // ---------------------------------------------------------------- Stage 36: the Owl's Big Rocket
  const boss = moon('OB', "The Owl's Big Rocket", () => {}, [
    pot(2, 8), pot(17, 8),
    { t: 'boss', id: 'owlFight', kind: 'owl', name: 'Space Owl', a: [7, 4], b: [13, 4], hp: 9, speed: 0.35, flag: 'owlDown' },
    exit('finish', s => s.flags.owlDown, 'Not until the owl gives the cheese back!'),
  ], {
    start: start(3, 7, 3, 8),
    goal: s => s.flags.owlDown ? 'Goal: both walk to the right edge to fly home' : 'Son flies up to flip the eye patch, then Dad lassos!',
    intro: 'The Space Owl! Son: fly up to the window and flip his patch over his good eye.',
    hint: 'Hint: dodge the red circles. When the bubble pops, flip the patch, then Dad presses ACTION.',
  });

  Object.assign(C.stages, {
    29: { name: "The Mouse's Message", start: 'M1', rooms: { M1: m1 } },
    30: { name: 'Build the Rocket', start: 'M2', rooms: { M2: m2 } },
    31: { name: 'Stinky Fuel', start: 'M3', rooms: { M3: m3 } },
    32: { name: 'Moon Landing', start: 'M4', rooms: { M4: m4 } },
    33: { name: 'Cheese Bridge', start: 'M5', rooms: { M5: m5, MS: ms } },
    34: { name: 'Crater Lift', start: 'L1', rooms: { L1: l1, L2: l2 } },
    35: { name: "The Owl's Hideout", start: 'O1', rooms: { O1: o1, O2: o2 } },
    36: { name: "The Owl's Big Rocket", start: 'OB', rooms: { OB: boss },
      finale: { title: 'Chapter Five complete!', lines: ['The moon is cheesy again! The owl says sorry', 'and asks for just one tiny nibble.', 'Munchkin the Moon Mouse thanks you, heroes!'] } },
  });
  Object.assign(C.COLLECTIBLES, {
    'space-cheese': { name: 'A cube of space cheese', text: 'It floats. It glows. Nobody is brave enough to smell it twice.' },
  });
})();
