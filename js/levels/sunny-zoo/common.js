// Small helpers shared by the zoo rooms.

/**
 * An animal that gives its sticker the first time it is tapped. After that (and
 * straight after the sticker) it does `then`, or just plays its reaction.
 */
export const stickerTap = (stickerId, part, then) => async g => {
  if (!g.noted(stickerId)) {
    g.react(part);
    await g.sticker(stickerId, part);
    return;
  }
  if (then) return then(g);
  return g.react(part);
};

/** Take a half of the Song Card: sparkle, into the Notebook, shown full size. */
export const takeCard = (noteId, objId) => async g => {
  g.find(objId);
  g.addNote(noteId);
  await g.showCard(noteId);
  g.hud.pulse('notebook');
};

/** Take an item lying in the room. */
export const takeItem = (item, objId, flag) => g => {
  g.flags[flag] = true;
  g.find(objId);
  g.give(item, objId);
};
