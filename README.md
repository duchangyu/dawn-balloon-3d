# Dawn Balloon 3D · 清晨热气球 3D

![Dawn Balloon against a morning sky](https://collections.byteonchain.com/dawn-balloon-3d/og.jpg)

Fly through a valley at sunrise. Each flight takes you through ten golden rings and ends with a meadow landing. There's no countdown or game over.

**Play: https://collections.byteonchain.com/dawn-balloon-3d/**

Built with GPT-6.3 Astra for #12DaysOfAstra.

## Play

Serve the directory with `python3 -m http.server 8000` and open [the local game](http://localhost:8000/). Use a modern WebGL 2 browser. Deploy the static files directly to an HTTPS host.

- Tap, click or press a key to launch. Release it first, then hold Space, the mouse or a finger to heat the balloon. Release to descend. Pulse the burner to stay level.
- Steer with A/D, the arrow keys or a horizontal drag while holding. Slide back toward the starting point to stop steering.
- The lower arrow points toward the next ring's centre. The distance is how far ahead it is. A bullseye means you're lined up. Watch the pink petals and wind gauge for lift or downdrafts.
- 按任意键或轻触开始，松开后再长按上升。松开下降，左右键或滑动转向。对准圆环中心，留意花瓣与风向。
- After landing, share a PNG or press any key to fly again. In WeChat, long-press the card to save it. Scores and perfects accumulate until the page reloads.

## Scoring

The central 32% of a ring's radius earns 150 points plus 25 per preceding consecutive Perfect. A Through earns 80. A rim clip shakes the basket and counts as missed. Each non-Perfect resets the streak. Seven perfects earn three stars, five successful crossings earn two, and every landing earns at least one.

## Tech notes

ES modules, Three.js r170 via jsDelivr with a bundled MIT-licensed fallback, generated meshes, instanced scenery and Web Audio. No package install or build step. Flight uses a capped delta split into steps of at most 1/120 second. Crossing the ring plane checks the radial distance from the balloon centre with a 1.08-unit allowance for its hull. Six palettes cycle independently of difficulty, which stops increasing after level six. The sky and sun are CSS layers behind the transparent WebGL canvas. Soft ground shadows use concentric transparent discs.

Run `node flight.test.mjs` with Node 22.18+ for the simulation tests. The social cover was composed from a software projection of the game's Three.js meshes and typeset separately.

## Prompts

Read BRIEF.md in this directory and execute it fully and autonomously to completion. Build the complete 3D game, commit at each stage, finish with RESULT.md and a final commit.

```text
# BRIEF: Dawn Balloon 3D — 12 Days of Astra entry
MARKER: DAWN-BALLOON-3D-ASTRA-BRIEF-v1

You are building a complete, polished, browser-playable 3D game in this directory
(/data/home/dawn-balloon-3d). Work autonomously to completion in this one session.
Commit to git after each meaningful stage (local commits only, no push).
If a step is blocked, record it in NOTES.md and continue with the rest — never end
the session early because one step failed.

## Context
This is a 3D remake of an existing cozy 2D game "Dawn Balloon · 清晨热气球"
(https://collections.byteonchain.com/dawn-balloon/), built for OpenAI's
"12 Days of Astra" contest (judged on technical impressiveness, X popularity,
bonus for sharing code and prompts). The 2D original: hold to fire the burner
and rise, release to sink with buoyancy/inertia; float through golden rings;
threading the centre builds a Perfect combo, clipping the rim wobbles the
balloon, missing clears the combo (gentle failure, never game over, no timer);
levels of 10 rings, level-clear settlement screen, press any key / tap to
continue to the next level; difficulty rises per level (smaller rings, faster
drift, morning wind pushes up/down with petal + wind-bar warning from level 1
ring 4, earlier/stronger later, capped at level 6); six themes cycle
(First Light 初光, Pink Clouds 粉云, Golden Meadow 金色草地, Blue Morning
蓝色清晨, Petal Breeze 花瓣晨风, Sunrise Glow 日出辉光), sky goes from
dawn to morning as the sun rises; total score and total perfects accumulate
across levels; bilingual copy, English first, Chinese secondary.

## Deliverable
A static site in this directory, deployable as-is (no build step):
- index.html (single page; inline JS/CSS or a few local files is fine)
- Three.js via CDN (use a pinned version, e.g. unpkg/jsdelivr three@0.160.0;
  do NOT npm-install large dependencies — disk is nearly full)
- README.md: how to play, tech notes, and a "Prompts" section containing the
  full prompt/brief used to build it (contest bonus for sharing prompts)
- og.jpg or og.png screenshot-style social image if feasible (can be generated
  from a canvas render or a simple composed image; if not feasible, note it)

## Game requirements (all must work)
1. Real 3D scene (Three.js): sunrise sky gradient + sun that rises with
   progress, drifting cloud layer (sprites or low-poly puffs), ground/meadow
   terrain below with gentle hills, distant mountains or trees, warm fog,
   soft lighting/shadows. A detailed hot-air balloon model built from
   primitives (striped envelope, ropes, basket, burner flame that flares
   when firing). Golden rings ahead in 3D depth that the balloon flies
   through toward the camera-forward direction; camera follows behind/above
   the balloon smoothly.
2. Controls: hold (mouse / touch / Space) = burner on, rise; release = sink
   gently with inertia (anticipate, don't snap). Left/right arrow keys or
   A/D (and on-screen halves or swipe on touch) for gentle lateral steering.
   The input that starts/continues a level must NOT fire the burner — burner
   only after release and re-press.
3. Levels: 10 rings per level. Ring pass detection in 3D: centre pass =
   Perfect (combo+1, score bonus, visual/audio flourish), off-centre pass =
   Through, rim clip = wobble + combo cleared, miss = combo cleared, gentle
   copy, game never ends. Level clear: balloon descends to a meadow landing,
   settlement panel (stars 1-3, level score, perfect/through/missed, best
   combo, total score) + "Press any key / tap to continue · 点任意键继续下一关"
   and a Next level button. Any key / click / tap starts the next level.
4. Difficulty per level, capped at level 6: rings smaller, spacing/speed
   faster, wind starts earlier and stronger (wind indicator bar + drifting
   petals/particles showing direction), ring height offsets larger.
5. Six themes cycling with sky/fog/light colour changes, named on level start.
6. HUD: level, rings x/10, score, combo, wind bar; small and unobtrusive.
   Start screen with title, one-line how-to (bilingual), press any key.
7. Sound: WebAudio-generated gentle burner whoosh, perfect chime arpeggio,
   soft birds/wind ambience if feasible; mute toggle; start audio only after
   first user gesture.
8. Share card: button on settlement screen rendering a 1080x1350 vertical
   card (canvas 2D) with level reached, total perfects, total score, game
   title and URL https://collections.byteonchain.com/dawn-balloon-3d/ as
   text; download PNG; WeChat UA shows fullscreen image with long-press hint.
9. Page meta: title "Dawn Balloon 3D · 清晨热气球 3D", description,
   canonical https://collections.byteonchain.com/dawn-balloon-3d/, OG/Twitter
   tags, link back to https://collections.byteonchain.com/ hub in header.
10. Performance: requestAnimationFrame, delta-time physics, object pooling
    or reuse for rings/clouds, works on mobile viewport, devicePixelRatio cap.

## Quality bar
This is a contest entry — visuals matter as much as mechanics. Aim for a
beautiful dawn scene: layered sky colours, glowing sun with bloom-like sprite,
god-ray feel via fog + light, colourful striped balloon, sparkling ring
particles on Perfect, petal particles in wind. Smooth camera with slight lag
and FOV kick on Perfect streaks. No placeholder boxes, no default grey scene.

## Process
- Build in stages, git commit each stage with clear messages.
- Test by serving locally (python3 -m http.server) and checking the page
  loads without JS errors if a headless check is available; at minimum
  syntax-check the JS (node --check on extracted script or equivalent).
- Finish with a final commit and write RESULT.md summarizing: files, how to
  run, features implemented, known limitations.
```
