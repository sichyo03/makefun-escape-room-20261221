// rooms.js — the whole glasshouse as data: 3 rooms, 48 hotspots (16 each),
// 14 items, 9 clues, 3 chained locks. Scene art lives in scene.js; rules in puzzles.js.

export const ITEMS = {
  trowel:      { name: 'Trowel',        glyph: 'trowel' },
  shedKey:     { name: 'Shed key',      glyph: 'key' },
  copperKey:   { name: 'Copper key',    glyph: 'key' },
  shears:      { name: 'Shears',        glyph: 'shears' },
  twine:       { name: 'Twine',         glyph: 'twine' },
  seedPacket:  { name: 'Moon-seeds',    glyph: 'seeds' },
  flask:       { name: 'Warmth flask',  glyph: 'flask' },
  oilCan:      { name: 'Oil can',       glyph: 'oil' },
  ironKey:     { name: 'Iron key',      glyph: 'key' },
  thermometer: { name: 'Thermometer',   glyph: 'thermo' },
  clayPot:     { name: 'Clay pot',      glyph: 'pot' },
  ribbon:      { name: 'Red ribbon',    glyph: 'ribbon' },
  wateringCan: { name: 'Watering can',  glyph: 'can' },
  glassKey:    { name: 'GLASS KEY',     glyph: 'glasskey' },
};

export const CLUES = {
  chalkboard: 'Chalkboard: vault wakes with the clock',
  clock:      'Clock stopped at 5:14',
  planterNote:'Note: copper sleeps in dark soil',
  paneNote:   'Pane rule: light in, cold in',
  pipeChart:  'Pipe chart: ferns drink at 60',
  fernTag:    'Fern tag: bloom hides iron',
  mural:      'Mural: 2 light, warmth 35+',
  thermometer:'Thermometer: seedling line is 35',
  dawnStone:  'Dawn stone: grow your way out',
};

export const ROOMS = [
  { id: 'potting', title: 'ROOM 1 · POTTING ROOM', lockName: 'Lock 1 · brass padlock' },
  { id: 'fern',    title: 'ROOM 2 · FERN GALLERY', lockName: 'Lock 2 · rusted iron lock' },
  { id: 'dawn',    title: 'ROOM 3 · DAWN VAULT',   lockName: 'Lock 3 · dawn door' },
];

// Hotspot boxes are in scene coordinates (1280 x 588). `act` is handled in main.js.
const H = (id, x, y, w, h, label, act) => ({ id, x, y, w, h, label, act });

export const HOTSPOTS = {
  potting: [
    H('paneA',   58,  62, 150, 250, 'Glass pane A — open for light, pay warmth', 'pane'),
    H('paneB',  222,  62, 150, 250, 'Glass pane B — open for light, pay warmth', 'pane'),
    H('chalk',  408,  70, 230, 150, 'Chalkboard clue', 'chalk'),
    H('clock',  676,  58, 120, 120, 'Stopped clock', 'clock'),
    H('hook',   828,  84,  86, 130, 'Key hook', 'hook'),
    H('cupboard',936, 70, 150, 240, 'Supply cupboard', 'cupboard'),
    H('door1', 1112,  60, 140, 430, 'Door — Lock 1, brass padlock', 'door'),
    H('vault',  936, 330, 150, 160, 'Seed vault + keypad', 'vault'),
    H('table',  400, 330, 300, 150, 'Potting table', 'table'),
    H('planter',724, 360, 190, 140, 'Dark soil planter', 'planter'),
    H('mat',    120, 470, 220,  70, 'Woven mat', 'mat'),
    H('seedlings',60, 350, 300, 110, '12 seedlings — keep them alive', 'seedlings'),
    H('lamp',   560,   8, 110, 110, 'Hanging lamp', 'lamp'),
    H('child',  262, 300, 120, 210, 'Mina, the child gardener', 'child'),
    H('sacks',  724, 150, 190,  90, 'Soil sacks', 'sacks'),
    H('note',   408, 236, 230,  70, 'Pinned note', 'note'),
  ],
  fern: [
    H('paneC',   58,  62, 150, 250, 'Glass pane C — open for light, pay warmth', 'pane'),
    H('paneD',  222,  62, 150, 250, 'Glass pane D — open for light, pay warmth', 'pane'),
    H('chart',  408,  70, 230, 150, 'Pipe chart clue', 'chart'),
    H('mural',  676,  58, 230, 150, 'Mural behind the frost', 'mural'),
    H('valve',  936, 120, 150, 220, 'Irrigation valve + dial', 'valve'),
    H('door2', 1112,  60, 140, 430, 'Door — Lock 2, rusted iron', 'door'),
    H('fern',   430, 270, 280, 240, 'Giant fern', 'fern'),
    H('bench',  740, 360, 300, 130, 'Work bench', 'bench'),
    H('pipes',  400, 236, 500,  56, 'Copper pipes', 'pipes'),
    H('tag',    724, 270, 120,  80, 'Fern tag clue', 'tag'),
    H('pool',    80, 450, 330, 100, 'Rain pool', 'pool'),
    H('pots',    80, 340, 300, 100, 'Clay pots row', 'pots'),
    H('lamp2',  560,   8, 110, 110, 'Hanging lamp', 'lamp'),
    H('child2', 262, 300, 120, 210, 'Mina, the child gardener', 'child'),
    H('crates', 936, 370, 150, 120, 'Crates', 'crates'),
    H('gauge',  936,  60, 150,  60, 'Pressure gauge', 'gauge'),
  ],
  dawn: [
    H('paneE',   58,  62, 150, 250, 'Dawn pane E — open for light, pay warmth', 'pane'),
    H('paneF',  222,  62, 150, 250, 'Dawn pane F — open for light, pay warmth', 'pane'),
    H('stone',  408,  70, 260, 150, 'Dawn stone inscription', 'stone'),
    H('thermo', 700,  70, 110, 170, 'Thermometer', 'thermo'),
    H('shelf',  840,  80, 240, 150, 'Seed shelf', 'shelf'),
    H('door3', 1112,  60, 140, 430, 'DAWN DOOR — Lock 3', 'door'),
    H('moonPlanter', 470, 300, 300, 210, 'Moon planter', 'moonPlanter'),
    H('vaultShelf', 840, 280, 240, 210, 'Seed vault shelves', 'vaultShelf'),
    H('seedlings3', 60, 350, 330, 110, 'Seedlings you carried through', 'seedlings'),
    H('ribbonBox', 700, 300, 120, 100, 'Ribbon box', 'ribbonBox'),
    H('canSpot', 120, 470, 200,  80, 'Watering can', 'canSpot'),
    H('sunDial', 840, 500, 240,  70, 'Sun dial', 'sunDial'),
    H('lamp3',  560,   8, 110, 110, 'Hanging lamp', 'lamp'),
    H('child3', 262, 300, 120, 210, 'Mina, the child gardener', 'child'),
    H('frostWall', 408, 236, 260,  56, 'Frost creeping in', 'frostWall'),
    H('tools',  700, 420, 120,  90, 'Old tools', 'tools'),
  ],
};

export const TOTAL_HOTSPOTS = Object.values(HOTSPOTS).reduce((n, r) => n + r.length, 0); // 48
export const VAULT_CODE = '0514';        // the clock stopped at 5:14
export const VALVE_PRESSURE = 60;        // the pipe chart's number
export const GROW_LIGHT = 2;             // dawn panes the moon-seed needs
export const GROW_WARMTH = 35;           // warmth floor the seedling survives
export const PANE_OPEN_COST = 10;        // warmth paid per pane opened
export const PANE_CLOSE_GAIN = 6;        // warmth regained per pane closed (never a free loop)
