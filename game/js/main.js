/* LOWWATER main: clicks answer at once — objects open, items are
   picked up, locks clunk, and every first clue reading raises the
   floodwater in the room. Keyboard: Tab + Enter on objects,
   digits on the keypad, Esc closes a close-up, H asks for a hint. */
"use strict";

const $ = (id) => document.getElementById(id);
let overlayKind = null;

function say(text) {
  game.message = text;
  $("message").textContent = text;
}
function renderHud() {
  $("hud-water").textContent = "WATER " + game.waterInches + " in";
  $("hud-water").classList.toggle("danger", game.waterInches >= 30);
  $("hud-locks").textContent = "LOCKS " + locksOpenCount() + "/3";
  $("hud-clues").textContent = "CLUES " + cluesReadCount() + "/8";
  $("hud-items").textContent = "ITEMS " + game.itemsHeld.length + "/12";
  $("hud-time").textContent = "TIME " + formatClock(game.elapsedSeconds);
  const hint = $("hint-btn");
  if (hintUnlocked() && !game.escaped && !game.drowned) {
    hint.disabled = false;
    hint.textContent = "HINT — costs 4 in of water";
  } else {
    hint.disabled = true;
    hint.textContent = "HINT — locked until you stall";
  }
}
function renderInventory() {
  const box = $("inv-items");
  box.innerHTML = game.itemsHeld.map((id) =>
    `<button type="button" class="inv-item${game.selectedItem === id ? " selected" : ""}" data-item="${id}" title="${ITEMS[id].use}">
       ${itemIconSvg(ITEMS[id].icon)}<span>${ITEMS[id].label}</span>
     </button>`).join("");
  $("inv-empty").style.display = game.itemsHeld.length ? "none" : "";
  box.querySelectorAll("[data-item]").forEach((el) =>
    el.addEventListener("click", () => clickInventoryItem(el.dataset.item)));
}
function renderAll() {
  renderRoom();
  bindHotspots();
  renderHud();
  renderInventory();
}
function bindHotspots() {
  document.querySelectorAll(".hotspot").forEach((el) => {
    const label = el.getAttribute("aria-label");
    el.addEventListener("click", () => clickHotspot(el.dataset.hotspot));
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); clickHotspot(el.dataset.hotspot); }
    });
    el.addEventListener("mousemove", (ev) => {
      const tip = $("tooltip");
      const wrap = $("room-wrap").getBoundingClientRect();
      tip.hidden = false;
      tip.textContent = label;
      tip.style.left = (ev.clientX - wrap.left + 14) + "px";
      tip.style.top = (ev.clientY - wrap.top + 12) + "px";
    });
    el.addEventListener("mouseleave", () => { $("tooltip").hidden = true; });
  });
}

function pickup(itemId, text) {
  if (hasItem(itemId)) { say(text || "Nothing more there."); return; }
  giveItem(itemId);
  markProgress();
  sfx.pickup();
  say(text || ("Picked up: " + ITEMS[itemId].label + "."));
}
function clue(clueId, extra) {
  const first = readClue(clueId);
  if (first) {
    sfx.clue();
    say(CLUES[clueId] + " The water rises 2 inches — reading lets the river in." + (extra || ""));
  } else {
    say(CLUES[clueId] + (extra || ""));
  }
  return first;
}
function checkDrowned() {
  if (game.drowned && !game.escaped) {
    sfx.drown();
    showEnding(false);
    return true;
  }
  return false;
}
function afterAction() {
  renderAll();
  checkDrowned();
}

/* ---------- inventory ---------- */
function clickInventoryItem(itemId) {
  ensureAudio();
  if (itemId === "tornnote") {
    game.selectedItem = itemId;
    clue("note");
    afterAction();
    return;
  }
  if (itemId === "tidechart") {
    game.selectedItem = itemId;
    clue("tidechart");
    afterAction();
    return;
  }
  if (itemId === "matches" && game.selectedItem === "candle") {
    game.flags.candleLit = true;
    markProgress();
    sfx.click();
    say("The candle catches. Its light makes the window scratches easier to count.");
    afterAction();
    return;
  }
  game.selectedItem = game.selectedItem === itemId ? null : itemId;
  sfx.click();
  say(ITEMS[itemId].label + " — " + ITEMS[itemId].use +
      (game.selectedItem ? " Now click where it belongs." : ""));
  renderAll();
}

/* ---------- the 36 hotspots ---------- */
function clickHotspot(id) {
  if (game.escaped || game.drowned) return;
  ensureAudio();
  $("tooltip").hidden = true;
  game.clicksSinceProgress++;
  const sel = game.selectedItem;

  switch (id) {
    case "painting":
      clue("painting", sel === "magnifier" ? " Through the magnifier the sail numbers are unmistakable." : "");
      showPaintingCloseup();
      break;
    case "clock":
      if (sel === "gear") { say("The gear is too large for the clock. It belongs to something heavier."); break; }
      clue("clock");
      break;
    case "tidechart":
      clue("tidechart");
      if (!hasItem("tidechart")) { giveItem("tidechart"); say(game.message + " You take the tide chart down."); }
      break;
    case "window":
      if (sel === "rope") { say("You could climb to the river, but the river is the problem. The door is the way out."); break; }
      clue("window", game.flags.candleLit ? " Candlelight picks out every scratch." : "");
      break;
    case "sill":
      say("A dead moth and a line of river silt on the sill. The water has been here before you.");
      break;
    case "keypad":
      sfx.click();
      showKeypadCloseup();
      break;
    case "padlock":
      if (game.locksOpen.padlock) { say("The padlock hangs open. The chain has fallen slack."); break; }
      if (sel === "brasskey") {
        game.locksOpen.padlock = true;
        game.selectedItem = null;
        markProgress();
        sfx.chain();
        say("The brass key turns with a deep clunk. LOCK 2 OF 3 OPEN — the chain slumps to the floor.");
      } else if (hasItem("brasskey")) {
        say("A heavy brass padlock. Select the brass key in your inventory, then click the padlock.");
      } else {
        say("A heavy brass padlock on a chain. Its key is somewhere in this room, kept dry on purpose.");
      }
      break;
    case "dial":
      if (sel === "oilcan" && !game.flags.dialOiled) {
        game.flags.dialOiled = true;
        game.selectedItem = null;
        markProgress();
        sfx.dialTurn();
        say("Oil runs into the dial's teeth. It turns now — three numbers, in the order the room taught you.");
        break;
      }
      sfx.click();
      showDialCloseup();
      break;
    case "handle":
      if (locksOpenCount() === 3) { escapeRoom(); }
      else {
        sfx.creak();
        say("The handle turns a finger's width and stops. " + locksOpenCount() +
            " of 3 locks are open; the door keeps the rest of its secret.");
      }
      break;
    case "gauge":
      say("The gauge by the door reads " + game.waterInches +
          " inches. At 40 the locks drown and so do you. Clues cost 2, hints cost 4, mistakes cost 3.");
      break;
    case "shelf-top":
      say("Swollen atlases of a coastline that no longer exists. Nothing dry enough to use.");
      break;
    case "shelf-mid":
      pickup("screwdriver", "Between two drowned novels: a flat-head screwdriver. Picked up: Screwdriver.");
      break;
    case "shelf-low":
      clue("spines");
      break;
    case "shelf-base":
      say("The cupboard doors have swollen shut. Whatever is inside, the river has already read it.");
      break;
    case "desk-top":
      pickup("candle", "A candle stub stands in a saucer of wax. Picked up: Candle.");
      break;
    case "lamp":
      if (!hasItem("matches")) pickup("matches", "Under the lamp's warm base, a damp matchbox. Picked up: Matches.");
      else say("The lamp hums and throws a brave little circle of light at the flood.");
      break;
    case "papers":
      say("Letters, all addressed to the river, all unsigned. The ink has run into blue tributaries.");
      break;
    case "drawer":
      if (!game.flags.drawerOpen) {
        if (sel === "screwdriver") {
          game.flags.drawerOpen = true;
          game.selectedItem = null;
          markProgress();
          sfx.creak();
          say("The screwdriver levers the swollen drawer open. Inside, kept dry: a brass key, a magnifier, a torn note.");
        } else {
          say("The desk drawer is swollen shut. Something flat and strong could lever it.");
        }
      } else if (!hasItem("brasskey")) {
        giveItem("brasskey"); giveItem("magnifier"); giveItem("tornnote");
        markProgress();
        sfx.pickup();
        say("From the drawer: Brass Key, Magnifier and a Torn Note. Read the note — carefully; reading raises the water.");
      } else {
        say("The drawer holds only a smell of cedar and river mud now.");
      }
      break;
    case "chair":
      say("You stand on the chair for a moment. The room looks smaller, and the water no less patient.");
      break;
    case "safe":
      clue("safe");
      if (!game.flags.safeOpen) {
        if (sel === "crank") {
          game.flags.safeOpen = true;
          game.selectedItem = null;
          markProgress();
          sfx.unlock();
          say(game.message + " The crank winds the safe open: a brass gear inside, still bright.");
        } else {
          say(game.message + " The safe's socket is square — it wants a winding crank.");
        }
      } else if (!hasItem("gear")) {
        pickup("gear", "From the safe: a brass gear, teeth like a small sun. Picked up: Brass Gear.");
      }
      break;
    case "stove":
      clue("ash");
      break;
    case "stove-pipe":
      say("The stove pipe ticks as it cools. Somewhere above, rain is deciding something.");
      break;
    case "oilspot":
      pickup("oilcan", "Beside the stove, an oil can for seized machinery. Picked up: Oil Can.");
      break;
    case "plant":
      say("The plant has given up on soil and drinks the flood directly. It looks almost content.");
      break;
    case "coatstand":
      if (!hasItem("valvewheel")) pickup("valvewheel", "In the coat pocket, absurdly: a red valve wheel. Picked up: Valve Wheel.");
      else say("A wet coat, a hat, and nobody coming back for either.");
      break;
    case "rug":
      say("The rug floats a finger's width above the floorboards, breathing with the current.");
      break;
    case "floorboard":
      if (!hasItem("rope")) pickup("rope", "Under the loose floorboard, tarred rope in a neat coil. Picked up: Rope.");
      else say("The floorboard rocks over dark water. Something below knocks back, once.");
      break;
    case "crate":
      if (!hasItem("crank")) pickup("crank", "In the crate, packed in straw: a winding crank with a square socket. Picked up: Crank.");
      else say("Straw, and the print of something square that used to rest here.");
      break;
    case "barrel":
      say("The rain barrel is full to the brim and still being rained into. The room's whole philosophy, in wood.");
      break;
    case "pipe":
      if (sel === "valvewheel") say("The valve wheel fits the pipe stem, but the pipe is dry. The flood comes through the floor, not the plumbing.");
      else say("A dry pipe with a bare valve stem. The water is not coming from the plumbing.");
      break;
    case "vent":
      say("Through the vent: gulls, far away, and a smell of open water. The vent is far too small, and knows it.");
      break;
    case "crack":
      say("The crack weeps a thin, steady line. The wall is holding the river back by habit more than strength.");
      break;
    case "skirting":
      say("Behind the skirting, old flood lines are pencilled with dates. The newest has no date yet. It has your name's space.");
      break;
    case "drain":
      say("The floor drain gurgles upward. Drains here work in reverse, like everything the river touches.");
      break;
    case "hanging-lamp":
      say("The hanging lamp sways, though there is no wind. The water below is moving it by reflection and suggestion.");
      break;
    case "bookstack":
      say("A stack of books used as a step stool, spines out: TIDES, TIDES, and a cookbook, defiantly dry on top.");
      break;
    default:
      say("Nothing there but river light.");
  }
  afterAction();
}

/* ---------- close-up overlays ---------- */
function openOverlay(kind, html) {
  overlayKind = kind;
  const ov = $("overlay");
  ov.innerHTML = html;
  ov.hidden = false;
  ov.style.background = "";
  ov.style.alignItems = "";
  ov.querySelectorAll("[data-close]").forEach((el) =>
    el.addEventListener("click", closeOverlay));
}
function closeOverlay() {
  overlayKind = null;
  $("overlay").hidden = true;
  $("overlay").innerHTML = "";
  renderAll();
}
function showPaintingCloseup() {
  openOverlay("painting", `<div class="panel">
    <h2>THE PAINTING</h2>
    <svg class="painting-frame" width="620" height="330" viewBox="402 108 202 184" aria-label="Painting of three numbered boats">
      <rect x="402" y="108" width="202" height="184" fill="#0e3a52"/>
      <circle cx="556" cy="148" r="15" fill="#f4ead0"/>
      <path d="M416 206 Q470 184 522 202 T590 198 V292 H402 Z" fill="#14607e"/>
      ${boatShape(452, 216, "4", true)}${boatShape(512, 232, "7", false)}${boatShape(562, 210, "2", true)}
    </svg>
    <p>Three boats ride the painted river, numbered <b>4, 7 and 2</b>.
       Only the middle boat carries no lamp. A clue, hidden in plain sight.</p>
    <button type="button" class="close-btn" data-close>STEP BACK (Esc)</button>
  </div>`);
}
function showKeypadCloseup() {
  const open = game.locksOpen.keypad;
  const display = open ? "OPEN" : (game.keypadEntry.padEnd(3, "·"));
  const keys = ["1","2","3","4","5","6","7","8","9","C","0","ENTER"];
  openOverlay("keypad", `<div class="panel" id="keypad-panel">
    <h2>KEYPAD LOCK</h2>
    <p>${open ? "The keypad lock is open. The river applauds, quietly, under the floor."
              : "Three digits. The room has already told you them — somewhere you have looked a hundred times."}</p>
    <div class="keypad-display">${display}</div>
    <div class="keypad-grid">
      ${keys.map((k) => `<button type="button" data-key="${k}" class="${k === "ENTER" ? "enter" : k === "C" ? "clear" : ""}">${k}</button>`).join("")}
    </div>
    <button type="button" class="close-btn" data-close>STEP BACK (Esc)</button>
  </div>`);
  document.querySelectorAll("[data-key]").forEach((el) =>
    el.addEventListener("click", () => pressKeypad(el.dataset.key)));
}
function pressKeypad(key) {
  ensureAudio();
  if (game.locksOpen.keypad) { closeOverlay(); return; }
  if (key === "C") { game.keypadEntry = ""; sfx.click(); showKeypadCloseup(); return; }
  if (key === "ENTER") {
    if (game.keypadEntry === KEYPAD_CODE) {
      game.locksOpen.keypad = true;
      game.keypadEntry = "";
      markProgress();
      sfx.unlock();
      say("472 — the painted boats. LOCK 1 OF 3 OPEN. Somewhere under the floor, the river takes notes.");
      closeOverlay();
    } else {
      game.keypadEntry = "";
      game.mistakes++;
      raiseWater(WATER_PER_MISTAKE_INCHES);
      sfx.wrong();
      say("Wrong code. The keypad drinks a little floodwater and the room rises 3 inches.");
      showKeypadCloseup();
      const panel = $("keypad-panel");
      if (panel) panel.classList.add("shake");
      renderHud(); renderRoom(); bindHotspots();
      checkDrowned();
    }
    return;
  }
  if (game.keypadEntry.length < 3) game.keypadEntry += key;
  sfx.keypad();
  showKeypadCloseup();
}
function showDialCloseup() {
  const open = game.locksOpen.dial;
  let nums = "";
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2;
    const x = 150 + Math.cos(a) * 108, y = 150 + Math.sin(a) * 108;
    nums += `<g data-dial="${i}" style="cursor:pointer">
      <circle cx="${x}" cy="${y}" r="27" fill="#e9c46a" stroke="#6d4c1d" stroke-width="3"/>
      <text class="dial-num" x="${x}" y="${y + 10}" font-size="30" text-anchor="middle">${i}</text></g>`;
  }
  const seq = open ? "OPEN" : (game.dialEntry.join(" ") || "· · ·").padEnd(5, " ");
  openOverlay("dial", `<div class="panel" id="dial-panel">
    <h2>BRASS DIAL LOCK</h2>
    <p>${open ? "The dial lock is open."
        : game.flags.dialOiled
          ? "Three numbers, clicked in order: the hour the clock drowned, the mark the river reached, the boat with no lamp."
          : "The dial is seized with river grit. It will not turn until something oils it."}</p>
    <div class="dial-seq">${seq}</div>
    <svg id="dial-svg" width="300" height="300" viewBox="0 0 300 300" aria-label="Brass dial, numbers nought to nine">
      <circle cx="150" cy="150" r="146" fill="#9a742f"/>
      <circle cx="150" cy="150" r="132" fill="#c9a24d"/>
      ${nums}
      <circle cx="150" cy="150" r="34" fill="#54400f"/>
      <polygon points="150,104 140,150 160,150" fill="#7a1e05"/>
    </svg>
    <br><button type="button" class="close-btn" data-close>STEP BACK (Esc)</button>
  </div>`);
  document.querySelectorAll("[data-dial]").forEach((el) =>
    el.addEventListener("click", () => pressDial(Number(el.dataset.dial))));
}
function pressDial(n) {
  ensureAudio();
  if (game.locksOpen.dial) { closeOverlay(); return; }
  if (!game.flags.dialOiled) {
    sfx.wrong();
    say("The dial grinds and refuses. Oil first — the river has gritted its teeth.");
    return;
  }
  game.dialEntry.push(n);
  sfx.dialTurn();
  if (game.dialEntry.length < 3) { showDialCloseup(); return; }
  const correct = game.dialEntry.every((v, i) => v === DIAL_SEQUENCE[i]);
  game.dialEntry = [];
  if (correct) {
    game.locksOpen.dial = true;
    markProgress();
    sfx.unlock();
    say("9 — 6 — 7. The clock's hour, the river's mark, the unlit boat. LOCK 3 OF 3 OPEN. Pull the handle.");
    closeOverlay();
  } else {
    game.mistakes++;
    raiseWater(WATER_PER_MISTAKE_INCHES);
    sfx.wrong();
    say("The dial spins free and locks again. Wrong order — the water rises 3 inches while you think.");
    showDialCloseup();
    const panel = $("dial-panel");
    if (panel) panel.classList.add("shake");
    renderHud(); renderRoom(); bindHotspots();
    checkDrowned();
  }
}

/* ---------- endings, hint, restart, clock ---------- */
function escapeRoom() {
  game.escaped = true;
  markProgress();
  sfx.creak();
  setTimeout(() => sfx.win(), 350);
  say("The steel door swings wide. Daylight, gulls, and dry ground. You read just little enough to leave.");
  renderAll();
  showEnding(true);
}
function showEnding(won) {
  overlayKind = "ending";
  const ov = $("overlay");
  ov.hidden = false;
  ov.style.background = "rgba(3,12,17,.34)";
  ov.style.alignItems = "flex-end";
  ov.style.paddingBottom = "26px";
  ov.innerHTML = `<div class="panel">
    <h2>${won ? "ESCAPED — LOWWATER" : "THE RIVER FINISHES READING YOU"}</h2>
    <div class="win-tally">LOCKS ${locksOpenCount()}/3 · CLUES ${cluesReadCount()}/8 · ITEMS ${game.itemsHeld.length}/12<br>
    WATER ${game.waterInches} in · HINTS ${game.hintsUsed} · MISTAKES ${game.mistakes} · TIME ${formatClock(game.elapsedSeconds)}</div>
    <p>${won ? "Every clue you read let the river in — and you still got out before it reached the locks."
             : "At 40 inches the locks drown. Read less, chain faster, and leave sooner."}</p>
    <button type="button" class="big-btn" id="again-btn">PLAY AGAIN</button>
  </div>`;
  $("again-btn").addEventListener("click", restartGame);
}
function useHint() {
  if (!hintUnlocked()) return;
  ensureAudio();
  game.hintsUsed++;
  raiseWater(WATER_PER_HINT_INCHES);
  markProgress();
  sfx.drip();
  say(nextHint() + " (The hint cost 4 inches of water.)");
  afterAction();
}
function restartGame() {
  game = freshGameState();
  closeOverlay();
  say("Every clue you read lets the river in. Three locks hold the steel door. Search the room — but read carefully.");
  renderAll();
}

$("hint-btn").addEventListener("click", useHint);
$("restart-btn").addEventListener("click", restartGame);
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && overlayKind && overlayKind !== "ending") closeOverlay();
  else if (overlayKind === "keypad" && /^[0-9]$/.test(ev.key)) pressKeypad(ev.key);
  else if (overlayKind === "keypad" && ev.key === "Enter") pressKeypad("ENTER");
  else if (overlayKind === "dial" && /^[0-9]$/.test(ev.key)) pressDial(Number(ev.key));
  else if ((ev.key === "h" || ev.key === "H") && !overlayKind) useHint();
});
setInterval(() => {
  if (game.escaped || game.drowned) return;
  game.elapsedSeconds++;
  game.secondsSinceProgress++;
  renderHud();
}, 1000);

/* A small handle for automated playtests; the game needs none of it. */
window.LOWWATER = {
  state: () => game,
  hotspotCount: HOTSPOTS.length,
  itemCount: Object.keys(ITEMS).length,
  clueCount: Object.keys(CLUES).length
};

renderAll();
