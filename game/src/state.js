// state.js — one game state object: warmth (the linked resource), inventory,
// locks, panes, clues, and the persistent consequences carried across all 3 rooms.

import { PANE_OPEN_COST, PANE_CLOSE_GAIN } from './rooms.js';

export function newGame() {
  return {
    room: 0,                 // 0 potting, 1 fern gallery, 2 dawn vault
    warmth: 100,             // the resource every pane spends; 0 = frost wins
    minWarmth: 100,          // lowest warmth ever — decides seedlings at the end
    secondsLeft: 600,        // frost arrives at dawn: 10:00 on the clock
    inventory: [],           // item ids, in pickup order
    cluesFound: new Set(),
    panesOpen: { potting: [false, false], fern: [false, false], dawn: [false, false] },
    panesOpenedTotal: 0,     // persistent: every pane ever opened, all rooms
    locksOpen: [false, false, false],
    flags: {},               // dugSoil, vaultOpen, fernBloomed, oiled, seedPlanted, glassGrown...
    pressure: 20,            // valve dial position
    keypadEntry: '',
    lastProgressAt: Date.now(),
    over: null,              // 'won' | 'frost' | 'time'
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
  state.lastProgressAt = Date.now();
}

export function learn(state, clue) {
  const fresh = !state.cluesFound.has(clue);
  state.cluesFound.add(clue);
  if (fresh) state.lastProgressAt = Date.now();
  return fresh;
}

// Spend or regain warmth; returns false when the frost takes the glasshouse.
export function changeWarmth(state, delta) {
  state.warmth = Math.max(0, Math.min(100, state.warmth + delta));
  state.minWarmth = Math.min(state.minWarmth, state.warmth);
  if (state.warmth <= 0 && !state.over) state.over = 'frost';
  return state.warmth > 0;
}

// Toggle one pane: light in, cold in. Opening costs 10 warmth, closing
// returns only 6, so toggling can never farm warmth back.
export function togglePane(state, roomId, index) {
  const panes = state.panesOpen[roomId];
  panes[index] = !panes[index];
  if (panes[index]) {
    state.panesOpenedTotal += 1;
    changeWarmth(state, -PANE_OPEN_COST);
  } else {
    changeWarmth(state, PANE_CLOSE_GAIN);
  }
  state.lastProgressAt = Date.now();
  return panes[index];
}

export function lightIn(state, roomId) {
  return state.panesOpen[roomId].filter(Boolean).length;
}

// 12 seedlings ride through every room; how cold it ever got decides how
// many are still alive when the dawn door opens. Persistent consequence.
export function seedlingsAlive(state) {
  if (state.minWarmth >= 55) return 12;
  if (state.minWarmth >= 45) return 11;
  if (state.minWarmth >= 35) return 10;
  if (state.minWarmth >= 25) return 8;
  if (state.minWarmth >= 15) return 6;
  return 4;
}

// The checklist the player (and the cover screenshot) reads at a glance.
export function checklist(state) {
  const f = state.flags;
  return [
    { label: 'Find the copper key (Lock 1)', done: has(state, 'copperKey') || state.locksOpen[0] },
    { label: 'Open the seed vault keypad', done: !!f.vaultOpen },
    { label: 'Unlock Room 2 · Fern Gallery', done: state.locksOpen[0] },
    { label: 'Bloom the fern, take iron key', done: has(state, 'ironKey') || state.locksOpen[1] },
    { label: 'Unlock Room 3 · Dawn Vault', done: state.locksOpen[1] },
    { label: 'Grow the glass key, escape', done: state.over === 'won' },
  ];
}
