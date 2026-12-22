// puzzles.js — the three chained locks and the trade-off that runs through them:
// Lock 1 copper key in dark soil · seed-vault keypad (clock clue) ·
// Lock 2 iron key inside the fern bloom (valve dial) · Lock 3 the grown glass key.

import { VAULT_CODE, VALVE_PRESSURE, GROW_LIGHT, GROW_WARMTH } from './rooms.js';
import { has, give, lightIn, togglePane } from './state.js';

// Keypad: four digits, the stopped clock's 5:14. Returns 'open' | 'wrong' | 'typing'.
export function pressKeypad(state, digit) {
  if (digit === 'C') { state.keypadEntry = ''; return 'typing'; }
  if (state.keypadEntry.length >= 4) state.keypadEntry = '';
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return 'typing';
  if (state.keypadEntry === VAULT_CODE) {
    state.flags.vaultOpen = true;
    give(state, 'seedPacket');
    give(state, 'flask');
    state.keypadEntry = '';
    return 'open';
  }
  state.keypadEntry = '';
  return 'wrong';
}

// Valve dial: nudge pressure by 10s; the pipe chart says the ferns drink at 60.
export function nudgeValve(state, delta) {
  state.pressure = Math.max(0, Math.min(120, state.pressure + delta));
  return state.pressure;
}

export function pullValveLever(state) {
  if (state.pressure !== VALVE_PRESSURE) return 'wrong-pressure';
  if (state.flags.fernBloomed) return 'already-bloomed';
  state.flags.fernBloomed = true;
  state.lastProgressAt = Date.now();
  return 'bloomed';
}

// Cutting the bloom stem needs the shears from Room 1's cupboard — the chain.
export function cutBloom(state) {
  if (!state.flags.fernBloomed) return 'no-bloom';
  if (has(state, 'ironKey') || state.locksOpen[1]) return 'already-have';
  if (!has(state, 'shears')) return 'need-shears';
  give(state, 'ironKey');
  return 'iron-key';
}

// Door locks, one per room, each key earned in the room before it.
export function tryDoor(state, roomIndex) {
  if (state.locksOpen[roomIndex]) return 'already-open';
  if (roomIndex === 0) {
    if (!has(state, 'copperKey')) return 'need-copper';
    state.locksOpen[0] = true; return 'unlocked';
  }
  if (roomIndex === 1) {
    if (!has(state, 'ironKey')) return 'need-iron';
    if (!state.flags.oiled) return 'rusted';
    state.locksOpen[1] = true; return 'unlocked';
  }
  if (!has(state, 'glassKey')) return 'need-glass';
  state.locksOpen[2] = true;
  state.over = 'won';
  return 'escaped';
}

// Digging the planter: trowel in hand, and one pane open so light reaches
// the soil — the first time the trade-off bites.
export function digPlanter(state) {
  if (has(state, 'copperKey') || state.locksOpen[0]) return 'already-dug';
  if (!has(state, 'trowel')) return 'need-trowel';
  if (lightIn(state, 'potting') < 1) return 'too-dark';
  state.flags.dugSoil = true;
  give(state, 'copperKey');
  return 'copper-key';
}

// The final trade-off, stated in numbers: 2 panes of light, warmth at 35+.
export function growGlassKey(state) {
  if (!state.flags.seedPlanted) return 'not-planted';
  if (has(state, 'glassKey')) return 'already-grown';
  const light = lightIn(state, 'dawn');
  if (light < GROW_LIGHT) return 'need-light';
  if (state.warmth < GROW_WARMTH) return 'too-cold';
  state.flags.glassGrown = true;
  give(state, 'glassKey');
  return 'grown';
}

// Open/close the next dawn pane from the trade-off panel.
export function stepDawnPane(state, open) {
  const panes = state.panesOpen.dawn;
  const idx = open ? panes.indexOf(false) : panes.lastIndexOf(true);
  if (idx === -1) return false;
  togglePane(state, 'dawn', idx);
  return true;
}

// A hint only once the room has stalled (45s without progress), pointing at
// the next link in the chain — never the whole solution at once.
export function nextHint(state) {
  const f = state.flags;
  if (!has(state, 'trowel')) return 'Hint: the potting table holds a tool worth taking.';
  if (lightIn(state, 'potting') < 1 && !has(state, 'copperKey'))
    return 'Hint: dark soil hides things. One open pane lets light in — and cold in.';
  if (!has(state, 'copperKey') && !state.locksOpen[0])
    return 'Hint: dig where the note says copper sleeps.';
  if (!f.vaultOpen) return 'Hint: the vault wakes when the clock does. Read the clock face.';
  if (!state.locksOpen[0]) return 'Hint: the copper key fits the brass padlock.';
  if (!has(state, 'shears')) return 'Hint: a shed key opens a cupboard; shears cut stems.';
  if (!f.fernBloomed) return 'Hint: the pipe chart names one exact pressure for the valve dial.';
  if (!has(state, 'ironKey') && !state.locksOpen[1])
    return 'Hint: something iron glints inside the fern bloom. Cut it free.';
  if (!state.locksOpen[1]) return 'Hint: rust first, key second. The bench held an oil can.';
  if (!f.seedPlanted) return 'Hint: moon-seeds from the vault belong in the moon planter.';
  if (!has(state, 'glassKey'))
    return 'Hint: 2 panes of light, warmth at 35 or more. Spend warmth, not seedlings.';
  return 'Hint: the glass key fits the dawn door. Go.';
}
