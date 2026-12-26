# Brief: drawing the art for one Clue Crew room

You are replacing one room's grey-box rendering with finished art. The game logic already works
and is covered by tests; your job is the picture, its states and its small animations.

Clue Crew is a tap-to-explore puzzle game for children aged 6 to 8 on an iPad (touch only).
The owner has approved the look of the **Welcome Hall** and the **Toy character style**. Every
other room must look like it belongs to the same game.

## Read these first

1. `docs/spec-art-sound-stages.md` — the owner's spec. Read **Art direction** and your room's
   paragraph under **Room looks** (it lists what must be in the picture, what each tap does and the fun taps).
2. `js/levels/bubble-bay/rooms/welcome-hall.js` — the approved reference. Study its `art()` function
   closely: palette object, depth layers, perspective floor, cel shading with `patch`, contact
   shadows, glass, idle motion, `sync`, `react`, `destroy`.
3. `js/engine/art/kit.js` and `js/engine/art/palette.js` — the shared drawing kit. Use it for everything.
4. `js/levels/bubble-bay/cast.js` — Toy-style people (`marina`, `mo`, `otto`, `nan`) and their shared
   parts (`toyHead`, `toyFace`, `toyBody`, `toyArm`, `SKIN`). `js/levels/bubble-bay/icons.js` — small
   pictures you can place with `game.icon(parent, name, x, y, scale, attrs)`; see `I.tuck`, `I.inky`,
   `I.coral` for how Toy-style creatures look (round shapes, solid dot eyes with a white highlight, rosy cheeks).
5. Your room module in `js/levels/bubble-bay/rooms/` and `js/engine/rooms.js` (how a room plugs in).
6. `css/game.css` — the animation classes you may use.

## What to deliver

Add an `art(game, layer)` function to your room module (and `art,` to the exported object), in the
same file, below the logic. It draws the room **fully lit** and returns:

```js
return {
  parts,        // { objectId: groupElement }  optional, for default reactions
  sync(state),  // show the right picture for the state; called after build and after every change
  react,        // { objectId: game => Promise }  animations run by game.react(id) from the room logic
  destroy(),    // clear any timers you started
  hitParent,    // optional { objectId: element } — see "Moving things"
};
```

- `sync(state)` must derive everything from the state (flags, bag, notebook, rescued), so that
  reloading the page mid-game shows the same picture. It runs often: make it cheap and idempotent.
- `react[id](game)` is what `g.react('id', ...)` in the room logic runs. Return a promise that
  resolves when the part the player must wait for is over (keep that under about 600 ms; a longer
  flourish can carry on without being awaited). Give every fun tap the small animation the spec
  describes, and every useful action a clear visible result.
- You may change, in your room file only: each object's `box` (to fit your art), `mouth`, `lights`,
  which `g.react(...)` calls the logic makes and when, and `rescueAnim`. If your room has a
  `rescueAnim`, make it the full animation the spec describes (2 to 4 seconds).
- You must **not** change: object ids, flag names, text, hints, puzzle logic, the names of the
  `g.sfx.*` calls, or the set of tappable things. The play-through test must still pass.
- Do not edit any shared file (engine, kit, cast, icons, css, text, tests). If you truly need
  something shared, do without it and say so in your report.

## Style rules (from the approved Welcome Hall)

- **SVG only**, drawn with the kit. No image files, fonts, filters, masks or smooth gradients.
  Where a gradient is wanted (deep water, sky), use stepped bands: `bandsV`, `bandsH`, `water`.
  `clipPath` is allowed only on static content.
- **Outlines.** The kit's `P`, `C`, `E`, `R` give the one dark outline weight: use them for characters
  and everything tappable. Distant background gets thinner or no outlines (`Far`, `NO`, plain `el`).
- **Shading.** 3 or 4 flat tones per surface: draw the base shape, then lay flat `patch` shapes
  for the light band and the shade band. Use `dither` where two wall tones meet.
- **Texture.** Repeating patterns from the kit (`brick`, `planks`, `rivets`, `pattern`, `dither`).
  Give pattern and clipPath ids a prefix unique to your room.
- **Palette.** One `const K = { ... }` of about 16 to 24 rich, saturated colours for your room.
- **Depth.** One-point perspective with a stated vanishing point; a floor plane, a back wall and at
  least one side wall; floor pattern converging on the vanishing point. At least four depth layers
  made with `game.depth(name, d)` in far-to-near order (d of roughly 1.5, 4, 7, 12). Each layer is its
  own SVG that drifts sideways by ±d units, so **draw every layer 30 units wider than the stage on
  both sides**. Things further back are smaller and slightly bluer (`distant`). Everything standing
  on the floor gets a contact shadow (`shadow`). Foreground props overlap the edges of the scene.
- **Detail.** Dense with small props so it feels lived in: posters, pipes, picture signs, scuffs,
  cables, buckets. No words in the picture: picture signs only.
- **Motion.** Nothing completely still: bubbles (`bubbles`), drifting fish, swaying plants,
  flickering lamps, rain. Animate with transforms and opacity only.
- **Characters.** Toy style: huge round head, dot eyes, rosy cheeks, small body, little detail.
  People come from `cast.js`. Creatures you draw yourself in the room file, in the same spirit.
  Give each a short idle loop (blink, bob, breath).
- **Fairness.** Useful things and fun things are drawn in the same style, so looks alone do not
  give the answer away.

## Engine facts you need

- **Stage.** 1024 x 768. The HUD covers: Map button (x 12–94, y 12–92), Sound button (x 930–1012,
  y 12–92), three badges (x 388–636, y 16–88), bag tray (all of y > 674) and Pip (x > 890, y > 642).
  Keep every tappable thing between y 100 and y 664 and out from under Pip.
- **Tappable areas** are invisible rectangles made by the engine from each object's `box`
  (`[x, y, w, h]` or a function of state). At least 64 x 64. Later objects in the `objects` array are
  on top. Make the boxes match what you drew, generously.
- **Animation classes** (`css/game.css`): `bob`, `breathe`, `blink`, `sway`, `sway-s`, `grass`,
  `flicker`, `shimmer`, `swim` (vars `--sx --sy --t --dl`), `rise` (vars `--rise --t --dl`), `rain`,
  `crank`, `nod`, `pulse-loop`, and one-shots `wobble`, `shake`, `pop`, `spin`, `twinkle`.
  **These set a CSS transform, which overrides an element's `transform` attribute.** So only ever
  put a class (or a tween) on a `<g>` that has no `transform` attribute: position with an outer
  `G(parent, x, y, scale)` and animate an inner plain `<g>`. Likewise never put
  `transform-box` / `transform-origin` styles on an element that has a `transform` attribute.
- **One-off animations.** `tween(node, keyframes, { duration, fill: 'none' })` from
  `js/engine/svg.js` (Web Animations). For a rotation pivot give the animated group
  `style="transform-box:fill-box;transform-origin:50% 100%"` (or whatever corner). You cannot add
  CSS; for a new looping motion use `node.animate(keyframes, { duration, iterations: Infinity })`.
- **Moving things.** If a tappable thing moves around (not just a few pixels), return
  `hitParent: { id: movingGroup }`: the engine then puts that object's hit rectangle inside your
  moving group, with `box` in that group's local coordinates, so it travels with it.
- **Power cut.** The engine lays a dark blue sheet over your room with pools of light from
  `lights(state)` → `[{ x, y, r }]` or `{ x, y, rx, ry }`, optional `a` (strength 0–1); it adds Pip's
  headlamp at (868, 604). Draw a visible source for each light. Every tappable thing must be at
  least faintly findable in the dark. When `state.ended` is true the sheet is gone: the room must
  also look good fully lit.
- **Bubbles.** A speaker's `mouth: [x, y]` is where the bubble tail points. The bubble (up to 590
  wide and about 134 high) sits above that point when y is 270 or more, otherwise below it. Place
  it so the bubble does not hide the speaker's face.
- **Budget.** At most about 650 SVG elements in the room (the screenshot tool prints the count).
  Combine repeated strokes into one multi-subpath `Ln`. Keep it smooth on an iPad.

## How to work (isolated copy, so parallel work never collides)

Paths below use ROOM (your room id) and PORT (given to you). The shell is Git Bash.

```bash
cd <the project folder>
mkdir -p scratch/work-ROOM
cp -r index.html manifest.webmanifest package.json playwright.config.js css js tests tools scratch/work-ROOM/
```

Edit only inside `scratch/work-ROOM/` (your room file, plus a close-up file if your task names one).

Screenshot a state (then open the PNG with the Read tool):

```bash
node tools/roomshot.mjs --root scratch/work-ROOM --port PORT --room ROOM --name dark
node tools/roomshot.mjs --root scratch/work-ROOM --port PORT --room ROOM --name bright --state '{"ended":true}'
node tools/roomshot.mjs --root scratch/work-ROOM --port PORT --room ROOM --name s1 --state '{"flags":{"someFlag":true},"bag":{"fish":2}}' --taps obj-a,obj-b
```

`--taps` taps room objects in order and waits for each to finish; add `--midshot` to also save a
picture 250 ms after each tap (useful for checking an animation). `--closeup id` opens a close-up.
Images land in `scratch/work-ROOM/shots/`.

Run the tests against your copy (all five must pass):

```bash
cd scratch/work-ROOM && PORT=PORT npx playwright test --project=chromium --workers=2
```

Review at least twice: look at the dark shot, the bright shot and one shot per important state;
judge them honestly against the style rules and the Welcome Hall; fix what is weak (muddy
composition, things hidden under the HUD, tappables lost in the dark, flat or empty areas,
characters off-style) and look again.

When the room is good and the tests pass, copy **only your file(s)** back:

```bash
cd <the project folder>
cp scratch/work-ROOM/js/levels/bubble-bay/rooms/ROOM.js js/levels/bubble-bay/rooms/ROOM.js
```

Leave `scratch/work-ROOM/` in place. Do not start any other server, and never use port 8123.

## Report back (short)

Files changed; which states you checked; test result; element count; anything from the spec you
could not do or anything shared you needed but did not touch.
