# Brief: drawing the art for one room of level 2 (Sunny Hill Zoo)

You are replacing one zoo room's grey-box rendering with finished art. The game logic already
works and is covered by tests; your job is the picture, its states and its small animations.

Clue Crew is a tap-to-explore puzzle game for children aged 6 to 8 on an iPad (touch only).
Level 1 (Bubble Bay, an aquarium in a power cut) is finished and its look is approved by the
owner. Level 2 is a zoo on a **bright, windy morning**. It must look like the same game as
level 1 (same Toy characters, same outline, same flat cel shading) in a sunny outdoor setting.

## Read these first

1. `docs/room-art-brief.md` — the level 1 brief. **Everything in it applies** (deliverable,
   style rules, engine facts, animation classes, the transform warning, element budget) except
   where this page says otherwise. Read it fully.
2. `docs/level-2-zoo-design.md` — the level design: story, rooms, puzzles.
3. This page: what is different for the zoo, and your room's paragraph under **Room looks**.
4. `js/levels/bubble-bay/rooms/welcome-hall.js` — the approved reference for craft: palette object,
   depth layers, cel shading with `patch`, contact shadows, idle motion, `sync`, `react`, `destroy`.
   Also skim one more finished room of level 1 for how reactions and state pictures are done
   (`touch-pool.js` is a good one).
5. `js/levels/sunny-zoo/scenery.js` — **the shared outdoor kit for the zoo. Use it** for sky,
   clouds, hills, trees, bushes, fences, bunting, blowing leaves, grass tufts, flowers, sandy
   ground and picture signposts, and take shared colours from its `ZOO` palette, so all nine
   rooms look like one place on one morning.
6. `js/levels/sunny-zoo/cast.js` — the Toy-style people: `zara`, `dee`, `gus`, `pop`
   (each takes a pose, including `'cheer'`). `js/levels/sunny-zoo/icons.js` — small pictures you
   can place with `game.icon(parent, name, x, y, scale, attrs)`: the three friends (`kiki`, `peanut`,
   `peanut-muddy`, `bao`), items, song notes (`note:leaf` ...), sticker animals (`giraffe`,
   `monkey`, `elephant`, `zebra`, `goat`, `squirrel`, `hedgehog`, `flamingo`, `koi`, `peacock`,
   `pony`, `cow`, `sheep`). Study them: your own animals must be in the same spirit (round shapes,
   solid dot eyes with a white highlight, rosy cheeks).
7. Your room module in `js/levels/sunny-zoo/rooms/`, and `js/engine/rooms.js`.

## What is different from level 1

- **Daylight, no power cut.** There is no dark overlay and no `lights()`. Draw the room once,
  bright. Ignore every mention of the dark, lamps and light pools in the level 1 brief.
- **Outdoors and windy.** Most rooms are open-air: sky at the top (`sky`), far hills (`hills`),
  ground running back to a horizon. One-point perspective still applies: state a vanishing point,
  make the ground pattern (`yard`, or your own paving, grass stripes, tracks) converge on it, and
  shrink and pale things with distance. Use side fences, hedges, walls or rows of trees in place
  of side walls. The wind must show: `windLeaves` on the foreground layer, bunting or flags that
  flutter, grass and leaves that bend, things that flap. Nothing is completely still.
- **The ending scene.** When the level is finished, `state.ended` is true: draw a festive touch
  that `sync` shows only then (bunting, a few balloons on strings, visitors' picnic rug, and so
  on) and calm nothing else. Only Zoo Square has a full celebration (see its paragraph).
- **People are busts.** A cast figure is drawn from the neck down to a flat hem at y = 98 (local
  units) and has no legs. Stand it behind something (a counter, a fence, a cab side, a crate) or
  draw two small boots and legs under the hem yourself.
- **Stickers.** Each room has one animal that gives a sticker on its first tap (the engine shows
  a pop-up; you only draw the animal and its reaction).
- **Level argument.** Screenshots and tests take the level: see "How to work".

Still true: SVG only through the kit; one outline weight for characters and tappables; 3 or 4
flat tones per surface; a `const K = { ... }` palette of about 16 to 24 colours (the `ZOO`
colours you use count towards it); at least four depth layers from `game.depth(name, d)`, each
drawn 30 units wider than the stage on both sides; contact shadows; dense small props; no words
in the picture; at most about 650 SVG elements; tappables between y 100 and y 664 and out from
under Pip (x > 890, y > 642), clear of the Map button, badges and Sound button along the top.

You may change, in your room file only: each object's `box` and `mouth` (to fit your art), which
`g.react(...)` calls the logic makes and when, and `rescueAnim`. You must not change: object ids,
flag names, text, hints, puzzle logic, the `g.sfx.*` names, or the set of tappable things.
Do not edit any shared file (engine, kit, scenery, cast, icons, css, text, tests, close-ups).
If you truly need something shared, do without it and say so in your report.

## Reactions the logic already calls

`g.react(id)` runs your `react[id]` if you provide one; otherwise it wobbles `parts[id]` if you
return one, and does nothing if neither exists. Provide a `react` entry for every id below that
your room uses (they are listed in your room's paragraph), and return `parts` for the simple ones.

## Room looks

Positions are the current grey-box boxes; keep roughly this arrangement but move things to suit
your composition (and update the boxes).

**Zoo Square** (`zoo-square.js`). The entrance plaza, seen from just inside the zoo gate, with a
sandy paved square and a path running back between lawns to the hills. Centre back: a tall,
jolly striped **clock tower** with a round clock face; **Kiki** the parrot chick (use the `kiki`
icon) sits on the very top, ruffled by the wind, until she is rescued. Left: a striped **ticket
booth**, with **Zara** (`zara('wave')`) beside it. Next to her: **Kiki's perch**, a T-shaped stand
with a seed cup, empty until Kiki is home. Right: the **song bells**, a wooden frame with five
bells in a row, each a colour with a white shape: red heart, yellow sun, green leaf, blue moon,
purple star (largest on the left). Front centre: a round stone **fountain** with a **flamingo**
standing in it (the sticker animal). **Flags**: bunting across the top right. A picture signpost
or two (room icons) point the way. States: Kiki on the clock (not rescued) or on her perch
(rescued). Reactions: `flags` (a gust: they flap hard), `booth` (the shutter pops open and shut),
`clock` (the hands spin and Kiki flaps), `perch` (it swings; Kiki bobs if home), `flamingo` (it
dips its head and the fountain splashes), `bells` (the bells swing in a wave), `rescue` (2 to 4
seconds: coloured notes float up, Kiki sings and flies in an arc from the clock down to her
perch, lands and flaps). **Celebration:** when `game.celebrating` is true, also draw Dee, Gus and
Pop cheering with Zara (`'cheer'` poses), Peanut (`peanut` icon) and Bao (`bao` icon) beside the
fountain, Kiki on her perch, and balloons rising; when it is false but `state.ended` is true,
keep the bunting and balloons but not the guests.

**Giraffe Lookout** (`giraffe-lookout.js`). A wide savanna paddock under a big sky, seen from a
wooden visitors' lookout deck whose rail crosses the foreground. Left: a tall, friendly
**giraffe** (the sticker animal; draw her full height, about 420 units, in the style of the
`giraffe` icon). Right: a very tall flat-topped **acacia tree**; high in its branches is **half
of a torn card** (cream paper with a ragged edge and coloured dots). On the tree hangs a **leaf
basket** on a rope that runs over a pulley and down to a **rope handle** on a post at the far
right. The basket has three heights: low (flag `basket` 0 or missing), half way (1), top (2).
When the basket reaches the top the giraffe walks over to the tree and eats from it
(`flags.cardDown` is then true: draw her at the tree, neck up, chewing) and the card lies on the
grass below. Fun: a little **bird** on a post (left), a pair of **binoculars** on a stand on the
deck, a **meerkat mound** with a meerkat that pops up. States: basket height; giraffe at left or
at the tree; card in the tree, on the ground (`cardDown` and `song-a` not in the notebook), or
gone. Reactions: `bird` (hops and flutters), `binoculars` (swivel), `meerkat` (pops up and looks
about), `giraffe` (wiggles her ears and bends her neck down a little), `basket` (swings), `rope`
(the handle dips and the basket jerks), `giraffe-walk` (about 1.2 s: she strides across to the
tree and stretches up; awaited, so keep it under 1.5 s), `card-fall` (the card flutters down in
zigzags, about 0.8 s), `card-high` (the card flaps on its branch), `card` (not needed).

**Monkey Island** (`monkey-island.js`). A round island in a moat, seen from the near bank. Water
fills the lower middle (stepped blue bands, glints, ripples). On the island: a wooden climbing
frame with ropes, and in front of it a cheeky **monkey** who holds **half of a torn card** above
his head until he is fed. Near bank, left: a tall **banana tree** (palm-like, with a bunch of
bananas and a coconut). Right, on the island: a second **monkey on a tyre swing** (the sticker
animal). In the water: three **ducks** (right) and a **little boat** tied to a post (far right).
States: `flags.shakes` 0 to 3 (after shake 1 a leaf is on the grass, after 2 a coconut too, after
3 a banana lies on the near bank until `bananaTaken`); monkey holding the card, or (`monkeyFed`)
sitting happily eating the banana with the card lying on the near bank (until `song-b` is in the
notebook). Reactions: `ducks` (they bob and one dives), `boat` (rocks), `swinger` (swings and
chatters), `tree` (shakes), `tree-leaf` (the tree shakes and a big leaf drifts down), `tree-coconut`
(shake, a coconut drops and bounces), `tree-banana` (shake, a banana drops and bounces), `monkey`
(jumps up and down waving the card), `monkey-throw` (about 1 s: he grabs the banana and flings the
card in an arc across the water to the near bank). Tapping open water makes rings (already in the logic).

**Panda Garden** (`panda-garden.js`). A calm bamboo garden. Centre: the **bamboo maze**, a tall
clipped green hedge wall with an arched entrance, seen from the front; over the top of the hedge
peep the two white-tipped **ears and eyes of Bao** the red panda (until rescued). Right: **Bao's
tree house**, a little red-roofed hut on a platform in a tree with a ladder (empty until he is
home, then Bao sits in the doorway: use the `bao` icon). Left: a stand of tall **bamboo**. Front
left: a **koi pond** with two koi (the sticker animal) and lily pads. Also: **wind chimes** hanging
from a branch (top left of centre), a **stone lantern** (front right of centre). States: Bao's ears
over the hedge (not rescued) or Bao at home in the tree house (rescued). Reactions: `bamboo`
(stalks sway and clack), `chimes` (swing and sparkle), `lantern` (rocks; a butterfly lifts off it),
`koi` (a koi jumps with a splash), `tree-house` (the door curtain flaps; Bao waves if home),
`maze` (the arch leaves rustle), `bao-ears` (he pops up higher for a moment, then ducks),
`rescue` (2 to 4 seconds: Bao trots out of the arch, runs to the tree, scampers up the ladder
and waves from the doorway).

**Elephant Splash** (`elephant-splash.js`). The elephants' sandy yard with a paddling pool and a
mud wallow. Back left, behind a low log fence: **mum elephant**, big and gentle (the sticker
animal; draw her large, in the style of the `elephant` icon, with a full body). Centre front: the
round brown **mud wallow** with **Peanut** sitting in it, completely muddy (use the
`peanut-muddy` icon, large), beside a wooden wash tub, a coiled green hose on a post and a small
shelf (this is the bath). Right: a tall **shower tree**, a pole with a big shower head and a pull
chain, standing in a blue pool. Also: a red **bucket** and a yellow **rubber duck**. States: muddy
Peanut in the wallow (not rescued); or clean Peanut (the `peanut` icon) standing happily at his
mum's side (rescued), wallow empty. Reactions: `shower` (water sprays down for a moment), `bucket`
(tips and slops), `duck` (squeaks and hops), `mum` (she lifts her trunk and flaps her ears),
`peanut` (he wriggles and mud drips), `peanut-home` (he lifts his trunk and sprays a little
water), `rescue` (2 to 4 seconds: mum trumpets and lifts her trunk, sparkling clean Peanut trots
from the wallow to her side, and they touch trunks; a heart pops up).

**Train Stop** (`train-stop.js`). A toy-sized zoo railway station. A front track runs across the
lower middle; on it at the left stands the little red **engine**, with **Gus** (`gus('wave')`)
leaning out of the cab. Behind it, on a back siding, wait three bright **cars**, mixed up from
left to right as **3, 1, 2**: each car is a different colour and shows its number as a big digit
and the same number of dots. Far right, on the platform: a **plank cart** stacked with planks,
behind a red and white **barrier arm** that is down. Back: a station canopy, a **zebra** looking
over a fence (the sticker animal), a **station bell** on a post (left), a **signal** with an arm
(far right, back). States: `flags.cars` 0 to 3: car k is "hooked on" when `cars >= k`, and then
sits on the front track behind the engine, in order (see the `box` function in the logic for
both positions); `trainDone`: the barrier arm is up and the cart is free; `plankTaken`: one plank
fewer on the cart. Reactions: `bell` (swings), `signal` (the arm drops and lifts), `zebra` (tosses
its head), `car-1` `car-2` `car-3` (a little bounce on its wheels), `car-hook-1` `car-hook-2`
`car-hook-3` (about 0.5 s: the car hops from the siding to its place behind the engine and clicks
on), `train-go` (about 1 s: a puff of steam, the whole train rolls forward a little way and back,
and the barrier arm swings up), `cart` (the barrier rattles).

**Little Farm** (`little-farm.js`). A sunny farmyard. Across the back: a red **stable** with a
white trim and three half doors (top halves shut at the start). Door 1 hides a **cow**, door 2 a
**sheep**, door 3 a **pony** (use or imitate the `cow`, `sheep`, `pony` icons): when a door's flag
(`door1`, `door2`, `door3`) is true its top half is open and the animal looks out. Inside door 3,
on the door post beside the pony, hangs a **grooming brush** (until `brushTaken`). Right: a
**goat** standing on a hay bale (the sticker animal; she says "Maa!"). On the roof: a rooster
**weather vane** spinning in the wind. Front: a **wheelbarrow** of hay (left) and three **hens**
pecking (centre). States: each door open or shut; brush there or taken. Reactions: `vane` (spins
fast), `barrow` (tips and rocks), `hens` (they flap and scatter, then come back),
`goat` (she stamps and wags her beard), `door-open-1` `door-open-2` `door-open-3` (the top door
swings open and the animal pops its head out), `cow` `sheep` `pony` (the animal nods and its ears
flick).

**Snack Shack** (`snack-shack.js`). A cheerful snack kiosk with a red and white striped awning,
seen from the front. Behind the counter stands **Pop** (`pop('serve')`). On the counter at the
right is a big glass **popcorn machine** with a red top, a kettle inside and a **handle** (a crank)
on its side. Left: a tall **ice-cream sign** (a giant cone, no words). Right: a café table with a
**parasol** that strains in the wind, and on the table a **squirrel** nibbling something (the
sticker animal). On the counter: a stack of paper **cups**. States: `flags.turns` 0 to 3 (the glass
box fills with more popcorn at each turn); `popped`: a full striped box of popcorn stands on the
counter in front of the machine until `popcornTaken`. Reactions: `sign` (the cone wobbles and its
cherry bounces), `parasol` (it flips inside out and back), `cups` (the stack wobbles and one hops),
`squirrel` (sits up and twitches its tail), `machine` (a few kernels pop inside),
`handle` (the crank turns once, nothing more to pop), `handle-turn` (the crank turns once and
popcorn bursts up inside the glass).

**Animal Doctor** (`animal-doctor.js`). The one indoor room: a bright, friendly vet's room with a
window looking out to the windy zoo (sky, a tree, leaves blowing past). Use a proper room box:
tiled floor in perspective, back wall, one side wall. Left: **Dee** (`dee('point')`) beside her
desk. Centre back: a **sink** with a soap dish. Right: a big floor **scales** with a dial. Front
centre: a wicker **towel basket**. Left of centre: a low table with a **hedgehog** patient who has
a plaster on one paw (the sticker animal). Also: a **height chart** with animal pictures on the
right wall, a **treat jar** on a shelf. The **soap** is pink: it starts in the soap dish
(`flags.slips` 0 or missing), then sits on the scales (1), then in the towel basket (2), until
`soapTaken`. Reactions: `chart` (a marker slides up and down), `jar` (the lid lifts and treats
jiggle), `scales` (the dial needle swings), `basket` (a towel flops), `hedgehog` (he curls into a
ball and uncurls), `soap-slip-1` (about 0.5 s: the soap squirts out of the dish and flies in an
arc to the scales), `soap-slip-2` (it shoots off the scales and lands in the towel basket). The
`soap` object's `box` follows `SOAP_AT` in the logic: update those three boxes to where you draw it.

## How to work (isolated copy, so parallel work never collides)

Paths below use ROOM (your room id) and PORT (given to you). The shell is Git Bash.

```bash
cd <the project folder>
mkdir -p scratch/work-ROOM
cp -r index.html manifest.webmanifest package.json playwright.config.js css js tests tools scratch/work-ROOM/
```

Edit only `scratch/work-ROOM/js/levels/sunny-zoo/rooms/ROOM.js`.

Screenshot a state (then open the PNG with the Read tool):

```bash
node tools/roomshot.mjs --root scratch/work-ROOM --port PORT --level sunny-zoo --room ROOM --name start
node tools/roomshot.mjs --root scratch/work-ROOM --port PORT --level sunny-zoo --room ROOM --name s1 --state '{"flags":{"someFlag":true},"bag":{"banana":1},"notebook":["song-a"],"rescued":["kiki"]}'
node tools/roomshot.mjs --root scratch/work-ROOM --port PORT --level sunny-zoo --room ROOM --name end --state '{"ended":true,"rescued":["kiki","peanut","bao"]}' --celebrate
```

`--taps a,b` taps room objects in order and waits for each to finish; add `--midshot` to also
save a picture 250 ms after each tap (useful for checking an animation). Images land in
`scratch/work-ROOM/shots/`. The tool prints the element count and any page errors.

Run the zoo tests against your copy (all must pass):

```bash
cd scratch/work-ROOM && PORT=PORT npx playwright test tests/zoo.spec.js tests/layout.spec.js -g "zoo|Zoo" --project=chromium --workers=2
```

Review at least twice: look at the start shot, one shot per important state and the ended shot;
judge them honestly against the style rules, the level 1 rooms and the scenery kit; fix what is
weak (muddy composition, things hidden under the HUD, flat or empty areas, characters off-style,
tappables that do not look tappable) and look again.

When the room is good and the tests pass, copy **only your file** back:

```bash
cd <the project folder>
cp scratch/work-ROOM/js/levels/sunny-zoo/rooms/ROOM.js js/levels/sunny-zoo/rooms/ROOM.js
```

Leave `scratch/work-ROOM/` in place. Do not start any other server, never use port 8123, and do
not run git commands.

## Report back (short)

Files changed; which states you checked; test result; element count; anything from this brief you
could not do or anything shared you needed but did not touch.
