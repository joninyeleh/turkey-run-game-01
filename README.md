[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/joninyeleh/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/joninyeleh/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Run — The Great Turkey Escape

Thanksgiving is coming. Farmer Gus has the oven preheated to 220°C and the
carving knife sharpened. You are the turkey. Run 1000 metres — farmyard,
cornfield, kitchen — and slip out the back door before dinner is served.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open
http://localhost:8080). No network needed — everything is local files.

- **↑ / SPACE** — jump
- **↓** — duck, and hide inside a haystack when one is near
- **← / →** — control your speed (sprint to outrun Gus, slow down to time a jump)
- **Click / ENTER** — start · **R** — restart · **P** — pause · **M** — mute

## The chase

Farmer Gus runs right behind you with a pitchfork. Sprint to pull away,
cruise and he creeps closer, dawdle and he closes fast. Stumble on a fence,
a hay bale or a pot and he gains 9 metres. Get caught and dinner is served.

- **Hide in haystacks** — hold ↓ in front of one and Gus stops to search it
  while you catch your breath.
- **Eat corn** — +50 points and a burst of energy that buys a little room.
- **Golden feathers** — rare, restore a life.
- **Mind the knives** — carving knives fall from the sky (watch the red X)
  and slide along the kitchen floor. In the kitchen, hop the glowing oven
  and the hot floor patches.

Three lives. Three zones that get harder as you run. Reach the back door at
1000 m and Thanksgiving dinner is cancelled — this year, anyway.

All art is drawn in code on a canvas and all sound is synthesised with
WebAudio — no image or audio files, no libraries, no network requests.
