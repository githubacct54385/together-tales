# Together Tales

A two-player browser adventure for a parent and a kid, sharing one keyboard. Dad is strong, Son is small, and the puzzles need both of you. It was made with a 6-year-old in mind.

## ▶ [Play the game](https://githubacct54385.github.io/together-tales/)

No install and no account. Grab a keyboard and sit side by side.

![Main menu](docs/screenshots/menu.png)

## The adventure

Seven chapters, played in order. New Game starts at Chapter One and saves as you go.

| Chapter | Where you go | What's new |
|---|---|---|
| 1. The broken bridges (stages 1–8) | A cut-off village | The grappling hook, push and pull blocks, a raft run |
| 2. Cinder Mountain (9–13) | A volcano | Dad's Fire and Ice Hammer, lava boots |
| 3. The Frozen Tundra (14–19) | A village of snowmen | Son's snowball launcher, a reindeer sled ride |
| 4. The Pharaoh's Mystery (20–28) | A desert and a pyramid | Son's Sun Mirror |
| 5. The Cheesy Moon (29–36) | Space | Son's cheese jetpack, Dad's star lasso |
| 6. The Cranky Storm Condor (37–44) | Sky | Son's feather glider, Dad's wind bellows |
| 7. The Glowing Cave (45–52) | A cave | Son's Glow Jar, Dad's Shell Shield |

**Replay a Chapter** on the main menu plays a finished chapter again, every stage in order. Its **Stages** button picks out just one.

Along the way there are side quests, hidden rooms, treasure chests and collectibles, plus coins to spend on silly outfits in the shop.

## Controls

| | Dad | Son |
|---|---|---|
| Move | Arrow keys | W A S D |
| Action | Right Shift or `/` | E |

- **Esc or P** pauses. **M** opens the map.
- **Swap keyboard sides** in Options if your child would rather sit on the right. The on-screen hints follow.
- **Hammer (Dad):** Enter switches between fire and ice (Q when sides are swapped).
- **Blocks:** stand next to one and hold your action key to grab it.
- **Stuck rock or block?** Ring the brass bell in that room and it goes back.

## Made for playing together

- **Easy is the default**, with slower threats and longer warnings. Normal and Hard are in Options.
- Music and sound effects can each be switched off.
- Messages and hints sit under the room, so they don't cover where you walk.

## Saving

Progress saves in your browser automatically. **Export Save** downloads a small file, and **Import Save** loads it in another browser after you confirm. Only import saves from people you trust.

## Screenshots (Chapter One)

| | |
|---|---|
| ![Meet the Fishmonger](docs/screenshots/stage1-fishmonger.png) | ![The old bridge puzzle](docs/screenshots/stage1-bridge-puzzle.png) |
| ![The chasm and the grappling hook](docs/screenshots/stage5-chasm.png) | ![The Slime King is dizzy](docs/screenshots/stage6-boss.png) |
| ![Raft Run](docs/screenshots/raft-play.png) | ![The map](docs/screenshots/map.png) |

---

## For Dad: development

**Jump to a stage:** add [`?test`](https://githubacct54385.github.io/together-tales/?test) to the address to get a Test menu. Test runs never read or change the family save.

**Run it locally:** plain HTML, CSS and JavaScript with no build step. Open `index.html` in Chrome or Safari.

**Tests:** `npm test` (Node 20 or newer, nothing to install). GitHub Actions runs them on every pull request and on pushes to `main`.

**Changes** go through pull requests. GitHub Pages serves the game from `main`.

**Design notes (spoilers):** [game spec](docs/SPEC.md), [plan](docs/PLAN.md), chapters [two](docs/CHAPTER_TWO.md), [three](docs/CHAPTER_THREE.md), [four](docs/CHAPTER_FOUR.md), [five](docs/CHAPTER_FIVE.md), [six](docs/CHAPTER_SIX.md) and [seven](docs/CHAPTER_SEVEN.md), [replay](docs/REPLAY.md), [open questions](docs/OPEN_QUESTIONS.md), and the [original raft run prototype](prototypes/raft-run.html).
