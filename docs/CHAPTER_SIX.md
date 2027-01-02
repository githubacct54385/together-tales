# Chapter Six: the Cranky Storm Condor

The sky, stages 37 to 44. The Cranky Storm Condor lost its egg, so it stole the storm crystal that keeps the weather calm. The heroes find the egg, calm the condor and bring the crystal home.

## New gear
- **Feather glider (Son):** stand on a swirl of wind and hold ACTION. A glide lasts about 7 tiles; a wind stream carries him further. If it runs out over open sky he floats back to where he was.
- **Wind bellows (Dad):** ACTION puffs a weather vane (the wind blows where it points) or a cloud raft (it carries whoever stands on it). Dad can call a cloud from either side.

## Stages
| Stage | Name | What happens |
|---|---|---|
| 37 | The Storm Returns | Friends help build a balloon. Silly Shop stall. |
| 38 | Up, Up, Up | Light the lamps, pull the anchor rope together. |
| 39 | The First Island | Pick up the glider and bellows and try both. |
| 40 | Weather Vane Gardens | Aim the wind, then glide. Secret Rainbow Island. |
| 41 | Cloud Ferry | Ferry each other on cloud rafts. |
| 42 | The Long Glide | A ride stage (`src/sled.js`, kind `glide`). Nobody can lose. |
| 43 | The Empty Nest | Follow eggshells, dig out the egg, carry it to the nest. |
| 44 | Eye of the Storm | The condor. Dad puffs the storm off him (3 times), Son glides up with the 7 feathers, then both put the egg back. |

Each of stages 37 to 43 gives one storm feather, and the stage cannot be finished without it.

The condor shows up in every level: a passing shadow, watching from a perch, gusts (warned 2.5 seconds ahead, and they never push anyone off an island), spinning a vane back once and blowing a cloud back once.

The ending: the egg hatches, and the condor points at a dark cave, which leads into Chapter Seven.

## Code
`src/chapter6.js` is the rooms, `src/sky.js` is the glider, bellows, clouds, condor and its art. `test/chapter6.test.js` plays the whole chapter.
