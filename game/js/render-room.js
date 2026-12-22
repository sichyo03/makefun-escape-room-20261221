/* LOWWATER room renderer: one illustrated room in a single frame,
   drawn entirely with inline SVG shapes — arched window, painting
   with its clue in plain sight, stopped clock, bookshelf, desk,
   stove, safe, and a steel door carrying three large locks:
   a keypad, a brass padlock on a chain, and a brass dial.
   The floodwater surface rises with every clue the player reads. */
"use strict";

function waterSurfaceY() {
  return 602 - game.waterInches * 5.2;
}

function roomDefs() {
  return `<defs>
    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d4c5a"/><stop offset="1" stop-color="#12333f"/>
    </linearGradient>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a4028"/><stop offset="1" stop-color="#33220f"/>
    </linearGradient>
    <linearGradient id="doorGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3c5a66"/><stop offset=".5" stop-color="#577b88"/>
      <stop offset="1" stop-color="#2e4852"/>
    </linearGradient>
    <linearGradient id="brassGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e9c46a"/><stop offset="1" stop-color="#9a742f"/>
    </linearGradient>
    <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e8aa8" stop-opacity=".62"/>
      <stop offset="1" stop-color="#0b3d55" stop-opacity=".88"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ffd98a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nightGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a2438"/><stop offset=".65" stop-color="#14506b"/>
      <stop offset="1" stop-color="#1d7d96"/>
    </linearGradient>
  </defs>`;
}

function roomShell() {
  let stripes = "";
  for (let x = 214; x < 1090; x += 46)
    stripes += `<line x1="${x}" y1="62" x2="${x}" y2="470" stroke="#ffffff" stroke-opacity=".045" stroke-width="12"/>`;
  let planks = "";
  for (let i = 0; i <= 10; i++) {
    const bx = 190 + i * 90, fx = i * 128;
    planks += `<line x1="${bx}" y1="470" x2="${fx}" y2="620" stroke="#241708" stroke-width="3" stroke-opacity=".65"/>`;
  }
  for (let i = 1; i < 4; i++) {
    const y = 470 + i * 38, inset = 190 - i * 47;
    planks += `<line x1="${inset}" y1="${y}" x2="${1280 - inset}" y2="${y}" stroke="#241708" stroke-width="2" stroke-opacity=".45"/>`;
  }
  return `
  <polygon points="0,0 1280,0 1090,62 190,62" fill="#0a242e"/>
  <polygon points="0,0 190,62 190,470 0,620" fill="#0e2f3a"/>
  <polygon points="1280,0 1090,62 1090,470 1280,620" fill="#113843"/>
  <rect x="190" y="62" width="900" height="408" fill="url(#wallGrad)"/>
  ${stripes}
  <rect x="190" y="404" width="900" height="66" fill="#0d2a34"/>
  <rect x="190" y="400" width="900" height="7" fill="#b08a3e" opacity=".55"/>
  <polygon points="0,620 190,470 1090,470 1280,620" fill="url(#floorGrad)"/>
  ${planks}
  <polygon points="430,522 852,522 940,604 348,604" fill="#5d2430"/>
  <polygon points="452,532 832,532 902,594 386,594" fill="none" stroke="#c9a24d" stroke-width="4"/>
  <polygon points="500,544 786,544 830,584 460,584" fill="none" stroke="#8a4a56" stroke-width="3"/>
  <rect x="292" y="24" width="580" height="20" rx="9" fill="#33555f"/>
  <rect x="292" y="24" width="580" height="7" rx="3" fill="#4d7482"/>
  <circle cx="330" cy="34" r="15" fill="#274b56"/><circle cx="834" cy="34" r="15" fill="#274b56"/>
  <rect x="644" y="80" width="76" height="32" fill="#0a242e" stroke="#38606c" stroke-width="3"/>
  <path d="M650 88h64M650 96h64M650 104h64" stroke="#38606c" stroke-width="3"/>
  <path d="M742 296 l14 34 l-10 30 l16 40 l-8 44" fill="none" stroke="#081c24" stroke-width="3.5"/>
  <rect x="196" y="440" width="218" height="28" fill="#0a242e"/>`;
}

function windowScene() {
  let scratches = "";
  for (let i = 0; i < 6; i++)
    scratches += `<line x1="${338 + i * 3}" y1="${238 + i * 13}" x2="${354}" y2="${232 + i * 13}" stroke="#cfeef5" stroke-width="2.4" opacity=".85"/>`;
  return `<g>
    <path d="M240 336 V176 a60 66 0 0 1 120 0 V336 Z" fill="url(#nightGrad)" stroke="#5d4020" stroke-width="11"/>
    <circle cx="326" cy="152" r="21" fill="#f4ead0"/>
    <circle cx="318" cy="146" r="18" fill="#0d2c42" opacity=".35"/>
    <path d="M240 252 Q286 222 322 246 T360 240 V336 H240 Z" fill="#0d4258"/>
    <path d="M244 286 q18-12 36 0 t36 0 t36 0" fill="none" stroke="#7fd4e8" stroke-width="4"/>
    <path d="M244 312 q18-12 36 0 t36 0 t36 0" fill="none" stroke="#a8e2ef" stroke-width="4" opacity=".8"/>
    <line x1="300" y1="112" x2="300" y2="336" stroke="#3a2a16" stroke-width="7"/>
    <line x1="240" y1="224" x2="360" y2="224" stroke="#3a2a16" stroke-width="7"/>
    ${scratches}
    <rect x="226" y="334" width="148" height="15" fill="#6d4c26"/>
    <rect x="252" y="318" width="34" height="17" fill="#7a3b2e"/>
    <circle cx="269" cy="308" r="13" fill="#2e6b4f"/><circle cx="256" cy="316" r="9" fill="#357a5a"/>
  </g>`;
}

function boatShape(cx, cy, number, lit) {
  const lamp = lit
    ? `<circle cx="${cx + 26}" cy="${cy - 34}" r="17" fill="url(#lampGlow)"/><circle cx="${cx + 26}" cy="${cy - 34}" r="5" fill="#ffd98a"/>`
    : "";
  return `<g>
    <path d="M${cx} ${cy - 62} L${cx} ${cy - 6} L${cx + 34} ${cy - 6} Z" fill="#e8ddc0"/>
    <path d="M${cx - 4} ${cy - 50} L${cx - 4} ${cy - 6} L${cx - 30} ${cy - 6} Z" fill="#c9b489"/>
    <text x="${cx + 9}" y="${cy - 18}" font-family="Georgia,serif" font-size="27" font-weight="bold" fill="#7a1e05" text-anchor="middle">${number}</text>
    <path d="M${cx - 40} ${cy} h86 l-13 17 h-60 Z" fill="#5d3418"/>
    ${lamp}
  </g>`;
}

function paintingScene() {
  return `<g>
    <rect x="402" y="108" width="202" height="184" fill="#6d4c1d" stroke="#b08a3e" stroke-width="5"/>
    <rect x="416" y="122" width="174" height="156" fill="#0e3a52"/>
    <circle cx="556" cy="148" r="15" fill="#f4ead0"/>
    <path d="M416 206 Q470 184 522 202 T590 198 V278 H416 Z" fill="#14607e"/>
    <path d="M420 240 q16-10 32 0 t32 0 t32 0 t32 0 t32 0" fill="none" stroke="#7fd4e8" stroke-width="3.5"/>
    <path d="M420 262 q16-10 32 0 t32 0 t32 0 t32 0 t32 0" fill="none" stroke="#a8e2ef" stroke-width="3.5" opacity=".75"/>
    ${boatShape(452, 216, "4", true)}
    ${boatShape(512, 232, "7", false)}
    ${boatShape(562, 210, "2", true)}
  </g>`;
}

function clockScene() {
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    ticks += `<line x1="${666 + Math.sin(a) * 40}" y1="${176 - Math.cos(a) * 40}" x2="${666 + Math.sin(a) * 47}" y2="${176 - Math.cos(a) * 47}" stroke="#3a2a16" stroke-width="3"/>`;
  }
  return `<g>
    <rect x="642" y="226" width="48" height="58" fill="#4a2f16"/>
    <line x1="666" y1="228" x2="652" y2="268" stroke="#b08a3e" stroke-width="3"/>
    <circle cx="650" cy="274" r="9" fill="url(#brassGrad)"/>
    <circle cx="666" cy="176" r="56" fill="#4a2f16"/>
    <circle cx="666" cy="176" r="48" fill="#efe3c2"/>
    ${ticks}
    <line x1="666" y1="176" x2="638" y2="188" stroke="#221608" stroke-width="7" stroke-linecap="round"/>
    <line x1="666" y1="176" x2="640" y2="206" stroke="#221608" stroke-width="5" stroke-linecap="round"/>
    <circle cx="666" cy="176" r="6" fill="#7a1e05"/>
    <text x="666" y="152" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="#3a2a16" text-anchor="middle">9</text>
  </g>`;
}

function tideChartScene() {
  let lines = "";
  for (let i = 0; i < 7; i++) {
    const y = 176 + i * 12;
    lines += `<line x1="748" y1="${y}" x2="798" y2="${y}" stroke="${i === 5 ? "#c0392b" : "#5d7d88"}" stroke-width="${i === 5 ? 3.4 : 2}"/>`;
    lines += `<text x="744" y="${y + 4}" font-size="10" font-family="Courier New,monospace" fill="#3a2a16" text-anchor="end">${i + 1}</text>`;
  }
  if (hasItem("tidechart"))
    return `<circle cx="773" cy="150" r="5" fill="#8a8f94"/>`;
  return `<g transform="rotate(-2 773 204)">
    <rect x="736" y="146" width="76" height="118" fill="#e9dcba" stroke="#a68d55" stroke-width="2"/>
    <text x="774" y="164" font-size="12.5" font-weight="bold" font-family="Georgia,serif" fill="#3a2a16" text-anchor="middle">TIDE</text>
    ${lines}
    <circle cx="774" cy="149" r="5" fill="#7a1e05"/>
  </g>`;
}

function keypadLockScene() {
  const open = game.locksOpen.keypad;
  let buttons = "";
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      buttons += `<rect x="${890 + c * 21}" y="${196 + r * 19}" width="16" height="14" rx="3" fill="#33555f"/>`;
  return `<g>
    <rect x="880" y="146" width="80" height="108" rx="8" fill="#16262e" stroke="#b08a3e" stroke-width="3"/>
    <text x="920" y="164" font-size="13" font-weight="bold" letter-spacing="2" fill="#e9c46a" text-anchor="middle" font-family="Courier New,monospace">KEYPAD</text>
    <rect x="890" y="170" width="60" height="19" fill="${open ? "#0d3a24" : "#04100e"}"/>
    <text x="920" y="185" font-size="15" font-family="Courier New,monospace" fill="${open ? "#8ef0b3" : "#5d8a96"}" text-anchor="middle">${open ? "OPEN" : "· · ·"}</text>
    ${buttons}
    ${open ? `<circle cx="920" cy="140" r="8" fill="#37c978"/>` : `<circle cx="920" cy="140" r="8" fill="#c0532f"/>`}
  </g>`;
}

function padlockScene() {
  const open = game.locksOpen.padlock;
  const chain = open
    ? `<path d="M862 356 Q956 410 1050 362" fill="none" stroke="#6b7a80" stroke-width="9" stroke-dasharray="13 7"/>`
    : `<path d="M862 272 L1050 344 M862 344 L1050 272" fill="none" stroke="#6b7a80" stroke-width="10" stroke-dasharray="14 7"/>`;
  return `<g>
    ${chain}
    <path d="M956 300 v-24 a26 26 0 0 1 52 0 ${open ? "" : "v24"}" fill="none" stroke="#c8d2d6" stroke-width="11"/>
    <rect x="940" y="298" width="84" height="72" rx="11" fill="url(#brassGrad)" stroke="#6d4c1d" stroke-width="4"/>
    <text x="982" y="322" font-size="12.5" font-weight="bold" letter-spacing="1" fill="#3a2705" text-anchor="middle" font-family="Courier New,monospace">PADLOCK</text>
    <circle cx="982" cy="340" r="9" fill="#2a1d05"/>
    <rect x="978" y="340" width="8" height="17" fill="#2a1d05"/>
    ${open ? `<text x="982" y="392" font-size="16" font-weight="bold" fill="#8ef0b3" text-anchor="middle" font-family="Courier New,monospace">OPEN</text>` : ""}
  </g>`;
}

function dialLockScene() {
  const open = game.locksOpen.dial;
  let nums = "";
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2;
    nums += `<text x="${956 + Math.cos(a) * 33}" y="${416 + Math.sin(a) * 33 + 5}" font-size="14" font-weight="bold" font-family="Courier New,monospace" fill="#2a1d05" text-anchor="middle">${i}</text>`;
  }
  const pointerAngle = open ? 40 : -90;
  return `<g>
    <circle cx="956" cy="412" r="50" fill="#16262e" stroke="#b08a3e" stroke-width="3"/>
    <circle cx="956" cy="412" r="43" fill="url(#brassGrad)"/>
    ${nums}
    <g transform="rotate(${pointerAngle} 956 412)">
      <polygon points="956,372 949,412 963,412" fill="#7a1e05"/>
    </g>
    <circle cx="956" cy="412" r="11" fill="#54400f"/>
    <text x="956" y="476" font-size="13" font-weight="bold" letter-spacing="2" fill="#e9c46a" text-anchor="middle" font-family="Courier New,monospace">DIAL ${open ? "· OPEN" : ""}</text>
  </g>`;
}

function doorScene() {
  let rivets = "";
  for (let y = 122; y <= 452; y += 42) {
    rivets += `<circle cx="874" cy="${y}" r="4.5" fill="#223c44"/><circle cx="1038" cy="${y}" r="4.5" fill="#223c44"/>`;
  }
  if (game.escaped) {
    return `<g>
      <rect x="850" y="90" width="212" height="382" fill="#3a2a16"/>
      <rect x="862" y="102" width="188" height="368" fill="#ffe9b0"/>
      <path d="M862 470 L1050 470 L1180 620 L760 620 Z" fill="#ffd98a" opacity=".4"/>
      <circle cx="956" cy="240" r="58" fill="#fff6d8"/>
      <polygon points="1050,102 1146,140 1146,500 1050,470" fill="url(#doorGrad)" stroke="#223c44" stroke-width="4"/>
      <circle cx="1096" cy="312" r="30" fill="url(#brassGrad)"/>
    </g>`;
  }
  return `<g>
    <rect x="848" y="88" width="216" height="384" fill="#3a2a16"/>
    <rect x="860" y="100" width="192" height="370" fill="url(#doorGrad)"/>
    <rect x="872" y="112" width="168" height="346" fill="none" stroke="#223c44" stroke-width="4"/>
    ${rivets}
    <circle cx="1006" cy="160" r="27" fill="#0d2c42" stroke="#b08a3e" stroke-width="6"/>
    <path d="M986 172 q10-9 20 0 t20 0" fill="none" stroke="#7fd4e8" stroke-width="3.5"/>
    <rect x="1022" y="292" width="13" height="52" rx="6" fill="#223c44"/>
    <circle cx="1028" cy="318" r="11" fill="url(#brassGrad)"/>
    ${keypadLockScene()}
    ${padlockScene()}
    ${dialLockScene()}
  </g>`;
}

function gaugeScene() {
  const fillH = Math.min(288, game.waterInches * 7.2);
  let ticks = "";
  for (let i = 0; i <= 8; i++)
    ticks += `<line x1="1064" y1="${442 - i * 36}" x2="1074" y2="${442 - i * 36}" stroke="#e9c46a" stroke-width="2.4"/>`;
  return `<g>
    <rect x="1066" y="150" width="24" height="300" rx="10" fill="#0a242e" stroke="#b08a3e" stroke-width="3"/>
    <rect x="1070" y="${446 - fillH}" width="16" height="${fillH}" rx="7" fill="#2e8aa8"/>
    ${ticks}
    <text x="1078" y="142" font-size="12" font-weight="bold" fill="#e9c46a" text-anchor="middle" font-family="Courier New,monospace">in</text>
    <text x="1078" y="470" font-size="15" font-weight="bold" fill="#7fd4e8" text-anchor="middle" font-family="Courier New,monospace">${game.waterInches}</text>
  </g>`;
}

function bookshelfScene() {
  const spineColors = ["#7a3b2e", "#2e5d6b", "#6d5a1e", "#3d5a3a", "#5d2e4a", "#8a5a2e", "#274b6b"];
  let books = "";
  [132, 222, 312].forEach((topY, shelf) => {
    let x = 34;
    let i = 0;
    while (x < 146) {
      const w = 11 + ((shelf * 7 + i * 5) % 9);
      const h = 52 + ((shelf * 3 + i * 7) % 22);
      books += `<rect x="${x}" y="${topY + 74 - h}" width="${w}" height="${h}" fill="${spineColors[(shelf + i) % spineColors.length]}" stroke="#00000055"/>`;
      x += w + 3; i++;
    }
  });
  const driver = hasItem("screwdriver") ? "" :
    `<g transform="rotate(24 118 258)"><rect x="112" y="238" width="11" height="30" rx="4" fill="#c0392b"/><rect x="115.5" y="266" width="4" height="26" fill="#c8d2d6"/></g>`;
  return `<g>
    <rect x="22" y="112" width="150" height="362" fill="#3a2612"/>
    <rect x="30" y="120" width="134" height="346" fill="#241708"/>
    ${books}
    ${driver}
    <rect x="26" y="204" width="142" height="9" fill="#5d4020"/>
    <rect x="26" y="294" width="142" height="9" fill="#5d4020"/>
    <rect x="26" y="384" width="142" height="9" fill="#5d4020"/>
    <rect x="34" y="398" width="60" height="66" fill="#4a2f16" stroke="#241708" stroke-width="3"/>
    <rect x="100" y="398" width="60" height="66" fill="#4a2f16" stroke="#241708" stroke-width="3"/>
    <circle cx="88" cy="432" r="5" fill="url(#brassGrad)"/><circle cx="106" cy="432" r="5" fill="url(#brassGrad)"/>
  </g>`;
}

function deskScene() {
  const drawerOpen = game.flags.drawerOpen;
  const candle = hasItem("candle") ? "" :
    `<rect x="604" y="398" width="15" height="34" fill="#efe3c2"/><ellipse cx="611" cy="392" rx="5" ry="9" fill="#ffb84d"/>`;
  const keyGlint = drawerOpen && !hasItem("brasskey")
    ? `<circle cx="556" cy="500" r="16" fill="url(#lampGlow)"/><circle cx="548" cy="500" r="8" fill="none" stroke="#e9c46a" stroke-width="4"/><line x1="555" y1="500" x2="574" y2="500" stroke="#e9c46a" stroke-width="4"/>`
    : "";
  return `<g>
    <circle cx="392" cy="372" r="86" fill="url(#lampGlow)"/>
    <polygon points="318,436 656,436 676,462 302,462" fill="#5d4020"/>
    <rect x="330" y="462" width="20" height="104" fill="#3a2612"/>
    <rect x="622" y="462" width="20" height="104" fill="#3a2612"/>
    <rect x="350" y="462" width="118" height="66" fill="#4a2f16"/>
    <rect x="362" y="474" width="94" height="42" fill="none" stroke="#241708" stroke-width="3"/>
    <g transform="translate(0 ${drawerOpen ? 16 : 0})">
      <rect x="472" y="456" width="172" height="70" fill="${drawerOpen ? "#6d4c26" : "#4a2f16"}" stroke="#241708" stroke-width="3"/>
      <rect x="486" y="468" width="144" height="46" fill="none" stroke="#241708" stroke-width="3"/>
      <rect x="532" y="484" width="52" height="11" rx="5" fill="url(#brassGrad)"/>
      ${keyGlint}
    </g>
    <path d="M382 436 L396 376" stroke="#223c44" stroke-width="8"/>
    <polygon points="362,376 430,376 414,336 378,336" fill="#1d5c4a"/>
    <circle cx="396" cy="382" r="10" fill="#ffd98a"/>
    <ellipse cx="382" cy="440" rx="30" ry="8" fill="#223c44"/>
    <g transform="rotate(-4 500 424)"><rect x="452" y="410" width="96" height="28" fill="#e9dcba"/><path d="M462 420h76M462 429h58" stroke="#8a7a55" stroke-width="2.4"/></g>
    <rect x="556" y="408" width="52" height="15" fill="#7a3b2e"/>
    <rect x="562" y="394" width="44" height="15" fill="#2e5d6b"/>
    ${candle}
    <g transform="translate(72 6)">
      <rect x="566" y="452" width="14" height="96" fill="#3a2612"/>
      <rect x="624" y="452" width="14" height="96" fill="#3a2612"/>
      <rect x="556" y="500" width="92" height="15" fill="#5d4020"/>
      <rect x="566" y="452" width="72" height="13" fill="#5d4020"/>
      <rect x="580" y="465" width="10" height="36" fill="#4a2f16"/>
      <rect x="612" y="465" width="10" height="36" fill="#4a2f16"/>
    </g>
  </g>`;
}

function stoveSafeScene() {
  const oil = hasItem("oilcan") ? "" :
    `<g><path d="M1104 344 v-16 h12 l10-14" fill="none" stroke="#b08a3e" stroke-width="5"/><rect x="1098" y="342" width="26" height="24" rx="4" fill="#7a5a1e"/></g>`;
  return `<g>
    <rect x="1172" y="38" width="34" height="168" fill="#223c44"/>
    <rect x="1164" y="120" width="50" height="14" fill="#16262e"/>
    <rect x="1122" y="202" width="122" height="142" rx="14" fill="#1a1d20"/>
    <rect x="1134" y="214" width="98" height="96" rx="10" fill="#24282c" stroke="#3d454c" stroke-width="3"/>
    <circle cx="1183" cy="262" r="30" fill="#3a1608"/>
    <path d="M1164 278 q8-26 18-8 q6-20 16-4 q10-14 12 12 q-22 12-46 0Z" fill="#e07b2e"/>
    <path d="M1174 280 q6-16 12-4 q6-12 10 4 q-11 7-22 0Z" fill="#ffd98a"/>
    <rect x="1136" y="318" width="16" height="28" fill="#1a1d20"/>
    <rect x="1214" y="318" width="16" height="28" fill="#1a1d20"/>
    ${oil}
    <rect x="1110" y="360" width="140" height="164" rx="10" fill="#20262b" stroke="#3d454c" stroke-width="4"/>
    <rect x="1124" y="374" width="112" height="136" rx="8" fill="none" stroke="#3d454c" stroke-width="3"/>
    <circle cx="1180" cy="436" r="27" fill="none" stroke="#8a949c" stroke-width="7"/>
    <path d="M1180 409v54M1153 436h54" stroke="#8a949c" stroke-width="6"/>
    <circle cx="1180" cy="436" r="8" fill="#c8d2d6"/>
    <path d="M1136 392h62M1136 402h44" stroke="#5d6a72" stroke-width="3"/>
    <text x="1180" y="500" font-size="13" letter-spacing="3" fill="#8a949c" text-anchor="middle" font-family="Courier New,monospace">SAFE</text>
  </g>`;
}

function propsScene() {
  return `<g>
    <line x1="606" y1="0" x2="606" y2="58" stroke="#16262e" stroke-width="5"/>
    <circle cx="606" cy="96" r="66" fill="url(#lampGlow)"/>
    <polygon points="562,96 650,96 626,58 586,58" fill="#1d5c4a"/>
    <circle cx="606" cy="102" r="12" fill="#ffd98a"/>
    <g>
      <path d="M238 470 q-34-52-8-96 M238 470 q6-64 34-92 M238 470 q-48-30-58-70 M238 470 q44-24 58-58" fill="none" stroke="#2e6b4f" stroke-width="9" stroke-linecap="round"/>
      <polygon points="206,470 272,470 260,532 218,532" fill="#7a3b2e"/>
      <rect x="202" y="458" width="74" height="16" fill="#8a4a3a"/>
    </g>
    <g>
      <line x1="802" y1="300" x2="802" y2="508" stroke="#3a2612" stroke-width="10"/>
      <path d="M802 316 q-30-16-40 4 M802 306 q30-20 42-2 M802 330 q-26-6-34 12" fill="none" stroke="#3a2612" stroke-width="7" stroke-linecap="round"/>
      <path d="M770 322 q32-18 58 2 l8 96 q-38 14-72 0 Z" fill="#33555f"/>
      <ellipse cx="842" cy="306" rx="30" ry="8" fill="#223c44"/>
      <path d="M824 306 a18 14 0 0 1 36 0 Z" fill="#223c44"/>
      <path d="M772 508 h60 M802 508 l-26 22 M802 508 l26 22" stroke="#3a2612" stroke-width="8" stroke-linecap="round"/>
    </g>
    <g>
      <rect x="56" y="488" width="118" height="98" fill="#6d4c26"/>
      <path d="M56 488 L174 586 M174 488 L56 586" stroke="#4a2f16" stroke-width="9"/>
      <rect x="56" y="488" width="118" height="98" fill="none" stroke="#3a2612" stroke-width="6"/>
    </g>
    <g>
      <ellipse cx="232" cy="486" rx="44" ry="13" fill="#7a5a34"/>
      <path d="M188 486 q-6 52 8 100 h72 q14-48 8-100 q-44 13-88 0Z" fill="#5d4020"/>
      <path d="M186 520 q46 13 92 0 M190 556 q42 12 84 0" fill="none" stroke="#223c44" stroke-width="6"/>
    </g>
    <g>
      <rect x="676" y="520" width="78" height="17" fill="#7a3b2e"/>
      <rect x="684" y="503" width="66" height="17" fill="#2e5d6b"/>
      <rect x="692" y="486" width="54" height="17" fill="#6d5a1e"/>
    </g>
    <ellipse cx="932" cy="560" rx="46" ry="15" fill="#16262e"/>
    <path d="M900 560h64M908 550v20M932 548v24M956 550v20" stroke="#38606c" stroke-width="4"/>
  </g>`;
}

function waterLayer() {
  const y = waterSurfaceY();
  let wave = `M0 ${y}`;
  for (let x = 0; x < 1280; x += 80)
    wave += ` q40 ${((x / 80) % 2 ? -7 : 7)} 80 0`;
  let ripples = "";
  for (let i = 0; i < 9; i++) {
    const rx = 90 + i * 140, ry = y + 22 + (i % 3) * 20;
    if (ry < 612) ripples += `<path d="M${rx} ${ry} q22-8 44 0" fill="none" stroke="#a8e2ef" stroke-width="3" opacity=".55"/>`;
  }
  return `<g>
    <path d="${wave} L1280 620 L0 620 Z" fill="url(#waterGrad)"/>
    <path d="${wave}" fill="none" stroke="#a8e2ef" stroke-width="4" opacity=".9"/>
    ${ripples}
  </g>`;
}

function hotspotLayer() {
  return HOTSPOTS.map(([id, label, x, y, w, h]) =>
    `<rect class="hotspot" data-hotspot="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" tabindex="0" role="button" aria-label="${label}"><title>${label}</title></rect>`
  ).join("");
}

function renderRoom() {
  document.getElementById("room").innerHTML =
    `<svg viewBox="0 0 1280 620" preserveAspectRatio="xMidYMid meet" aria-label="The LOWWATER room">
      ${roomDefs()}${roomShell()}${windowScene()}${paintingScene()}${clockScene()}
      ${tideChartScene()}${bookshelfScene()}${propsScene()}${deskScene()}
      ${stoveSafeScene()}${gaugeScene()}${doorScene()}${waterLayer()}${hotspotLayer()}
    </svg>`;
}

/* Small drawn shapes for the inventory bar — no emoji, ever. */
function itemIconSvg(icon) {
  const brass = "#e9c46a", steel = "#c8d2d6", red = "#c0532f";
  const shapes = {
    screwdriver: `<rect x="15" y="3" width="9" height="15" rx="3" fill="${red}"/><rect x="18" y="18" width="3.5" height="13" fill="${steel}"/>`,
    magnifier: `<circle cx="16" cy="14" r="10" fill="#bfe3ea" fill-opacity=".45" stroke="${brass}" stroke-width="3.5"/><line x1="23" y1="22" x2="34" y2="32" stroke="#6d4c26" stroke-width="5" stroke-linecap="round"/>`,
    key: `<circle cx="12" cy="17" r="8" fill="none" stroke="${brass}" stroke-width="4"/><line x1="19" y1="17" x2="36" y2="17" stroke="${brass}" stroke-width="4"/><line x1="30" y1="17" x2="30" y2="25" stroke="${brass}" stroke-width="4"/><line x1="36" y1="17" x2="36" y2="27" stroke="${brass}" stroke-width="4"/>`,
    note: `<path d="M9 3 h17 l7 8 v20 h-24 Z" fill="#e9dcba"/><path d="M13 14h15M13 20h15M13 26h9" stroke="#8a7a55" stroke-width="2.2"/>`,
    chart: `<rect x="6" y="4" width="28" height="27" fill="#e9dcba"/><path d="M10 11h20M10 17h20M10 23h20" stroke="#5d7d88" stroke-width="2.2"/><path d="M10 27h20" stroke="#c0392b" stroke-width="3"/>`,
    candle: `<rect x="14" y="13" width="12" height="19" fill="#efe3c2"/><ellipse cx="20" cy="8" rx="4" ry="7" fill="#ffb84d"/>`,
    matches: `<rect x="6" y="12" width="28" height="17" rx="2" fill="#7a3b2e"/><path d="M11 12 l4-8 M20 12 l4-8 M29 12 l4-8" stroke="#e9dcba" stroke-width="2.6"/><circle cx="15.5" cy="3.5" r="2.6" fill="${red}"/><circle cx="24.5" cy="3.5" r="2.6" fill="${red}"/><circle cx="33.5" cy="3.5" r="2.6" fill="${red}"/>`,
    oilcan: `<path d="M13 32 v-13 h11 l9-12" fill="none" stroke="${brass}" stroke-width="4"/><rect x="9" y="18" width="19" height="15" rx="3" fill="#7a5a1e"/>`,
    crank: `<path d="M8 8 h16 v12 h9" fill="none" stroke="${steel}" stroke-width="4.5"/><rect x="29" y="15" width="7" height="15" rx="3" fill="#6d4c26"/><circle cx="8" cy="8" r="4.5" fill="${brass}"/>`,
    gear: `<circle cx="20" cy="17" r="10" fill="none" stroke="${brass}" stroke-width="6" stroke-dasharray="5.5 4.2"/><circle cx="20" cy="17" r="4" fill="${brass}"/>`,
    rope: `<circle cx="20" cy="17" r="12" fill="none" stroke="#a68d55" stroke-width="4.5"/><circle cx="20" cy="17" r="6" fill="none" stroke="#8a7440" stroke-width="4"/>`,
    wheel: `<circle cx="20" cy="17" r="13" fill="none" stroke="${red}" stroke-width="4.5"/><path d="M20 4v26M7 17h26M11 8l18 18M29 8L11 26" stroke="${red}" stroke-width="3"/><circle cx="20" cy="17" r="4" fill="#7a2e18"/>`
  };
  return `<svg viewBox="0 0 40 34" aria-hidden="true">${shapes[icon] || shapes.note}</svg>`;
}
