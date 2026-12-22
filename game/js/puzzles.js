/* LOWWATER puzzles: 36 hotspots, 12 items, 8 clues, 3 chained locks.
   Lock 1 keypad  <- the painting's three numbered boats, in plain sight.
   Lock 2 padlock <- the brass key in the desk drawer (screwdriver first).
   Lock 3 dial    <- understanding, not brute force: the hour the clock
                     drowned, the mark the river reached, the unlit boat. */
"use strict";

const KEYPAD_CODE = "472";
const DIAL_SEQUENCE = [9, 6, 7];

const CLUES = {
  painting:  "Three boats ride the painted river, numbered 4, 7 and 2. Only the middle boat carries no lamp.",
  clock:     "The wall clock drowned at nine-forty. Its hands have not moved since the river first came in.",
  tidechart: "The pinned tide chart: the river's highest mark is the sixth line, and it is still climbing.",
  note:      "The torn note: 'Final dial — the hour the clock drowned, the mark the river reached, the boat with no lamp.'",
  spines:    "Book spines, left to right: RIVER, RIVER, DOOR. Someone shelved a warning, not a library.",
  window:    "Scratches on the window glass count the floods: six marks, the last one fresh and wet.",
  safe:      "Etched into the safe door: 'What the river reads, the river keeps. Read less. Leave sooner.'",
  ash:       "In the stove ash, a finger has drawn an arrow pointing up — at the water gauge by the door."
};

const ITEMS = {
  screwdriver: { label: "Screwdriver", icon: "screwdriver", use: "A flat-head screwdriver, still dry." },
  magnifier:   { label: "Magnifier",   icon: "magnifier",   use: "Through it, small print stops hiding." },
  brasskey:    { label: "Brass Key",   icon: "key",         use: "Heavy, warm, and shaped for a padlock." },
  tornnote:    { label: "Torn Note",   icon: "note",        use: "Half a page, in a hand that hurried." },
  tidechart:   { label: "Tide Chart",  icon: "chart",       use: "Six flood lines ruled in pencil. The sixth is wet." },
  candle:      { label: "Candle",      icon: "candle",      use: "A stub of candle, wick unburnt." },
  matches:     { label: "Matches",     icon: "matches",     use: "Three matches. The box is damp but sound." },
  oilcan:      { label: "Oil Can",     icon: "oilcan",      use: "Machine oil. For things the river has seized." },
  crank:       { label: "Crank",       icon: "crank",       use: "A winding crank with a square socket." },
  gear:        { label: "Brass Gear",  icon: "gear",        use: "One gear, teeth like a small sun." },
  rope:        { label: "Rope",        icon: "rope",        use: "Tarred rope, long enough to matter." },
  valvewheel:  { label: "Valve Wheel", icon: "wheel",       use: "A red valve wheel, paint flaking." }
};

/* 36 clickable places in the one room: [id, label, x, y, width, height] */
const HOTSPOTS = [
  ["window",      "Arched window",        232, 104, 138, 232],
  ["sill",        "Window sill",          226, 332, 150,  26],
  ["painting",    "Painting of boats",    402, 108, 202, 184],
  ["clock",       "Stopped wall clock",   614, 112, 104, 128],
  ["tidechart",   "Pinned tide chart",    736, 142,  78, 122],
  ["keypad",      "Keypad lock",          876, 142,  84, 112],
  ["padlock",     "Brass padlock",        936, 262,  92,  92],
  ["dial",        "Brass dial lock",      906, 362, 100, 100],
  ["handle",      "Door handle",         1016, 282,  44,  60],
  ["gauge",       "Water gauge",         1062, 150,  34, 300],
  ["shelf-top",   "Top shelf",             22, 112, 148,  86],
  ["shelf-mid",   "Middle shelf",          22, 202, 148,  88],
  ["shelf-low",   "Book spines",           22, 294, 148,  92],
  ["shelf-base",  "Shelf cupboard",        22, 390, 148,  84],
  ["desk-top",    "Desk top",             566, 392,  88,  56],
  ["lamp",        "Desk lamp",            336, 318,  84,  96],
  ["papers",      "Wet papers",           438, 402, 120,  42],
  ["drawer",      "Desk drawer",          468, 452, 176,  72],
  ["chair",       "Chair",                614, 466,  40,  96],
  ["safe",        "Iron safe",           1106, 356, 142, 168],
  ["stove",       "Iron stove",          1118, 196, 126, 150],
  ["stove-pipe",  "Stove pipe",          1158,  40,  52, 160],
  ["oilspot",     "Beside the stove",     1096, 318,  52,  44],
  ["plant",       "Drowned plant",        196, 372,  84, 132],
  ["coatstand",   "Coat stand",           766, 286,  72, 222],
  ["rug",         "Soaked rug",           420, 516, 440,  84],
  ["floorboard",  "Loose floorboard",     300, 540, 130,  52],
  ["crate",       "Wooden crate",          52, 482, 126, 104],
  ["barrel",      "Rain barrel",          186, 472,  92, 118],
  ["pipe",        "Ceiling pipe",         300,  18, 560,  44],
  ["vent",        "Wall vent",            640,  76,  84,  40],
  ["crack",       "Crack in the wall",    726, 292,  44, 150],
  ["skirting",    "Skirting board",       200, 436, 220,  36],
  ["drain",       "Floor drain",          884, 532,  96,  56],
  ["hanging-lamp","Hanging lamp",         560,  30,  92, 110],
  ["bookstack",   "Stack of books",       668, 470,  92,  78]
];

/* Hints arrive only after a stall, and each one costs floodwater. */
function nextHint() {
  if (!game.locksOpen.keypad && !game.cluesRead.painting)
    return "Hint: the painting is not decoration. Its boats are numbered — read them left to right.";
  if (!game.locksOpen.keypad)
    return "Hint: three painted boats, three keypad digits. The river is already in the room; spend the code.";
  if (!hasItem("screwdriver"))
    return "Hint: something flat and useful is shelved among the books on the left wall.";
  if (!game.flags.drawerOpen)
    return "Hint: select the screwdriver, then work on the desk drawer. Drawers keep keys.";
  if (!game.locksOpen.padlock)
    return "Hint: the brass key from the drawer fits the padlock and chain on the door.";
  if (!hasItem("oilcan"))
    return "Hint: the final dial has seized with river grit. Oil lives beside things that burn.";
  if (!game.flags.dialOiled)
    return "Hint: select the oil can, then oil the brass dial before you turn it.";
  return "Hint: the note names three numbers — the clock's hour, the chart's highest mark, the unlit boat.";
}
