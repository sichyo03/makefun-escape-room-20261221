// scene.js — one big illustrated room per frame, drawn as SVG shapes:
// glass pane wall with frost, door with its lock, table, plants, Mina the
// child gardener, chalkboard clues. No cards, no emoji — a room you can read
// at thumbnail size. Hotspot overlays are added by main.js.

import { ROOMS, HOTSPOTS } from './rooms.js';
import { lightIn as lightInSafe } from './state.js';

const W = 1280, H = 588;

function paneWall(x, open, frost) {
  const sky = open ? '#ffe9a8' : '#9fc6e8';
  const rays = open
    ? `<polygon points="${x + 20},300 ${x + 150},300 ${x + 330},560 ${x + 60},560" fill="rgba(255,214,110,.45)"/>`
    : '';
  const frostStars = frost
    ? [0, 1, 2, 3, 4, 5].map(i =>
        `<text x="${x + 18 + (i % 3) * 48}" y="${120 + Math.floor(i / 3) * 110}" font-size="34" fill="rgba(255,255,255,.9)">✳</text>`).join('')
    : '';
  return `${rays}
    <rect x="${x}" y="52" width="158" height="268" rx="10" fill="${sky}" stroke="#5b4632" stroke-width="10"/>
    <line x1="${x + 79}" y1="52" x2="${x + 79}" y2="320" stroke="#5b4632" stroke-width="7"/>
    <line x1="${x}" y1="186" x2="${x + 158}" y2="186" stroke="#5b4632" stroke-width="7"/>
    ${open ? `<rect x="${x + 8}" y="60" width="66" height="252" fill="rgba(255,255,255,.35)" transform="skewY(4)"/>`
           : frostStars}
    <circle cx="${x + 138}" cy="196" r="9" fill="#d9a441" stroke="#5b4632" stroke-width="3"/>
    <text x="${x + 79}" y="346" text-anchor="middle" font-size="15" font-weight="bold" fill="#43300f">${open ? 'OPEN −10 WARMTH' : 'SHUT · CLICK +LIGHT'}</text>`;
}

function door(x, lockLabel, unlocked, keyLabel) {
  return `
    <rect x="${x}" y="48" width="152" height="452" rx="12" fill="${unlocked ? '#7fb069' : '#6d4c2f'}" stroke="#43300f" stroke-width="8"/>
    <rect x="${x + 18}" y="76" width="116" height="150" rx="8" fill="none" stroke="#43300f" stroke-width="5"/>
    <rect x="${x + 18}" y="300" width="116" height="150" rx="8" fill="none" stroke="#43300f" stroke-width="5"/>
    <circle cx="${x + 124}" cy="272" r="13" fill="#d9a441" stroke="#43300f" stroke-width="4"/>
    ${unlocked
      ? `<text x="${x + 76}" y="262" text-anchor="middle" font-size="30" font-weight="bold" fill="#fff7e6">OPEN →</text>`
      : `<rect x="${x + 44}" y="238" width="64" height="56" rx="10" fill="#d9a441" stroke="#43300f" stroke-width="5"/>
         <path d="M${x + 56} 238 v-22 a20 20 0 0 1 40 0 v22" fill="none" stroke="#8a6a35" stroke-width="10"/>
         <circle cx="${x + 76}" cy="262" r="9" fill="#43300f"/><rect x="${x + 72}" y="262" width="8" height="18" fill="#43300f"/>`}
    <text x="${x + 76}" y="532" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">${lockLabel}</text>
    <text x="${x + 76}" y="558" text-anchor="middle" font-size="17" fill="#6d4c2f">${keyLabel}</text>`;
}

function plant(x, y, s, bloom) {
  const leaves = [0, 1, 2, 3, 4].map(i => {
    const a = -70 + i * 35, rad = a * Math.PI / 180;
    const lx = x + Math.sin(rad) * 62 * s, ly = y - Math.cos(rad) * 78 * s;
    return `<ellipse cx="${lx}" cy="${ly}" rx="${17 * s}" ry="${42 * s}" fill="${i % 2 ? '#4e9a51' : '#67b96b'}"
             transform="rotate(${a} ${lx} ${ly})"/>`;
  }).join('');
  return `${leaves}
    <path d="M${x - 34 * s} ${y} h${68 * s} l${-10 * s} ${52 * s} h${-48 * s} z" fill="#b96a25" stroke="#7a4515" stroke-width="4"/>
    ${bloom ? `<circle cx="${x}" cy="${y - 96 * s}" r="${30 * s}" fill="#e86a92" stroke="#b23a5e" stroke-width="4"/>
               <circle cx="${x}" cy="${y - 96 * s}" r="${13 * s}" fill="#ffd166"/>` : ''}`;
}

function mina(x, y) {
  // Mina, the child gardener: small figure, big watering can, dawn deadline.
  return `
    <circle cx="${x + 44}" cy="${y + 34}" r="27" fill="#f2c094" stroke="#8a5a35" stroke-width="4"/>
    <path d="M${x + 17} ${y + 36} a27 27 0 0 1 54 0 z" fill="#3a2a18"/>
    <circle cx="${x + 34}" cy="${y + 40}" r="3.5" fill="#33240c"/><circle cx="${x + 54}" cy="${y + 40}" r="3.5" fill="#33240c"/>
    <path d="M${x + 36} ${y + 52} q8 6 16 0" stroke="#8a5a35" stroke-width="3" fill="none"/>
    <path d="M${x + 18} ${y + 62} h52 l10 96 h-72 z" fill="#3a7ca5" stroke="#26506b" stroke-width="4"/>
    <rect x="${x + 26}" y="${y + 158}" width="16" height="44" fill="#43300f"/>
    <rect x="${x + 48}" y="${y + 158}" width="16" height="44" fill="#43300f"/>
    <path d="M${x + 70} ${y + 84} l38 26" stroke="#f2c094" stroke-width="13" stroke-linecap="round"/>
    <rect x="${x + 100}" y="${y + 104}" width="42" height="34" rx="6" fill="#7fb069" stroke="#3f6b35" stroke-width="4"/>
    <path d="M${x + 142} ${y + 112} l26 -14 l6 12 l-24 16 z" fill="#7fb069" stroke="#3f6b35" stroke-width="3"/>
    <text x="${x + 58}" y="${y + 228}" text-anchor="middle" font-size="18" font-weight="bold" fill="#43300f">MINA · keep them alive</text>`;
}

function chalkboard(x, y, lines) {
  return `<rect x="${x}" y="${y}" width="242" height="162" rx="10" fill="#274b3a" stroke="#8a6a35" stroke-width="8"/>
    ${lines.map((t, i) => `<text x="${x + 121}" y="${y + 42 + i * 36}" text-anchor="middle"
      font-size="${i === 0 ? 23 : 21}" font-weight="bold" fill="${i === 0 ? '#ffd166' : '#e9f5db'}">${t}</text>`).join('')}`;
}

function roomShell(title, wall, floor) {
  return `<rect width="${W}" height="${H}" fill="${wall}"/>
    <polygon points="0,${H} 0,500 1280,500 1280,${H}" fill="${floor}"/>
    <line x1="0" y1="500" x2="1280" y2="500" stroke="#8a6a35" stroke-width="5"/>
    <rect x="430" y="6" width="420" height="44" rx="22" fill="#274b3a"/>
    <text x="640" y="37" text-anchor="middle" font-size="25" font-weight="bold" letter-spacing="2" fill="#ffe9b0">${title}</text>
    <line x1="615" y1="50" x2="615" y2="86" stroke="#43300f" stroke-width="4"/>
    <path d="M578 118 a37 32 0 0 1 74 0 z" fill="#d9a441" stroke="#8a6a35" stroke-width="4"/>
    <circle cx="615" cy="122" r="13" fill="#ffe9a8"/>`;
}

function seedlingsRow(x, y, alive) {
  return [0, 1, 2, 3, 4, 5].map(i => {
    const sx = x + i * 52, ok = i * 2 < alive;
    return `<path d="M${sx} ${y + 44} h44 l-6 34 h-32 z" fill="#b96a25" stroke="#7a4515" stroke-width="3"/>
      <path d="M${sx + 22} ${y + 44} v-26" stroke="${ok ? '#4e9a51' : '#9aa5a0'}" stroke-width="6"/>
      <ellipse cx="${sx + 10}" cy="${y + 14}" rx="13" ry="7" fill="${ok ? '#67b96b' : '#b9c4be'}" transform="rotate(-30 ${sx + 10} ${y + 14})"/>
      <ellipse cx="${sx + 34}" cy="${y + 14}" rx="13" ry="7" fill="${ok ? '#4e9a51' : '#a7b3ab'}" transform="rotate(30 ${sx + 34} ${y + 14})"/>`;
  }).join('') +
  `<text x="${x + 150}" y="${y + 108}" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">${alive} / 12 SEEDLINGS ALIVE</text>`;
}

function pottingRoom(s) {
  const [a, b] = s.panesOpen.potting;
  return `${roomShell(ROOMS[0].title, '#f7e3b8', '#c99a5b')}
    ${paneWall(50, a, !a)}${paneWall(214, b, !b)}
    ${chalkboard(400, 62, ['CLUE · CHALKBOARD', '“The vault wakes', 'when the clock does.”'])}
    <rect x="400" y="238" width="242" height="62" rx="8" fill="#fdf3d8" stroke="#8a6a35" stroke-width="4"/>
    <text x="521" y="264" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">NOTE: copper sleeps</text>
    <text x="521" y="288" text-anchor="middle" font-size="19" fill="#43300f">in dark soil — dig lit.</text>
    <circle cx="736" cy="118" r="58" fill="#fdf3d8" stroke="#43300f" stroke-width="8"/>
    <line x1="736" y1="118" x2="736" y2="76" stroke="#43300f" stroke-width="7" stroke-linecap="round"/>
    <line x1="736" y1="118" x2="706" y2="140" stroke="#c0392b" stroke-width="7" stroke-linecap="round"/>
    <text x="736" y="196" text-anchor="middle" font-size="21" font-weight="bold" fill="#43300f">CLOCK 5:14</text>
    ${s.flags.shedKeyTaken ? '' : `<circle cx="862" cy="118" r="14" fill="none" stroke="#b96a25" stroke-width="7"/>
      <rect x="856" y="128" width="12" height="52" fill="#b96a25"/><rect x="856" y="158" width="24" height="10" fill="#b96a25"/>
      <rect x="856" y="172" width="20" height="10" fill="#b96a25"/>`}
    <text x="871" y="222" text-anchor="middle" font-size="18" font-weight="bold" fill="#43300f">KEY HOOK</text>
    <rect x="930" y="62" width="162" height="252" rx="10" fill="#8a6a35" stroke="#5b4632" stroke-width="7"/>
    <line x1="1011" y1="62" x2="1011" y2="314" stroke="#5b4632" stroke-width="6"/>
    <circle cx="994" cy="196" r="10" fill="#d9a441"/><circle cx="1028" cy="196" r="10" fill="#d9a441"/>
    <text x="1011" y="342" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">CUPBOARD</text>
    <rect x="930" y="356" width="162" height="140" rx="12" fill="#37505c" stroke="#1d2f38" stroke-width="8"/>
    <rect x="952" y="376" width="118" height="40" rx="6" fill="#17301f"/>
    <text x="1011" y="405" text-anchor="middle" font-size="26" font-weight="bold" fill="#9bf0b4" font-family="monospace">${s.flags.vaultOpen ? 'OPEN' : '• • • •'}</text>
    ${[0, 1, 2].map(r => [0, 1, 2].map(c =>
      `<rect x="${956 + c * 38}" y="${428 + r * 22}" width="30" height="16" rx="4" fill="#d9a441"/>`).join('')).join('')}
    <text x="1011" y="524" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">SEED VAULT · KEYPAD</text>
    <rect x="392" y="392" width="316" height="26" fill="#8a6a35"/>
    <rect x="412" y="418" width="22" height="82" fill="#6d4c2f"/><rect x="666" y="418" width="22" height="82" fill="#6d4c2f"/>
    ${s.inventory.includes('trowel') ? '' :
      `<path d="M470 392 l44 -34 l14 16 l-40 30 z" fill="#9aa5a0" stroke="#5b6a62" stroke-width="4"/>
       <rect x="512" y="344" width="52" height="15" rx="7" fill="#b96a25" transform="rotate(-38 512 344)"/>`}
    ${plant(620, 330, 0.8, false)}
    <text x="550" y="532" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">POTTING TABLE</text>
    <path d="M716 430 h206 l-18 74 h-170 z" fill="#5b4632" stroke="#43300f" stroke-width="5"/>
    <ellipse cx="819" cy="430" rx="103" ry="20" fill="#3a2a18"/>
    ${s.flags.dugSoil ? `<circle cx="819" cy="424" r="16" fill="#2a1e10"/>` :
      `<text x="819" y="438" text-anchor="middle" font-size="20" fill="#c9b48a">dark soil</text>`}
    <text x="819" y="536" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">SOIL PLANTER</text>
    ${seedlingsRow(58, 368, s.seedlings)}
    ${mina(250, 292)}
    ${door(1104, 'LOCK 1 · PADLOCK', s.locksOpen[0], 'needs the copper key')}`;
}

function fernGallery(s) {
  const [a, b] = s.panesOpen.fern;
  return `${roomShell(ROOMS[1].title, '#dff0d8', '#a8c69a')}
    ${paneWall(50, a, !a)}${paneWall(214, b, !b)}
    ${chalkboard(400, 62, ['CLUE · PIPE CHART', '“Ferns drink at', 'pressure 60 exactly.”'])}
    <rect x="668" y="52" width="246" height="162" rx="10" fill="${lightInSafe(s, 'fern') > 0 ? '#fdf3d8' : '#b9cdd8'}" stroke="#8a6a35" stroke-width="7"/>
    <text x="791" y="94" text-anchor="middle" font-size="22" font-weight="bold" fill="#43300f">MURAL</text>
    ${lightInSafe(s, 'fern') > 0
      ? `<text x="791" y="134" text-anchor="middle" font-size="21" fill="#43300f">2 panes of light,</text>
         <text x="791" y="164" text-anchor="middle" font-size="21" fill="#43300f">warmth 35 or more,</text>
         <text x="791" y="194" text-anchor="middle" font-size="21" font-weight="bold" fill="#b96a25">or the seedling dies.</text>`
      : `<text x="791" y="150" text-anchor="middle" font-size="21" fill="#37505c">frost hides the paint —</text>
         <text x="791" y="182" text-anchor="middle" font-size="21" fill="#37505c">open a pane to read it</text>`}
    <rect x="400" y="240" width="514" height="34" rx="16" fill="#b96a25" stroke="#7a4515" stroke-width="5"/>
    <text x="657" y="264" text-anchor="middle" font-size="19" font-weight="bold" fill="#fff7e6">COPPER PIPES → VALVE</text>
    <circle cx="1011" cy="196" r="72" fill="#c0392b" stroke="#7a1f14" stroke-width="8"/>
    <circle cx="1011" cy="196" r="20" fill="#7a1f14"/>
    ${[0, 60, 120].map(deg => `<line x1="1011" y1="196" x2="${1011 + 66 * Math.cos(deg * Math.PI / 180)}"
      y2="${196 + 66 * Math.sin(deg * Math.PI / 180)}" stroke="#7a1f14" stroke-width="13"/>`).join('')}
    <rect x="946" y="282" width="130" height="44" rx="8" fill="#17301f"/>
    <text x="1011" y="313" text-anchor="middle" font-size="26" font-weight="bold" fill="#9bf0b4" font-family="monospace">${s.pressure}</text>
    <text x="1011" y="356" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">VALVE DIAL</text>
    ${plant(570, 420, 1.7, s.flags.fernBloomed)}
    ${s.flags.fernBloomed && !s.inventory.includes('ironKey') && !s.locksOpen[1]
      ? `<circle cx="570" cy="258" r="17" fill="none" stroke="#37505c" stroke-width="8"/>
         <rect x="564" y="272" width="12" height="46" fill="#37505c"/><rect x="564" y="300" width="24" height="10" fill="#37505c"/>` : ''}
    <rect x="716" y="282" width="150" height="66" rx="8" fill="#fdf3d8" stroke="#8a6a35" stroke-width="4"/>
    <text x="791" y="308" text-anchor="middle" font-size="18" font-weight="bold" fill="#43300f">FERN TAG:</text>
    <text x="791" y="334" text-anchor="middle" font-size="18" fill="#43300f">bloom hides iron</text>
    <rect x="732" y="420" width="316" height="26" fill="#8a6a35"/>
    <rect x="752" y="446" width="22" height="56" fill="#6d4c2f"/><rect x="1006" y="446" width="22" height="56" fill="#6d4c2f"/>
    ${s.flags.oilTaken ? '' : `<path d="M800 420 v-44 h26 v44 z" fill="#d9a441" stroke="#8a6a35" stroke-width="4"/>
      <path d="M826 382 l30 -22 l8 10 l-28 24 z" fill="#d9a441" stroke="#8a6a35" stroke-width="3"/>`}
    <text x="890" y="536" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">WORK BENCH · OIL CAN</text>
    <ellipse cx="240" cy="508" rx="180" ry="42" fill="#7fb8d8" stroke="#3a7ca5" stroke-width="5"/>
    <text x="240" y="516" text-anchor="middle" font-size="19" font-weight="bold" fill="#10344a">RAIN POOL</text>
    ${seedlingsRow(58, 368, s.seedlings)}
    ${mina(250, 292)}
    ${door(1104, 'LOCK 2 · IRON', s.locksOpen[1], 'oil first, then iron key')}`;
}

function dawnVault(s) {
  const [a, b] = s.panesOpen.dawn;
  const light = lightInSafe(s, 'dawn');
  return `${roomShell(ROOMS[2].title, '#fbe8c8', '#d8b078')}
    ${paneWall(50, a, !a)}${paneWall(214, b, !b)}
    ${chalkboard(400, 62, ['CLUE · DAWN STONE', '“No key was cut', 'for this door. Grow one.”'])}
    <rect x="716" y="62" width="64" height="180" rx="30" fill="#fdf3d8" stroke="#8a6a35" stroke-width="6"/>
    <rect x="738" y="${62 + 180 - Math.max(18, s.warmth * 1.5)}" width="20" height="${Math.max(18, s.warmth * 1.5)}" fill="#e2572b"/>
    <line x1="706" y1="${242 - 35 * 1.5}" x2="790" y2="${242 - 35 * 1.5}" stroke="#c0392b" stroke-width="5"/>
    <text x="748" y="272" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">35 LINE</text>
    <rect x="832" y="72" width="256" height="160" rx="10" fill="#8a6a35" stroke="#5b4632" stroke-width="7"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${852 + i * 58}" y="96" width="44" height="56" rx="6"
       fill="${['#e86a92', '#7fb069', '#d9a441', '#3a7ca5'][i]}" stroke="#43300f" stroke-width="3"/>`).join('')}
    <rect x="832" y="168" width="256" height="16" fill="#5b4632"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${852 + i * 58}" y="192" width="44" height="34" rx="6"
       fill="${['#3a7ca5', '#d9a441', '#e86a92', '#7fb069'][i]}" stroke="#43300f" stroke-width="3"/>`).join('')}
    <text x="960" y="262" text-anchor="middle" font-size="19" font-weight="bold" fill="#43300f">SEED SHELVES · 2,400 PANES ABOVE</text>
    <path d="M452 452 h336 l-30 64 h-276 z" fill="#37505c" stroke="#1d2f38" stroke-width="6"/>
    <ellipse cx="620" cy="452" rx="168" ry="28" fill="#3a2a18"/>
    ${s.flags.seedPlanted ? plant(620, 400, 1.15, s.flags.glassGrown) :
      `<text x="620" y="462" text-anchor="middle" font-size="21" fill="#c9b48a">empty moon soil</text>`}
    ${s.flags.glassGrown && !s.inventory.includes('glassKey')
      ? `<circle cx="620" cy="262" r="20" fill="none" stroke="#7fd4e8" stroke-width="9"/>
         <rect x="614" y="280" width="12" height="58" fill="#7fd4e8"/><rect x="614" y="316" width="26" height="11" fill="#7fd4e8"/>` : ''}
    <text x="620" y="548" text-anchor="middle" font-size="21" font-weight="bold" fill="#43300f">MOON PLANTER · LIGHT ${light}/2 · WARMTH ${s.warmth} (need 35+)</text>
    ${seedlingsRow(58, 368, s.seedlings)}
    ${mina(250, 292)}
    ${door(1104, 'LOCK 3 · DAWN DOOR', s.locksOpen[2], 'needs the grown glass key')}`;
}

const DRAW = [pottingRoom, fernGallery, dawnVault];

export function renderScene(state) {
  const room = ROOMS[state.room];
  const spots = HOTSPOTS[room.id].map(h => `
    <g class="hotspot" data-act="${h.act}" data-id="${h.id}" tabindex="0" role="button" aria-label="${h.label}">
      <rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="10"/>
      <text x="${h.x + h.w / 2}" y="${Math.max(24, h.y - 8)}" text-anchor="middle" font-size="19"
            font-weight="bold" fill="#274b3a" stroke="#fdf3d8" stroke-width="4" paint-order="stroke">${h.label}</text>
    </g>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${room.title}">${DRAW[state.room](state)}${spots}</svg>`;
}

// Inventory glyphs: small drawn shapes, one per item kind.
export function itemIcon(glyph) {
  const key = c => `<circle cx="20" cy="20" r="11" fill="none" stroke="${c}" stroke-width="6"/>
    <rect x="27" y="24" width="7" height="24" fill="${c}"/><rect x="27" y="38" width="14" height="6" fill="${c}"/>
    <rect x="27" y="46" width="11" height="6" fill="${c}"/>`;
  const icons = {
    key: key('#b96a25'),
    glasskey: key('#3a9ab5'),
    trowel: `<path d="M8 44 l22 -22 l10 10 l-20 20 z" fill="#9aa5a0" stroke="#5b6a62" stroke-width="3"/>
             <rect x="34" y="6" width="20" height="9" rx="4" fill="#b96a25" transform="rotate(45 34 6)"/>`,
    shears: `<circle cx="14" cy="42" r="7" fill="none" stroke="#c0392b" stroke-width="5"/>
             <circle cx="34" cy="44" r="7" fill="none" stroke="#c0392b" stroke-width="5"/>
             <path d="M18 36 L42 6 M32 38 L12 8" stroke="#9aa5a0" stroke-width="6" stroke-linecap="round"/>`,
    twine: `<circle cx="26" cy="28" r="19" fill="#d8b078" stroke="#8a6a35" stroke-width="4"/>
            <path d="M10 22 q16 10 32 0 M10 34 q16 10 32 0" stroke="#8a6a35" stroke-width="3" fill="none"/>`,
    seeds: `<rect x="10" y="6" width="34" height="44" rx="5" fill="#e86a92" stroke="#b23a5e" stroke-width="4"/>
            <circle cx="27" cy="24" r="9" fill="#ffd166"/><path d="M27 33 v10" stroke="#4e9a51" stroke-width="5"/>`,
    flask: `<path d="M20 6 h14 v12 l8 10 v20 a6 6 0 0 1 -6 6 h-18 a6 6 0 0 1 -6 -6 v-20 l8 -10 z"
             fill="#f2a541" stroke="#b96a25" stroke-width="4"/><rect x="18" y="2" width="18" height="8" fill="#8a6a35"/>`,
    oil: `<path d="M12 52 v-34 h22 v34 z" fill="#d9a441" stroke="#8a6a35" stroke-width="4"/>
          <path d="M34 22 l16 -14 l6 8 l-16 14 z" fill="#d9a441" stroke="#8a6a35" stroke-width="3"/>`,
    thermo: `<rect x="20" y="4" width="13" height="38" rx="6" fill="#fdf3d8" stroke="#8a6a35" stroke-width="4"/>
             <rect x="24" y="18" width="5" height="24" fill="#e2572b"/><circle cx="26" cy="46" r="9" fill="#e2572b"/>`,
    pot: `<path d="M8 18 h38 l-6 34 h-26 z" fill="#b96a25" stroke="#7a4515" stroke-width="4"/>
          <rect x="5" y="10" width="44" height="10" fill="#c97a35"/>`,
    ribbon: `<path d="M27 26 L6 12 v26 z M27 26 L48 12 v26 z" fill="#c0392b"/>
             <circle cx="27" cy="26" r="7" fill="#e2572b"/>`,
    can: `<rect x="10" y="20" width="30" height="28" rx="5" fill="#7fb069" stroke="#3f6b35" stroke-width="4"/>
          <path d="M40 26 l14 -12 l5 8 l-14 12 z" fill="#7fb069" stroke="#3f6b35" stroke-width="3"/>`,
  };
  return `<svg viewBox="0 0 56 56" aria-hidden="true">${icons[glyph] || icons.key}</svg>`;
}
