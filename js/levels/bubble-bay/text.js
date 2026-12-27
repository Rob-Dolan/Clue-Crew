// Every line of text in the game lives in this one file.
// Room names, puzzle answers and the lines spoken by Marina, Mo, Otto and Nan are final.

export const T = {
  ui: {
    title: 'Clue Crew',
    level: 'Lights Out at Bubble Bay',
    short: 'Bubble Bay',
    play: 'Play',
    cont: 'Continue',
    newGame: 'New Game',
    playAgain: 'Play Again',
    allDone: 'All done here! Try the map.',
    caseClosed: 'Case closed! Everyone is home.',
  },

  intro: [
    'A big storm hits Bubble Bay.',
    'Zap! The lights go out.',
    'Marina needs the Clue Crew!',
  ],

  rooms: {
    'shark-bay': 'Shark Bay',
    'reef-tunnel': 'Rainbow Reef Tunnel',
    'jelly-glow': 'Jelly Glow Room',
    'touch-pool': 'Touch Pool',
    'welcome-hall': 'Welcome Hall',
    'penguin-beach': 'Penguin Beach',
    'pump-room': 'Pump Room',
    'fish-kitchen': 'Fish Kitchen',
    'gift-shop': 'Gift Shop',
  },

  // names on creature stickers
  names: {
    hammerhead: 'Hammerhead',
    manta: 'Manta Ray',
    sawfish: 'Sawfish',
    'whale-shark': 'Whale Shark',
    'zebra-shark': 'Zebra Shark',
    nettle: 'Sea Nettle',
    moon: 'Moon Jelly',
    spotted: 'Spotted Jelly',
    comb: 'Comb Jelly',
  },

  cards: {
    lunchTitle: 'Inky’s Lunch',
  },

  // ---- spoken lines (final) ----
  marina: {
    hello: ['The power is out! Three friends are stuck.', 'Can you help them get home?'],
    lock: ['Tuck’s tank has a number lock. I forgot the numbers!', 'My shadow card is in the desk drawer.'],
  },
  mo: ['The pump stopped! Coral can’t swim home.', 'Two pipes are missing. Can you find them?', 'One is bent. One is straight.'],
  otto: ['Hi! I am Otto. Tap a plant.', 'I will cut it for you.'],
  nan: ['Lost things go in my red box.', 'Now where did I put it?'],
  penguin: 'Honk!',

  // ---- hints from Pip: nudge first, then the clear instruction ----
  hints: {
    'welcome-hall': {
      card: ['Marina knows about the lock. Tap her!', 'Look in the desk drawer.'],
      stickersNudge: 'Whose shadows are these? Try the map.',
      stickersShark: 'Find the shark and the ray in Shark Bay.',
      stickersJelly: 'Find the jelly in the Jelly Glow Room.',
      lock: ['Match each shadow to a sticker in your Notebook.', 'Put the 3 numbers in the lock, in order.'],
    },
    'shark-bay': {
      noCard: ['Wow, big fish! We need a clue first.', 'Go to the Welcome Hall and talk to Marina.'],
      find: ['Tap a fish to see it up close.', 'Find the 2 fish that match your shadow card.'],
    },
    'jelly-glow': {
      noCard: ['So pretty! We need a clue first.', 'Go to the Welcome Hall and talk to Marina.'],
      find: ['Tap a tube to wake the jellies.', 'Find the jelly that matches your shadow card.'],
    },
    'fish-kitchen': {
      card: ['Inky looks hungry. What does he like to eat?', 'Move the apron. Read the lunch card.'],
      foodNudge: 'Look at the lunch card. We need more food.',
      shrimp: 'Open the cool box. Take 4 shrimp.',
      fish: 'Get 3 fish at Penguin Beach.',
      seaweed: 'Get 2 seaweed in the Rainbow Reef Tunnel.',
      cook: ['Time to make lunch! Tap the blue bowl.', 'Count with the card: 3 fish, 2 seaweed, 4 shrimp.'],
    },
    'penguin-beach': {
      penguin: ['That penguin will not move. What do penguins like to chase?', 'Tap the red ball.'],
      fish: ['The bucket is free! Take some fish.', 'Inky needs 3 fish.'],
    },
    'reef-tunnel': {
      otto: ['The diver is waving. Tap him!', 'Tap Otto the diver.'],
      plant: ['Otto can cut plants. Which one is seaweed?', 'Tap a tall green plant.'],
      tray: 'Take the leaf from the tray.',
    },
    'pump-room': {
      missingNudge: 'The board has 2 gaps. We need 2 pipes.',
      bent: 'Look for a bent pipe in the Touch Pool.',
      straight: 'Look for a straight pipe in the Gift Shop.',
      fit: ['You have both pipes! Tap the pipe board.', 'Tap each gap to put a pipe in.'],
      turn: ['Turn the pipes. Make a path for the water.', 'Tap the pipe where the water stops.'],
      wheel: 'The water is ready! Tap the red wheel.',
    },
    'touch-pool': {
      shell: ['That crab has a funny shell. What does it want?', 'Tap the sand hills. Find a new shell.'],
      give: ['The crab would love that shell!', 'Tap the shell in your bag. Then tap the crab.'],
      pipe: 'The crab left the pipe. Take it!',
    },
    'gift-shop': {
      box: ['Nan has a lost box. Where is it?', 'Tap the tall toy rack to move it.'],
      inside: ['Look inside the red box.', 'Lift the things out. The pipe is at the bottom.'],
    },
  },
};
