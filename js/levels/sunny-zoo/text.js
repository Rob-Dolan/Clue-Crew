// Every line of text in the zoo level lives in this one file.
// Room names, puzzle answers and the lines spoken by Zara, Dee, Gus and Pop are final
// once the owner has seen them: ask before changing them. Hint wording may be polished.

export const T = {
  ui: {
    title: 'Clue Crew',
    level: 'Windy Day at Sunny Hill Zoo',
    short: 'Sunny Hill Zoo',
    play: 'Play',
    cont: 'Continue',
    newGame: 'New Game',
    playAgain: 'Play Again',
    allDone: 'All done here! Try the map.',
    caseClosed: 'Case closed! Everyone is home.',
  },

  intro: [
    'The wind blows all night at Sunny Hill Zoo.',
    'Whoosh! Three little friends are far from home.',
    'Zara needs the Clue Crew!',
  ],

  rooms: {
    'giraffe-lookout': 'Giraffe Lookout',
    'monkey-island': 'Monkey Island',
    'panda-garden': 'Panda Garden',
    'elephant-splash': 'Elephant Splash',
    'zoo-square': 'Zoo Square',
    'train-stop': 'Train Stop',
    'little-farm': 'Little Farm',
    'snack-shack': 'Snack Shack',
    'animal-doctor': 'Animal Doctor',
  },

  // names on the animal stickers (one per room, just for collecting)
  names: {
    flamingo: 'Flamingo',
    giraffe: 'Giraffe',
    monkey: 'Monkey',
    koi: 'Koi Fish',
    elephant: 'Elephant',
    zebra: 'Zebra',
    goat: 'Goat',
    squirrel: 'Squirrel',
    hedgehog: 'Hedgehog',
  },

  // ---- spoken lines ----
  zara: {
    hello: ['What a windy night! Three friends are far from home.', 'Can you help them get back?'],
    song: ['Kiki is up on the clock! She comes down for her song.', 'Oh no! The wind tore my song card in two.', 'One half blew to the giraffes. One half blew to the monkeys.'],
  },
  dee: ['Hello! I am Dee, the animal doctor.', 'Soap? It is by the sink. Mind out, it is slippery!'],
  gus: {
    before: ['Oh dear! My train cars are mixed up.', 'Tap them in order: 1, 2, 3.'],
    after: ['All aboard! Thank you.', 'Take a plank from my cart.'],
  },
  pop: ['Hi! I am Pop. Want some popcorn?', 'Turn the handle to pop the corn!'],
  elephant: 'Toot!',
  goat: 'Maa!',

  // ---- hints from Pip: nudge first, then the clear instruction ----
  hints: {
    'zoo-square': {
      talk: ['Kiki is up on the clock! Who can help?', 'Tap Zara.'],
      halvesNudge: 'We need both halves of the song card. Try the map.',
      halfA: 'Look for half of the card at Giraffe Lookout.',
      halfB: 'Look for half of the card on Monkey Island.',
      play: ['You have the whole song! Tap the bells.', 'Play the 6 bells in order, like the card.'],
    },
    'giraffe-lookout': {
      high: ['The card is too high. Who is tall?', 'Pull the rope to lift the leaves.'],
      again: 'Pull the rope again.',
      take: 'The card fell down. Take it!',
    },
    'monkey-island': {
      tree: ['That monkey has the card. What do monkeys like to eat?', 'Tap the banana tree to shake it.'],
      banana: 'A banana fell down. Take it!',
      give: ['The monkey would love that banana!', 'Tap the banana in your bag. Then tap the monkey.'],
      take: 'The monkey threw the card over. Take it!',
    },
    'elephant-splash': {
      toolsNudge: 'Peanut is so muddy! He needs a bath.',
      soap: 'Get soap from the Animal Doctor.',
      brush: 'Get a brush at the Little Farm.',
      open: ['You have soap and a brush! Time for a bath.', 'Tap Peanut.'],
      wet: ['How does a bath begin?', 'First make him wet. Tap the hose. Then tap Peanut.'],
      soapUp: ['He is wet. What makes bubbles?', 'Tap the soap. Then tap Peanut.'],
      scrub: ['So many bubbles! Now rub the mud off.', 'Tap the brush. Then tap Peanut.'],
      rinse: ['Nearly done! Wash the bubbles away.', 'Tap the hose. Then tap Peanut.'],
    },
    'little-farm': {
      doors: ['Who gets brushed on a farm? Look in the stable.', 'Tap the stable doors to open them.'],
      take: 'The brush is by the pony. Take it!',
    },
    'animal-doctor': {
      dee: ['Dee has soap. Tap her!', 'Tap Dee.'],
      chase: ['Can you catch the soap?', 'Tap the soap. It slips, so tap it again!'],
      take: 'The soap is in the basket. Take it!',
    },
    'panda-garden': {
      look: ['Bao is lost in the maze. Have a look!', 'Tap the maze.'],
      itemsNudge: 'Two things block the way. What can help?',
      plank: 'Get a plank at the Train Stop.',
      popcorn: 'Get popcorn at the Snack Shack.',
      open: ['You can clear the way! Tap the maze.', 'Tap the maze.'],
      puddle: ['Bao does not like wet paws.', 'Tap the puddle to lay the plank.'],
      peacock: ['That peacock looks hungry.', 'Tap the peacock to give it popcorn.'],
      walk: ['Find the way to the gate.', 'Tap the path next to Bao.'],
    },
    'train-stop': {
      gus: ['Gus needs help with his train. Tap him!', 'Tap Gus.'],
      cars: ['Which car comes first?', 'Tap the cars in order: 1, 2, 3.'],
      take: 'The cart is free. Take a plank!',
    },
    'snack-shack': {
      handle: ['Pop makes popcorn. How does the machine work?', 'Tap the handle 3 times.'],
      take: 'The popcorn is ready. Take it!',
    },
  },
};
