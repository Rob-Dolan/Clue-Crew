# Level 2 design: Windy Day at Sunny Hill Zoo

Same shape as level 1: nine rooms on a 3 x 3 map, three friends to send home, three
puzzles that each use three rooms. Pip is the only character who returns. Everything
else (people, friends, puzzles, clues) is new.

Decided with the owner: Pip only carries over; bright windy morning (no dark rooms);
both levels open from the title screen, each with its own saved game.

As in level 1, room names, puzzle answers and the lines spoken by the people are
treated as final once the owner has seen them. Ask before changing them. Hint wording
can be polished freely.

## Story

A big wind blew all night at Sunny Hill Zoo. In the morning three baby animals are far
from home. Zara the zookeeper asks the Clue Crew to help before the zoo opens.

Intro captions:

1. The wind blows all night at Sunny Hill Zoo.
2. Whoosh! Three little friends are far from home.
3. Zara needs the Clue Crew!

Ending: the wind drops, the gates open, balloons go up. Caption: "Case closed! Everyone is home."

## Map

| | | |
|---|---|---|
| Giraffe Lookout | Monkey Island | Panda Garden |
| Elephant Splash | **Zoo Square** (start) | Train Stop |
| Little Farm | Snack Shack | Animal Doctor |

## The three friends

| Friend | Who | Stuck where | Puzzle | Home |
|---|---|---|---|---|
| Kiki | parrot chick | on top of the clock in Zoo Square | play her song on the bells | her perch in Zoo Square |
| Peanut | baby elephant | covered in mud in Elephant Splash | give him a bath | beside his mum in Elephant Splash |
| Bao | red panda | lost in the bamboo maze in Panda Garden | walk him out of the maze | his tree house in Panda Garden |

## People and what they say

| Who | Where | Lines |
|---|---|---|
| Zara, zookeeper | Zoo Square | On arrival: "What a windy night! Three friends are far from home." / "Can you help them get back?" |
| | | When tapped: "Kiki is up on the clock! She comes down for her song." / "Oh no! The wind tore my song card in two." / "One half blew to the giraffes. One half blew to the monkeys." |
| Dee, animal doctor | Animal Doctor | "Hello! I am Dee, the animal doctor." / "Soap? It is by the sink. Mind out, it is slippery!" |
| Gus, train driver | Train Stop | Before: "Oh dear! My train cars are mixed up." / "Tap them in order: 1, 2, 3." |
| | | After: "All aboard! Thank you." / "Take a plank from my cart." |
| Pop, popcorn seller | Snack Shack | "Hi! I am Pop. Want some popcorn?" / "Turn the handle to pop the corn!" |
| Mum elephant | Elephant Splash | "Toot!" (and a picture thought: a clean Peanut with a question mark) |
| Goat | Little Farm | "Maa!" |

## Puzzle 1: Kiki's song (Zoo Square, Giraffe Lookout, Monkey Island)

New skill: playing a tune in order. Kiki flies down when she hears her song.

The song bells are five coloured bells, each with its own shape so colour is never the
only clue: red heart, yellow sun, green leaf, blue moon, purple star (low note to high).

**Answer (6 notes): leaf, sun, moon, leaf, heart, star.**
First half of the card: leaf, sun, moon. Second half: leaf, heart, star.

Steps:

1. Zoo Square: Zara explains. The bells can be played at any time (any six notes that
   are not the song get a gentle wobble and the row clears).
2. Giraffe Lookout: the first half is stuck high in the tall tree. Pull the rope twice to
   lift the leaf basket; the giraffe walks over to eat, bumps the branch and the card
   falls. Take it.
3. Monkey Island: a monkey on the island holds the second half and thinks of a banana.
   Shake the banana tree (a leaf, a coconut, then a banana fall). Take the banana, give
   it to the monkey, and the monkey throws the card over. Take it.
4. Zoo Square: play the six notes. Kiki sings them back and flies down to her perch.

## Puzzle 2: Peanut's bath (Elephant Splash, Little Farm, Animal Doctor)

New skill: doing steps in a sensible order. Peanut is so muddy his mum does not know him.

**Answer: water, soap, brush, water.** Each step takes three taps on Peanut.
The hose is already at the bath. A wrong tool does something funny and harmless (soap
slides off dry mud, the brush on dry mud makes a dust cloud and a sneeze).

Steps:

1. Elephant Splash: tap Peanut or his mum to see the problem. The bath has a hose, an
   empty soap dish and an empty brush hook.
2. Little Farm: open the three stable doors (cow, sheep, pony). The brush hangs by the
   pony. Take it.
3. Animal Doctor: Dee points to the soap. It slips away twice (sink, then the scales)
   and is caught the third time in the towel basket. Take it.
4. Elephant Splash: wet him, soap him, scrub him, rinse him. Mum knows him and he trots
   to her side.

## Puzzle 3: Bao's maze (Panda Garden, Train Stop, Snack Shack)

New skill: finding a way through a maze. The maze is seen from above, 7 by 5 squares.
Tap a square next to Bao and he hops there. Two things block the only way out: a big
puddle and a peacock who will not move.

**Answer: lay the plank over the puddle, give the peacock popcorn, then walk
right, right, down, down, right, right, up, up to the gate.**

```
.  .  .  .  .  #  .
.  #  #  #  .  #  .
.  #  B  .  ~  #  X      B Bao   ~ puddle   P peacock   X gate   # hedge
.  #  #  #  .  #  .
.  .  .  .  .  P  .
```

Steps:

1. Panda Garden: Bao's ears show over the hedge; he thinks of his tree house. Open the maze.
2. Train Stop: Gus's three cars (marked 3, 1, 2 with dots and digits) are mixed up. Tap
   them in order 1, 2, 3 and each one hooks on. The train pulls forward and the plank
   cart is free. Take a plank.
3. Snack Shack: turn the handle of Pop's popcorn machine three times. Take the popcorn.
4. Panda Garden: place the plank, feed the peacock, walk Bao to the gate. He climbs
   into his tree house.

## Notebook

- Left page: the two halves of the Song Card.
- Right page: nine animal stickers, one per room, just for collecting (no numbers, not
  needed for any puzzle): flamingo, giraffe, monkey, koi fish, elephant, zebra, goat,
  squirrel, hedgehog.

## Bag items

leaves are not an item (the basket does the work). Items: banana, brush, soap, plank, popcorn.

## Sound and music

A new tune (sunny, bouncy, in a major key) in place of the Bubble Bay tune; birdsong and
gusts of wind in place of bubbles and rain. The song bells play real notes.

## Build stages

1. Engine: level picker on the title screen, a saved game per level, daytime rooms.
2. Zoo level with plain boxes, fully playable.
3. Play-through tests for the zoo on Chromium and WebKit.
4. Art: friends, people, close-ups, then the nine rooms in the level 1 Toy style.
5. Music, sounds, final check at 1024 x 768, 1180 x 820 and 1366 x 1024.
