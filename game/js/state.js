/* LOWWATER state: the one linked resource is the floodwater.
   Every clue read raises it; a hint raises it more; at the door
   locks' height the room is lost. */
"use strict";

const WATER_START_INCHES = 4;
const WATER_PER_CLUE_INCHES = 2;
const WATER_PER_HINT_INCHES = 4;
const WATER_PER_MISTAKE_INCHES = 3;
const WATER_FATAL_INCHES = 40;
const HINT_STALL_CLICKS = 14;
const HINT_STALL_SECONDS = 50;

function freshGameState() {
  return {
    waterInches: WATER_START_INCHES,
    locksOpen: { keypad: false, padlock: false, dial: false },
    cluesRead: {},          // clue id -> true, 8 clues in all
    itemsHeld: [],          // item ids in pickup order, 12 items in all
    selectedItem: null,
    searched: {},           // hotspot id -> times searched
    flags: {},              // one-off world changes: drawerOpen, dialOiled...
    clicksSinceProgress: 0,
    secondsSinceProgress: 0,
    elapsedSeconds: 0,
    hintsUsed: 0,
    mistakes: 0,
    keypadEntry: "",
    dialEntry: [],
    escaped: false,
    drowned: false,
    message: ""
  };
}

let game = freshGameState();

function locksOpenCount() {
  return Object.values(game.locksOpen).filter(Boolean).length;
}
function cluesReadCount() {
  return Object.keys(game.cluesRead).length;
}
function hasItem(itemId) {
  return game.itemsHeld.includes(itemId);
}
function giveItem(itemId) {
  if (!hasItem(itemId)) game.itemsHeld.push(itemId);
}
function markProgress() {
  game.clicksSinceProgress = 0;
  game.secondsSinceProgress = 0;
}
function hintUnlocked() {
  return game.clicksSinceProgress >= HINT_STALL_CLICKS
      || game.secondsSinceProgress >= HINT_STALL_SECONDS;
}
/* Raise the flood. Returns true when the water reaches the locks. */
function raiseWater(inches) {
  game.waterInches += inches;
  if (game.waterInches >= WATER_FATAL_INCHES && !game.escaped) {
    game.drowned = true;
    return true;
  }
  return false;
}
/* Reading a clue for the first time always lets the river in. */
function readClue(clueId) {
  if (game.cluesRead[clueId]) return false;
  game.cluesRead[clueId] = true;
  raiseWater(WATER_PER_CLUE_INCHES);
  markProgress();
  return true;
}
function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m + ":" + String(s).padStart(2, "0");
}
