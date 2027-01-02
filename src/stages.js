// The list of stages: 1 to 8 are Chapter One, 9 to 13 are Chapter Two, 14 to 19 are Chapter Three, 20 to 28 are Chapter Four, 29 to 36 are Chapter Five, 37 to 44 are Chapter Six. Only stages marked ready can be played so far .
// "grants" is what the family would normally have by the time they reach that stage.
// The test menu (?test) uses it so a stage can be tried on its own.
const Stages = (() => {
  // What the family has by a Chapter Two stage: everything from Chapter One, plus what is listed.
  const two = extra => ({ tools: ['net', 'shovel', 'lantern', 'hook'].concat(extra), helped: ['fishmonger', 'baker'] });
  const three = extra => two(['hammer', 'boots'].concat(extra));
  const four = extra => three(['launcher'].concat(extra));
  const desert = (id, name, extra) => ({ id, name, ready: true, grants: four(extra === undefined ? ['mirror'] : extra) });
  const space = (id, name, extra) => ({ id, name, ready: true, grants: four(['mirror'].concat(extra || [])) });
  // Chapter Six: everything so far, plus the glider and bellows once they are found.
  const air = (id, name, extra, more) => Object.assign({ id, name, ready: true, grants: four(['mirror', 'jetpack', 'lasso'].concat(extra || [])) }, more);
  const GEAR = ['glider', 'bellows'];
  const cave = (id, name, extra) => ({ id, name, ready: true, grants: four(['mirror'].concat(extra === undefined ? ['jar', 'shell'] : extra)) });
  const LIST = [
    { id: 1, name: "Fishmonger's Bridge", ready: true, hasCheckpoint: true, grants: { tools: [], helped: [] } },
    { id: 2, name: 'Net Fishing', ready: true, grants: { tools: ['net'], helped: ['fishmonger'] } },
    { id: 3, name: "The Baker's Flour", ready: true, grants: { tools: ['net'], helped: ['fishmonger'] } },
    { id: 4, name: 'Digging', ready: true, grants: { tools: ['net', 'shovel'], helped: ['fishmonger', 'baker'] } },
    { id: 5, name: 'The Cave', ready: true, grants: { tools: ['net', 'shovel', 'lantern'], helped: ['fishmonger', 'baker'] } },
    { id: 6, name: 'The Hidden Tunnel', ready: true, grants: { tools: ['net', 'shovel', 'lantern', 'hook'], helped: ['fishmonger', 'baker'] } },
    { id: 7, name: 'Raft Run', ready: true, hasCheckpoint: true, grants: { tools: ['net', 'shovel', 'lantern', 'hook'], helped: ['fishmonger', 'baker'] } },
    { id: 8, name: 'The Village Gate', ready: true, grants: { tools: ['net', 'shovel', 'lantern', 'hook'], helped: ['fishmonger', 'baker'] } },
    { id: 9, name: 'Cinder Mountain', ready: true, grants: two([]) },
    { id: 10, name: 'The Frosty Tunnels', ready: true, grants: two(['hammer']) },
    { id: 11, name: 'The Lava River', ready: true, grants: two(['hammer']) },
    { id: 12, name: 'Big Ember', ready: true, grants: two(['hammer']) },
    { id: 13, name: 'The Way Home', ready: true, grants: two(['hammer', 'boots']) },
    { id: 14, name: 'Snowdrop Village', ready: true, grants: three([]) },
    { id: 15, name: 'The Whispering Pines', ready: true, grants: three(['launcher']) },
    { id: 16, name: 'The Frozen Lake', ready: true, grants: three(['launcher']) },
    { id: 17, name: 'The Cliff Ride', ready: true, sled: 'ride', hasCheckpoint: true, grants: three(['launcher']) },
    { id: 18, name: 'The Snow Giant', ready: true, sled: 'giant', grants: three(['launcher']) },
    { id: 19, name: 'Faces for Everyone', ready: true, grants: three(['launcher']) },
    desert(20, 'Palm Hollow', []), desert(21, 'The Lost Dunes'), desert(22, 'The Ring Door'), desert(23, 'The Hall of Sunbeams'),
    desert(24, 'The Scale Room'), desert(25, 'The Hidden Path'), desert(26, 'The Water Steps'), desert(27, "The Pharaoh's Court"),
    desert(28, 'The Great Boulder Escape'),
    space(29, "The Mouse's Message"), space(30, 'Build the Rocket'), space(31, 'Stinky Fuel'), space(32, 'Moon Landing'),
    space(33, 'Cheese Bridge', ['jetpack', 'lasso']), space(34, 'Crater Lift', ['jetpack', 'lasso']),
    space(35, "The Owl's Hideout", ['jetpack', 'lasso']), space(36, "The Owl's Big Rocket", ['jetpack', 'lasso']),
    air(37, 'The Storm Returns'), air(38, 'Up, Up, Up'), air(39, 'The First Island'), air(40, 'Weather Vane Gardens', GEAR), air(41, 'Cloud Ferry', GEAR),
    air(42, 'The Long Glide', GEAR, { sled: 'glide', hasCheckpoint: true }), air(43, 'The Empty Nest', GEAR), air(44, 'Eye of the Storm', GEAR),
    cave(45, 'The Cave Mouth', []), cave(46, 'Mushroom Grotto', []), cave(47, 'Dripping Falls', ['jar']), cave(48, 'Crystal Echo Hall'),
    cave(49, 'The Underground River'), cave(50, 'Mine Cart Rails'), cave(51, 'The Sleeping Guardian'), cave(52, 'The Glowing Water Escape'),
  ];
  const byId = id => LIST.find(s => s.id === id) || null;
  // The first stage that can be played, for New Game.
  const firstPlayable = () => LIST.find(s => s.ready);
  const CHAPTERS = [
    { n: 1, name: 'The Broken Bridges', first: 1, last: 8 },
    { n: 2, name: 'Cinder Mountain', first: 9, last: 13 },
    { n: 3, name: 'The Frozen Tundra', first: 14, last: 19 },
    { n: 4, name: "The Pharaoh's Mystery", first: 20, last: 28 },
    { n: 5, name: 'The Cheesy Moon', first: 29, last: 36 },
    { n: 6, name: 'The Cranky Storm Condor', first: 37, last: 44 },
    { n: 7, name: 'The Glowing Cave', first: 45, last: 52 },
  ];
  // The chapters a family can replay. "end" is the last stage a replay plays: the chapter's last one,
  // or, in a chapter the story has not finished, the last stage the family got through.
  function replayable(save) {
    if (!save) return [];
    return CHAPTERS.map(c => {
      const finished = save.stage > c.last || (save.stage === c.last && save.checkpoint === 1);
      return Object.assign({ finished, end: finished ? c.last : save.stage - 1 }, c);
    }).filter(c => c.end >= c.first);
  }
  return { LIST, CHAPTERS, byId, firstPlayable, replayable };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Stages;
