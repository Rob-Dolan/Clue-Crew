# Clue Crew: Lights Out at Bubble Bay — specification extract

This is the owner's specification, kept in the project so later build stages can refer to it.
It holds the parts not yet fully built: room looks, art direction, ending, sound, technical
requirements and build order. Room names, puzzle solutions and the lines spoken by Marina, Mo,
Otto and Nan are final (they live in `js/levels/bubble-bay/text.js` and `puzzles.js`); ask the
owner before changing any of them. Small improvements to hint wording are fine without asking.

## Room looks

**Welcome Hall.** A grand round entrance hall seen from the front doors. A checkerboard floor runs back to a curved wall. At the centre back stands Turtle Lagoon, a floor-to-ceiling glass cylinder that is Tuck's home, with a small lift beside it. On the left is the ticket desk, where Marina turns a hand-crank lamp that throws a warm circle of light. On the right is a wheeled trolley holding Tuck's travel tank, a glass box with a brass lid and a three-dial lock. A model whale skeleton hangs from the ceiling. Rain runs down tall windows and lightning flashes now and then. Rescue: the lid springs open, Marina wheels the trolley to the lift, and Tuck paddles up into Turtle Lagoon and swims a loop. Fun taps: the whale skeleton sways; a window tap sets off a lightning flash; a leaflet rack spills leaflets, which flutter back; Tuck blows a bubble.

**Shark Bay.** A dark viewing gallery facing one enormous curved window that fills most of the screen. Bench silhouettes and a handrail sit in the foreground, then the glass, then deep water with rock arches fading into blue. Five large creatures glide slowly back and forth at different depths, and the far ones are smaller and bluer. Amber emergency strip lights run along the carpet. Each creature wears a bright numbered tag on its fin, too small to read from a distance. Tapping any creature brings it up to the glass, where Pip's headlamp lights it; a sticker pops up with its picture, name and tag number. The creatures move slowly and their touch areas are generous, so a tap that lands slightly behind one still counts. Fun taps: a school of small fish scatters and regroups; a bench cushion bounces; a crab on a rock waves a claw; tapping bare glass sends out rings.

**Jelly Glow Room.** A small round room, the darkest in the game, lit only by jellyfish. Four tall glass tube tanks stand in an arc on a glossy black floor that mirrors their glow. Each tube glows a different colour: blue, pink, gold and green. In front of each tube is a round floor plate with a number that stays unlit until the tube is tapped. Tiny ceiling lights look like stars. Shapes: sea nettle, long ribbon tentacles (9); moon jelly, flat dome with a short fringe (2); spotted jelly, round dome, chunky arms, white spots (4); comb jelly, oval, no tentacles, rainbow stripes (7). Tapping a tube makes its jellies pulse brighter and lights the number on its floor plate. Fun taps: the ceiling stars twinkle in a wave; the floor reflection ripples; a jelly does a slow flip.

**Fish Kitchen.** A cosy staff kitchen seen from the doorway. A steel counter runs along the back wall with a sink, a chopping board and a blue feeding bowl. Shelves of buckets and jars sit above it. On the left is Inky's holding tank, a glass cube on a stand with a round screw lid. Inside is a clay pot with two eyes and one grey tentacle peeking out. A clear tube slide runs from the tank through the wall to Inky's den, which shows through a round window above the counter. On the right wall a clipboard hangs on a hook, half hidden by an apron on a rail. A white cool box with a latch sits under the counter. A battery lantern on the counter lights the room. Tapping Inky makes him peek out, grey and grumpy, with a thought bubble showing an empty bowl and a question mark. The apron slides along its rail. The cool box lid lifts with a puff of frost; inside are 6 pink shrimp among ice cubes and a lemon. Wrong serve: Inky peeks, shakes his head, and the bowl slides back with everything still in it. Right serve: Inky turns from grey to bright orange, eats, unscrews the lid from the inside and zooms down the tube slide to his den. Fun taps: the tap drips; a jar lid rattles; the lantern flickers; hanging ladles swing.

**Penguin Beach.** An indoor beach of white ice and grey rocks sloping down to a pool at the front, behind a low glass wall. The back wall is a painted sky with icebergs. There are five penguins: two waddling, one sliding on its belly, one swimming, and one fast asleep on top of a silver fish bucket on a rock at the right. A red ball sits on the ice at the left. An emergency lamp on a pole casts a cone of light. The sleeping penguin opens one eye, says "Honk!" and goes back to sleep. The red ball rolls down the ice into the pool and all five penguins, the sleepy one included, dive in after it. The bucket lid flips open to show 6 silver fish. Fun taps: the belly-sliding penguin zooms across the ice; an iceberg in the painting bobs; the pool splashes; a waddling penguin flaps and spins.

**Rainbow Reef Tunnel.** A glass tunnel running straight away from the viewer under a coral reef, with the strongest perspective in the game. The walkway floor and the arched glass ribs shrink toward a bright exit. Through the glass on both sides and overhead are corals in pink, orange and purple, sea fans, anemones, schools of fish, and five tall green seaweed plants that sway. Otto the diver floats on the left with a pair of shears and a net bag. On the right wall of the tunnel is a brass hatch marked with a leaf, with a tray beneath it. Glowing coral and Otto's torch light the scene. On first entry Otto knocks on the glass and an exclamation mark appears over him. Tapping a plant sends Otto over to snip one leaf and post it into the chute; the leaf drops out of the brass hatch into the tray. Tapping coral, a sea fan or an anemone makes Otto shake his head, with a bubble showing that thing crossed out. Fun taps: clownfish hide in an anemone; a school of fish swirls into a ball; a ray glides overhead; Otto blows a ring of bubbles.

**Pump Room.** A basement machine room with brick walls, a metal grate floor and a big silent pump whose dials all point to zero. On the left is Coral's small round holding tank, where she clings to a plastic plant with her tail. On the right is a porthole into her home tank, full of sea grass. Between them, on the back wall, is a board of glass pipes four squares wide and three high, with two empty squares. Mo the engineer stands beside it with both hands on a big red hand wheel. Yellow hazard stripes edge the floor and a caged work lamp hangs from the ceiling. Blue water is drawn live through the pipes. When the water reaches the home tank the red hand wheel glows; Mo spins it and Coral whooshes through the glass pipes into her home tank. The five squares without pipes are plain concrete blocks that clearly do not move (changed by the owner on 2026-12-26; the original spec had metal plates with gauges and rivets, which read as confusing dials). Fun taps: a dial needle spins and settles; a valve lets out a puff of steam; Coral changes colour; a spanner swings on its hook.

**Touch Pool.** A low, kidney-shaped rock pool seen from above and in front, at child height. Clear shallow water covers a sandy bottom. In it are starfish, spiky urchins, anemones, shells, three small sand mounds and one hermit crab whose shell is a bent piece of silver pipe. A wooden deck surrounds the pool, with a picture sign showing two gentle fingers. Rain patters on a skylight overhead and gives soft grey light, which makes this the least dark room. The crab tucks into the pipe and peeks out, with a thought bubble showing a spiral shell with a heart. Sand mounds: the left one puffs out a bubble, the middle one sends a startled shrimp darting away, the right one uncovers a big spiral shell. Given the shell, the crab hops out of the pipe into it and does a happy dance; the pipe is left lying on the sand. Fun taps: a starfish waves one arm; an anemone closes up and opens again; an urchin wiggles its spines; tapping open water makes ripples.

**Gift Shop.** A small, crowded shop with shelves to the ceiling: plush sharks, snow globes, toy submarines, buckets and spades, and postcards on a spinner. A wooden counter on the left holds an old till, and Nan stands behind it with a torch. In the middle right is a tall wheeled rack of plush toys. Behind the rack, with only one corner showing, is a red box. A string of battery fairy lights hangs across the ceiling. The rack rolls aside on its wheels and uncovers the red Lost Box; its label shows a question mark and a mitten. Close-up: a mitten, a teddy, an umbrella and a sun hat, with the end of a silver pipe poking out from underneath. Fun taps: a snow globe swirls; the postcard spinner spins; a plush shark squashes and springs back; the till drawer pops open and shut.

## Ending

The game ends when the third badge lights up, whichever creature is rescued last.
1. After the last rescue animation, the lights flicker on in the current room as the dark overlay fades.
2. The scene cuts to the Welcome Hall, fully lit. Marina, Mo, Otto and Nan cheer, and Tuck, Inky and Coral wave from Turtle Lagoon. Bubbles rise like confetti.
3. A caption reads "Case closed! Everyone is home." with a Play Again button.
4. Closing the caption lets the player keep exploring all nine rooms in their bright version from the map.

Opening: three picture panels with one short caption each: the storm, the lights going out, and Marina waving the player in.

## Art direction

2D vector art with the feel of a mid-1990s 32-bit point-and-click adventure; every picture drawn in code as SVG. No image files, no external assets, no web fonts.

- **Colour.** Rich and saturated. Each room has its own limited palette of about 16 to 24 colours, plus the shared overlay colours for the power cut.
- **Shading.** Each surface in 3 or 4 flat bands of tone, like cel animation; no smooth airbrushed gradients. Where a gradient is needed, such as deep water, build it from stepped bands.
- **Outlines.** Dark outlines of one consistent weight around characters and anything the player can tap. Thinner or no outlines on distant background.
- **Texture.** Repeating SVG patterns for brick, tile, rivets, wood grain, checker dither where two tones meet, and rippling light on floors near tanks.
- **Detail.** Each room dense with small props so it feels lived in: posters, pipes, picture signs, scuffs, cables, buckets.
- **Characters.** Chunky proportions, big heads and eyes, clear silhouettes, and short idle loops of 2 or 3 poses such as a blink, a bob or a breath.
- **Depth.** Each room is a stage with real depth in one-point perspective: a floor plane, a back wall and at least one side wall, with floor patterns converging on a vanishing point; at least four depth layers (far background, back wall, middle stage, foreground props) that shift against each other by a few pixels in a slow automatic sway; things further back smaller and slightly bluer; a soft contact shadow under everything on the floor; foreground props overlapping the edges of the scene.
- **Motion.** No room completely still: bubbles, drifting fish, swaying plants, flickering lamps, rain. Animate with transforms and opacity.
- **Power-cut lighting.** Every room drawn fully lit, then shown under a dark blue overlay with pools of light cut out for emergency lamps, glowing creatures and Pip's headlamp. The ending removes the overlay.
- **Fun taps.** Draw useful objects and fun objects in the same style so looks alone do not give the answer away.
- **Consistency.** One shared palette file and shared helper functions for outline weight, shading bands, shadows, water and glass. All nine rooms must look like one game.

## Sound

A short sound effect for every action and quiet background music, all made in code with the Web Audio API. No audio files. Every sound also has a visual signal. Effects are soft, round and short: nothing harsh, sudden or scary, and no buzzer for wrong answers.

| Moment | Sound |
|---|---|
| Tap on anything tappable | Soft water "bloop" |
| Fun tap | A small sound that fits the thing: boing, squeak, splash or twinkle |
| Character speaks or reacts | Light pop for the bubble, plus a short character sound such as a penguin honk or Otto's knock on the glass |
| Map opens, room changes | Rising swoosh of bubbles |
| Item taken into the bag | Pop followed by two rising notes |
| Item selected in the bag | Soft click |
| Item used correctly | Bright two-note chime |
| Wrong item or wrong answer | Gentle low "bwomp" with the wobble |
| Sticker added to the Notebook | Paper flick and one celesta note |
| Pip gives a hint | Two-note robot chirp |
| Lock dial moves | Wooden click, pitched a little higher for each number up |
| Food added to or taken from the bowl | Plop |
| Serve bell | Desk bell ding |
| Pipe piece fitted | Metal clank |
| Pipe piece turned | Short ratchet click |
| Water moving through the pipes | Soft gurgle that lasts while the water advances |
| Lightning in the Welcome Hall | Soft distant rumble, never a loud crack |
| Notable find: Shadow Card, Lunch Card, Spiral Shell, Bent Pipe, Straight Pipe, fish bucket freed, Lost Box uncovered | One-second sparkle: a harp sweep upward with celesta |
| Puzzle solved: lock opens, lunch accepted, water reaches the home tank | Rising four-note "ta-da" |
| Creature home and badge lights up | Three-second fanfare on the music's instruments, ending with a badge "ding" |
| Ending | Six-second celebration tune in a major key, with bubbles popping in rhythm |

**Music.** One original looping tune that sounds like a friendly detective tiptoeing underwater: sneaky, curious and never tense. Do not imitate any existing theme. About 96 beats per minute with a light swing, in D minor, 16 bars, looping without a gap. Subtle: about a quarter of the loudness of the effects, dipping further while a fanfare plays. Eight instruments, each its own distinct voice:

| Instrument | Part |
|---|---|
| Plucked double bass | A tiptoeing walking bass line, the backbone of the detective feel |
| Finger snaps | Beats 2 and 4 |
| Brushed shaker | A soft swung pattern, very quiet |
| Vibraphone | Cool, sparse chords |
| Clarinet | The main sneaky melody, in short phrases with rests |
| Marimba | Bouncy, bubbly phrases that answer the clarinet |
| Harp | Rippling arpeggios, like light moving on water |
| Celesta | High droplets and sparkles at the ends of phrases |

- In rooms: all eight play; the tune carries on across room changes without restarting.
- In close-ups: thin to bass, finger snaps and vibraphone.
- In the Jelly Glow Room: drop the bass and finger snaps for a dreamy version led by harp, celesta and vibraphone.
- After the ending: a brighter D major version of the same tune.
- Ambience: a very quiet bed of underwater bubbling, with rain in the Welcome Hall and Touch Pool.

**Controls and build notes.** The Sound button opens two large picture toggles, Music and Sounds; both start on and the choice is saved with the game. Start the audio on the Play or Continue tap. Pause all audio when the page is hidden and resume on return. One audio module with a named function for each effect and a step sequencer for the music; the tune stored as note data in one file. At most four effects at once; a repeated effect restarts and does not stack. The game must run without errors if audio is unavailable. The play-through test must pass with sound on and with sound off.

## Technical requirements

- **Stack.** HTML, CSS and modern JavaScript modules. No framework, no build step, no network requests while playing. Runs from any static host and from a simple local web server.
- **Stage.** Every scene designed on a 1024 by 768 stage in one SVG viewBox, scaled to fit and centred, with dark bars filling spare space.
- **Orientation.** In portrait, a picture overlay asks the player to turn the iPad.
- **Touch.** Pointer Events. Every tappable thing at least 64 stage units wide and high, with invisible padding where the drawing is smaller. No hover states, double taps, long presses, required drags or keyboard input. Mouse clicks must also work.
- **Text.** System rounded font stack starting with ui-rounded. Bubble text at least 28 stage units high. A bubble holds at most two short sentences and about 12 words; numbers as digits.
- **Browser behaviour.** No pinch zoom, double-tap zoom, page scrolling and bounce, text selection, long-press menu or tap highlight. Meta tags and web manifest for full screen from the iPad Home Screen, app name Clue Crew.
- **Saving.** localStorage after every change, inside try/catch. New Game clears the save.
- **Speed.** Smooth on an iPad. Sensible element counts per room, no blur filters or large masks, animation paused in rooms not on screen.
- **Structure.** Data-driven; shared engine apart from this level's rooms, text and puzzles. One module per room holding its art, tappable areas and hints. One game state object. Separate modules for the map, bubbles, bag, Notebook, hints and each close-up puzzle. Every line of text in one file.
- **Food counts.** Hints count pieces in the feeding bowl as well as pieces in the bag.

## Build order

1. Engine with grey-box rooms; the whole game finishable.
2. Automated Playwright play-through at an iPad-sized viewport with touch, plus tests that a wrong lock code and a wrong recipe do not advance the game and that reloading mid-game restores progress.
3. Art, one room at a time, starting with the Welcome Hall. Screenshot each finished room, judge it against the art direction, revise before moving on. **Show the owner the Welcome Hall before drawing the other eight rooms.**
4. Animation and polish: idle motion, rescue animations, the intro panels, the ending, and all sound effects and music.
5. Final check at 1024 by 768, 1180 by 820 and 1366 by 1024: nothing clipped, every tappable thing reachable, all text readable. Run the play-through test again.
