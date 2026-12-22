// main.js — boot, clicks, HUD, inventory, overlays, timer, sound.
// GLASSHOUSE KEY: every pane you open to let light in lets the cold in too —
// the plants you must keep alive are the locks. 3 rooms, 3 locks, 48
// hotspots, 14 items, 9 clues, 2,400 panes, frost at dawn.

import { ROOMS, ITEMS, CLUES } from './rooms.js';
import { newGame, has, give, learn, changeWarmth, togglePane, lightIn, seedlingsAlive, checklist } from './state.js';
import { pressKeypad, nudgeValve, pullValveLever, cutBloom, tryDoor, digPlanter, growGlassKey, stepDawnPane, nextHint } from './puzzles.js';
import { renderScene, itemIcon } from './scene.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let state = newGame();
let message = 'Frost at dawn, and Mina’s <b>12 seedlings</b> are locked in with you. ' +
  'Every pane you open lets <b>light in — and cold in</b>. Click the room to search it.';

// Tiny generated sounds: click, chime, thud. No audio files, no network.
let audio = null;
function tone(freq, dur = 0.12, type = 'sine', gain = 0.08) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const sClick = () => tone(620, 0.07, 'triangle');
const sGood = () => { tone(784, 0.14); setTimeout(() => tone(1175, 0.2), 110); };
const sBad = () => tone(160, 0.22, 'sawtooth', 0.05);

function say(html) { message = html; }

function render() {
  state.seedlings = seedlingsAlive(state);
  $('scene').innerHTML = renderScene(state);
  $('message').innerHTML = message;
  $('warmthFill').style.width = state.warmth + '%';
  $('warmthNum').textContent = state.warmth + ' / 100';
  // Frost-risk flag in the HUD: seedlings die under the 35 line, so name
  // that danger where warmth is spent, not only after a failed grow.
  const warmthCaption = document.querySelector('#warmthLabel span');
  warmthCaption.dataset.safe ??= warmthCaption.textContent;
  warmthCaption.textContent = state.warmth < 35
    ? '⚠ FROST RISK <35 — shut a pane (+6) / flask (+25)'
    : state.warmth < 50
      ? '⚠ FROST RISK — nearing the 35 seedling line'
      : warmthCaption.dataset.safe;
  $('warmthNum').style.color = state.warmth < 50 ? '#ff9d9d' : '';
  $('warmthFill').style.background = state.warmth < 35 ? '#8fd8ff' : '';
  const mm = String(Math.floor(state.secondsLeft / 60)).padStart(2, '0');
  const ss = String(state.secondsLeft % 60).padStart(2, '0');
  $('clock').textContent = `${mm}:${ss}`;
  $('checkItems').innerHTML = checklist(state)
    .map(c => `<li class="${c.done ? 'done' : ''}">${c.done ? '✓' : '○'} ${c.label}</li>`).join('') +
    `<li>Clues found: ${state.cluesFound.size} / 9 · Panes opened: ${state.panesOpenedTotal}</li>`;
  const slots = [];
  for (let i = 0; i < 11; i++) {
    const id = state.inventory[i];
    slots.push(id
      ? `<div class="slot" data-item="${id}" title="Click to use">${itemIcon(ITEMS[id].glyph)}<span>${ITEMS[id].name}</span></div>`
      : `<div class="slot empty"><span>·</span></div>`);
  }
  $('slots').innerHTML = slots.join('');
  $('navPrev').disabled = state.room === 0;
  $('navNext').disabled = !(state.room < 2 && state.locksOpen[state.room]);
  $('keypadDisplay').textContent = (state.keypadEntry + '____').slice(0, 4).split('').join('');
  $('pressureNum').textContent = state.pressure;
  $('needle').setAttribute('transform', `rotate(${-90 + state.pressure * 1.5} 160 165)`);
  $('choiceState').innerHTML =
    `Now: <b>${lightIn(state, 'dawn')}/2 panes of light</b> · <b>warmth ${state.warmth}</b> (seedling needs 35+)`;
  document.querySelectorAll('.hotspot').forEach(el => {
    el.addEventListener('click', () => act(el.dataset.act, el.dataset.id));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') act(el.dataset.act, el.dataset.id); });
  });
  document.querySelectorAll('.slot[data-item]').forEach(el =>
    el.addEventListener('click', () => useItem(el.dataset.item)));
  if (state.over) showEnd();
}

function useItem(id) {
  if (state.over) return;
  if (id === 'flask' && !state.flags.flaskDrunk) {
    state.flags.flaskDrunk = true;
    changeWarmth(state, 25);
    say('You drink the <b>warmth flask</b>: +25 warmth. The seedlings straighten up.');
    sGood();
  } else if (id === 'flask') say('The flask is empty. Warmth spent is warmth gone.');
  else say(`<b>${ITEMS[id].name}</b> — click the thing it belongs to, and it will answer.`);
  render();
}

function openOverlay(id) { $(id).classList.add('open'); }
function closeOverlays() { document.querySelectorAll('.overlay').forEach(o => o.classList.remove('open')); }

const PANE_INDEX = { paneA: 0, paneB: 1, paneC: 0, paneD: 1, paneE: 0, paneF: 1 };

function act(action, id) {
  if (state.over) return;
  sClick();
  const roomId = ROOMS[state.room].id, f = state.flags;
  switch (action) {
    case 'pane': {
      const opened = togglePane(state, roomId, PANE_INDEX[id]);
      learn(state, 'paneNote');
      say(opened
        ? 'Pane open: <b>+1 light, −10 warmth</b>. Dawn light spills in — and so does the cold. Frost feathers the seedlings.'
        : 'Pane shut: <b>−1 light, +6 warmth</b>. The glasshouse exhales.');
      break;
    }
    case 'chalk': learn(state, 'chalkboard');
      say('Chalkboard clue: <b>“The vault wakes when the clock does.”</b> Four digits, hidden in plain sight.'); break;
    case 'clock': learn(state, 'clock');
      say('The clock stopped at <b>5:14</b> — the minute the frost first knocked.'); break;
    case 'note': learn(state, 'planterNote');
      say('Pinned note: <b>“Copper sleeps in dark soil. Dig where the light reaches.”</b>'); break;
    case 'hook':
      if (!f.shedKeyTaken) { f.shedKeyTaken = true; give(state, 'shedKey'); sGood();
        say('Taken: <b>shed key</b>. It fits the supply cupboard.'); }
      else say('The hook is empty. Keys never stay hung for long here.');
      break;
    case 'cupboard':
      if (!has(state, 'shedKey')) say('Locked. A <b>shed key</b> would open this cupboard.');
      else if (!f.cupboardOpen) { f.cupboardOpen = true; give(state, 'shears'); give(state, 'twine'); sGood();
        say('Cupboard open: <b>shears</b> and <b>twine</b> taken. Shears cut stems; twine ties what frost loosens.'); }
      else say('Empty shelves, smell of rain. Nothing left but labels.');
      break;
    case 'table':
      if (!has(state, 'trowel')) { give(state, 'trowel'); sGood(); say('Taken: <b>trowel</b>. Soil somewhere is hiding something.'); }
      else say('Seed trays, labels, a pencil worn to a stub. Mina labels everything she loves.');
      break;
    case 'planter': {
      const r = digPlanter(state);
      if (r === 'copper-key') { sGood(); say('In the lit soil, a glint: <b>copper key</b> taken — that is Lock 1.'); }
      else if (r === 'need-trowel') say('Bare hands in frozen soil? Find a <b>trowel</b> first — check the table.');
      else if (r === 'too-dark') say('Too dark to dig. <b>Open a pane</b> for light — yes, it costs 10 warmth. That is the whole game.');
      else say('Dug soil, nothing more. The copper already sleeps in your pocket.');
      break;
    }
    case 'vault':
      if (f.vaultOpen) say('The seed vault stands open. Moon-seeds and a warmth flask were inside.');
      else { openOverlay('keypadOverlay'); say('A <b>keypad</b>: four digits. The vault wakes when the clock does.'); }
      break;
    case 'chart': learn(state, 'pipeChart');
      say('Pipe chart clue: <b>“Ferns drink at pressure 60 exactly.”</b> The valve dial is yours to turn.'); break;
    case 'mural':
      if (lightIn(state, 'fern') > 0) { learn(state, 'mural');
        say('Mural clue, read by pane-light: <b>2 panes of light, warmth 35 or more, or the seedling dies.</b>'); }
      else say('Frost hides the mural. <b>Open a pane</b> to read it — light in, cold in.');
      break;
    case 'tag': learn(state, 'fernTag');
      say('Fern tag clue: <b>“When she blooms, she hides iron.”</b> Water her at the right pressure.'); break;
    case 'valve': openOverlay('dialOverlay');
      say('The <b>valve dial</b> turns in steps of 10. The pipe chart named one exact pressure.'); break;
    case 'gauge': say(`The gauge needle trembles at <b>${state.pressure}</b>. Green zone: 60.`); break;
    case 'pipes': say('Copper pipes hum faintly. Somewhere, water is waiting for permission.'); break;
    case 'fern': {
      const r = cutBloom(state);
      if (r === 'iron-key') { sGood(); say('Shears snip the bloom stem: <b>iron key</b> taken — that is Lock 2, once the rust is oiled.'); }
      else if (r === 'need-shears') say('An <b>iron key</b> glints inside the bloom, but the stem is wire-tough. You need <b>shears</b>.');
      else if (r === 'no-bloom') say('A giant fern, thirsty and shut tight. Irrigation first: chart, dial, lever.');
      else say('The fern sways, bloomed and empty. It did its one job beautifully.');
      break;
    }
    case 'bench':
      if (!f.oilTaken) { f.oilTaken = true; give(state, 'oilCan'); sGood();
        say('Taken: <b>oil can</b>. Rust fears this more than keys do.'); }
      else say('Bench: twine offcuts, a whetstone, Mina’s initials carved twice.');
      break;
    case 'crates':
      if (!f.ribbonTaken) { f.ribbonTaken = true; give(state, 'ribbon');
        say('In the crates: a <b>red ribbon</b>. Mina ties one to every plant she refuses to lose.'); }
      else say('Crates of empty pots, stacked like a small city.');
      break;
    case 'pots':
      if (!f.potTaken) { f.potTaken = true; give(state, 'clayPot'); say('Taken: <b>clay pot</b>, still warm from the lamp.'); }
      else say('Rows of clay pots, each labelled with a name, not a number.');
      break;
    case 'pool': say('The rain pool mirrors the panes: 2,400 of them above you, every one a door for light and cold.'); break;
    case 'stone': learn(state, 'dawnStone');
      say('Dawn stone clue: <b>“No key was cut for this door. Grow one.”</b> Moon-seeds, moon planter, dawn light.'); break;
    case 'thermo':
      learn(state, 'thermometer');
      if (!f.thermoTaken) { f.thermoTaken = true; give(state, 'thermometer'); }
      say(`Thermometer clue: the red <b>35 line</b> is where seedlings live or die. Warmth now: <b>${state.warmth}</b>.`);
      break;
    case 'shelf': case 'vaultShelf':
      say('Seed shelves: hundreds of packets, one winter of food. The moon-seeds were the only key-shaped hope.'); break;
    case 'moonPlanter':
      if (has(state, 'glassKey')) say('The moon plant stands keyless now, already a legend.');
      else if (f.glassGrown) { give(state, 'glassKey'); sGood();
        say('Taken: the <b>GLASS KEY</b>, warm as a held hand. The dawn door is waiting.'); }
      else if (!f.seedPlanted) {
        if (!has(state, 'seedPacket')) say('Moon soil, empty. It wants <b>moon-seeds</b> — the seed vault in Room 1 keeps them.');
        else { f.seedPlanted = true; sGood();
          say('Moon-seeds planted. Now the trade-off: <b>2 panes of light, warmth at 35+</b>. Click the planter again to decide.');
          openOverlay('choiceOverlay'); }
      } else openOverlay('choiceOverlay');
      break;
    case 'ribbonBox': say('Ribbons for plants Mina refuses to lose. She has already decided: all of them.'); break;
    case 'canSpot':
      if (!f.canTaken) { f.canTaken = true; give(state, 'wateringCan'); say('Taken: <b>watering can</b>, Mina’s, dented with love.'); }
      else say('A wet ring on the floor where the can always sits.');
      break;
    case 'sunDial': say('The sun dial says what the frost clock says: dawn is coming, ready or not.'); break;
    case 'frostWall': say('Frost creeps across the glass in white ferns. It is patient. You must be quicker.'); break;
    case 'tools': say('Old tools, oiled and ordered. Someone planned to come back. Someone will.'); break;
    case 'seedlings':
      say(`<b>${seedlingsAlive(state)} of 12 seedlings</b> still alive. They ride through every room with you — ` +
          `how cold it ever got (lowest warmth <b>${state.minWarmth}</b>) decides how many see dawn.`);
      break;
    case 'lamp': say('The lamp keeps a small summer around itself. Warmth is a place, here.'); break;
    case 'child':
      say('Mina: <b>“Open the panes and we can see. Open too many and we freeze. That’s the whole trick, isn’t it?”</b>');
      break;
    case 'mat': say('Under the mat: a spare label that reads “for emergencies, dig lit.”'); break;
    case 'sacks': say('Soil sacks, heavy as sleeping animals. Nothing hidden but next spring.'); break;
    case 'door': {
      const r = tryDoor(state, state.room);
      if (r === 'unlocked') { sGood();
        say(`<b>${ROOMS[state.room].lockName} — OPEN.</b> Room ${state.room + 2} breathes beyond it. Use Room ▶ below.`);
        state.room += 1;
      } else if (r === 'already-open') { if (state.room < 2) state.room += 1; }
      else if (r === 'escaped') { sGood(); }
      else if (r === 'rusted') {
        if (has(state, 'oilCan')) { f.oiled = true; sGood();
          say('Oil hisses into the rusted lock. <b>Now</b> the iron key can turn. Click the door again.'); }
        else say('The iron key will not turn: <b>rust</b>. Find an <b>oil can</b> — the work bench, perhaps.');
      }
      else {
        sBad();
        say({ 'need-copper': 'Lock 1, brass padlock. It wants the <b>copper key</b> — copper sleeps in dark soil.',
              'need-iron': 'Lock 2, rusted iron. It wants an <b>iron key</b> — the fern bloom hides iron.',
              'need-glass': 'Lock 3, the dawn door. No key was cut for it. <b>Grow one</b> in the moon planter.' }[r]);
      }
      break;
    }
    default: say('Nothing but glasshouse quiet.');
  }
  render();
}

function showEnd() {
  closeOverlays();
  const won = state.over === 'won';
  const mins = Math.floor((600 - state.secondsLeft) / 60), secs = (600 - state.secondsLeft) % 60;
  $('endPanel').innerHTML = won
    ? `<h2>ESCAPED AT DAWN</h2>
       <p>The glass key turns, the dawn door opens, and Mina carries the seedlings
          into first light. Every pane you opened let the light in <i>and</i> the cold in —
          and you spent warmth like it mattered, because it did.</p>
       <div class="statGrid">
         <div class="stat"><b>${seedlingsAlive(state)}/12</b><span>seedlings alive (lowest warmth ${state.minWarmth})</span></div>
         <div class="stat"><b>${state.warmth}</b><span>warmth left of 100</span></div>
         <div class="stat"><b>${state.panesOpenedTotal}</b><span>panes opened of 2,400</span></div>
         <div class="stat"><b>${state.cluesFound.size}/9</b><span>clues found</span></div>
         <div class="stat"><b>3/3</b><span>locks opened</span></div>
         <div class="stat"><b>${mins}:${String(secs).padStart(2, '0')}</b><span>time to escape</span></div>
       </div>
       <button class="bigBtn" onclick="location.reload()">Play again</button>`
    : `<h2>${state.over === 'frost' ? 'THE FROST WINS' : 'DAWN CAME FIRST'}</h2>
       <p>${state.over === 'frost'
          ? 'Warmth hit zero. The panes you opened let in more cold than light, and the seedlings folded like paper.'
          : 'The frost clock ran out. Dawn found the glasshouse still locked.'}
          Mina pulls her scarf up: “Again. Spend the warmth slower.”</p>
       <div class="statGrid">
         <div class="stat"><b>${seedlingsAlive(state)}/12</b><span>seedlings alive</span></div>
         <div class="stat"><b>${state.locksOpen.filter(Boolean).length}/3</b><span>locks opened</span></div>
         <div class="stat"><b>${state.cluesFound.size}/9</b><span>clues found</span></div>
       </div>
       <button class="bigBtn" onclick="location.reload()">Try again</button>`;
  openOverlay('endOverlay');
}

// Keypad pad buttons.
$('padGrid').innerHTML = ['1','2','3','4','5','6','7','8','9','C','0','⌫']
  .map(d => `<button class="padBtn" data-digit="${d}">${d}</button>`).join('');
document.querySelectorAll('.padBtn').forEach(b => b.addEventListener('click', () => {
  const d = b.dataset.digit;
  if (d === '⌫') { state.keypadEntry = state.keypadEntry.slice(0, -1); render(); return; }
  const r = pressKeypad(state, d);
  if (r === 'open') { sGood(); closeOverlays();
    say('The vault sighs open: <b>moon-seeds</b> and a <b>warmth flask</b> (+25 when drunk) taken.'); }
  else if (r === 'wrong') { sBad(); say('Wrong code. The vault stays shut. The clock, though — the clock said 5:14.'); }
  else sClick();
  render();
}));
$('keypadClose').addEventListener('click', () => { closeOverlays(); render(); });
$('dialUp').addEventListener('click', () => { nudgeValve(state, 10); sClick(); render(); });
$('dialDown').addEventListener('click', () => { nudgeValve(state, -10); sClick(); render(); });
$('dialPull').addEventListener('click', () => {
  const r = pullValveLever(state);
  if (r === 'bloomed') { sGood(); closeOverlays();
    say('Water sings through the pipes and the giant fern <b>blooms</b> — something iron glints inside. Cut it free.'); }
  else if (r === 'already-bloomed') say('The fern already bloomed. The bloom is the point now.');
  else { sBad(); say(`Pressure ${state.pressure}: the fern shudders and stays shut. The chart said <b>60 exactly</b>.`); }
  render();
});
$('dialClose').addEventListener('click', () => { closeOverlays(); render(); });
$('choiceOpen').addEventListener('click', () => {
  if (stepDawnPane(state, true)) say('Pane open: <b>+1 light, −10 warmth</b>. The seedling leans toward dawn and shivers.');
  else say('Both dawn panes are already open.');
  render();
});
$('choiceShut').addEventListener('click', () => {
  if (stepDawnPane(state, false)) say('Pane shut: <b>−1 light, +6 warmth</b>. Safer. Darker. The seed waits.');
  else say('Both dawn panes are already shut.');
  render();
});
$('choiceGrow').addEventListener('click', () => {
  const r = growGlassKey(state);
  if (r === 'grown') { sGood(); closeOverlays();
    say('Light, warmth, patience: the moon plant <b>grows the GLASS KEY</b>. Click the planter to take it.'); }
  else if (r === 'need-light') { sBad(); say(`Only ${lightIn(state, 'dawn')}/2 panes of light. The seed needs <b>2</b> — open another, pay the warmth.`); }
  else if (r === 'too-cold') { sBad(); say(`Warmth ${state.warmth} is under the 35 line. Close a pane (+6) or drink the flask (+25) first.`); }
  else say('Plant the moon-seeds first.');
  render();
});
$('choiceClose').addEventListener('click', () => { closeOverlays(); render(); });
$('navPrev').addEventListener('click', () => { if (state.room > 0) state.room -= 1; sClick(); render(); });
$('navNext').addEventListener('click', () => {
  if (state.room < 2 && state.locksOpen[state.room]) state.room += 1; sClick(); render();
});
$('hintBtn').addEventListener('click', () => {
  const stalled = Date.now() - state.lastProgressAt > 45000;
  say(stalled ? nextHint(state)
    : 'Mina: “You’re not stuck yet — keep clicking the room. A hint comes once we stall.”');
  render();
});
document.addEventListener('keydown', e => {
  if ($('keypadOverlay').classList.contains('open') && /^[0-9]$/.test(e.key)) {
    const r = pressKeypad(state, e.key);
    if (r === 'open') { closeOverlays(); say('The vault sighs open: <b>moon-seeds</b> and a <b>warmth flask</b> taken.'); }
    render();
  }
  if (e.key === 'Escape') { closeOverlays(); render(); }
  if (e.key === 'ArrowRight') $('navNext').click();
  if (e.key === 'ArrowLeft') $('navPrev').click();
});

// Frost clock: warmth also seeps away slowly, so dawdling has a price.
setInterval(() => {
  if (state.over || document.hidden || params.get('shot')) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft % 15 === 0) changeWarmth(state, -1);
  if (state.secondsLeft <= 0) state.over = 'time';
  render();
}, 1000);

// Screenshot states (?shot=cover|dial|choice|win): real game states, set up
// mid-chain so each frame proves a different part of the escape.
function shotSetup(name) {
  const f = state.flags;
  give(state, 'trowel'); f.shedKeyTaken = true; give(state, 'shedKey');
  togglePane(state, 'potting', 0);
  learn(state, 'chalkboard'); learn(state, 'clock'); learn(state, 'planterNote');
  if (name === 'cover') {
    give(state, 'copperKey'); f.dugSoil = true; f.vaultOpen = false;
    give(state, 'seedPacket'); give(state, 'flask');
    state.keypadEntry = '051'; state.secondsLeft = 512;
    say('<b>GLASSHOUSE KEY</b> — one room, 3 locks, a keypad, clues in plain sight. ' +
        'Open a pane for light and the cold comes with it: warmth <b>90</b>, seedlings on the line.');
    render(); openOverlay('keypadOverlay');
    return;
  }
  give(state, 'copperKey'); f.dugSoil = true; f.vaultOpen = true;
  give(state, 'seedPacket'); give(state, 'flask'); give(state, 'shears'); give(state, 'twine');
  state.locksOpen[0] = true; state.room = 1;
  if (name === 'dial') {
    learn(state, 'pipeChart'); learn(state, 'fernTag');
    togglePane(state, 'fern', 0); learn(state, 'mural');
    state.pressure = 50; state.secondsLeft = 431;
    say('Room 2: the pipe chart says <b>pressure 60 exactly</b>. One more +10 on the valve dial and the fern blooms.');
    render(); openOverlay('dialOverlay');
    return;
  }
  f.fernBloomed = true; f.oilTaken = true; give(state, 'oilCan'); f.oiled = true;
  give(state, 'ironKey'); state.locksOpen[1] = true; state.room = 2;
  f.seedPlanted = true; learn(state, 'mural'); learn(state, 'thermometer'); learn(state, 'dawnStone');
  if (name === 'choice') {
    stepDawnPane(state, true); state.secondsLeft = 318;
    say('Room 3, the trade-off in numbers: <b>2 panes of light</b> to grow the glass key, ' +
        '<b>warmth 35+</b> to keep the seedling alive. Every pane: light in, cold in.');
    render(); openOverlay('choiceOverlay');
    return;
  }
  if (name === 'win') {
    stepDawnPane(state, true); stepDawnPane(state, true);
    growGlassKey(state); state.secondsLeft = 274;
    state.locksOpen[2] = true; state.over = 'won';
    say('Escaped — with the seedlings.');
    render();
  }
}

if (params.get('shot')) shotSetup(params.get('shot'));
else render();

// Scripted end-to-end playtest (?autotest=1): real clicks through all 3 locks.
if (params.get('autotest')) {
  const clickSpot = id => document.querySelector(`.hotspot[data-id="${id}"]`).dispatchEvent(new Event('click'));
  const steps = [
    () => clickSpot('table'),          // trowel
    () => clickSpot('paneA'),          // light in, cold in: warmth 90
    () => clickSpot('planter'),        // copper key
    () => clickSpot('hook'),           // shed key
    () => clickSpot('cupboard'),       // shears + twine
    () => clickSpot('clock'),          // clue 5:14
    () => clickSpot('vault'),          // keypad opens
    () => ['0', '5', '1', '4'].forEach(d =>
      document.querySelector(`.padBtn[data-digit="${d}"]`).click()), // moon-seeds + flask
    () => clickSpot('door1'),          // Lock 1 open, into Room 2
    () => clickSpot('chart'),          // pressure 60
    () => clickSpot('bench'),          // oil can
    () => clickSpot('valve'),          // dial opens at 20
    () => { for (let i = 0; i < 4; i++) $('dialUp').click(); }, // 20 -> 60
    () => $('dialPull').click(),       // fern blooms
    () => clickSpot('fern'),           // iron key (shears)
    () => clickSpot('door2'),          // oil the rust
    () => clickSpot('door2'),          // Lock 2 open, into Room 3
    () => clickSpot('moonPlanter'),    // plant moon-seeds, trade-off opens
    () => $('choiceOpen').click(),     // +1 light, -10 warmth
    () => $('choiceOpen').click(),     // +1 light, -10 warmth
    () => $('choiceGrow').click(),     // glass key grows
    () => clickSpot('moonPlanter'),    // take glass key
    () => clickSpot('door3'),          // Lock 3: escaped
  ];
  let i = 0;
  const run = () => {
    if (i < steps.length) { steps[i++](); setTimeout(run, 30); }
    else {
      const pass = state.over === 'won' && state.locksOpen.every(Boolean);
      document.title = pass
        ? `AUTOTEST PASS warmth=${state.warmth} seedlings=${seedlingsAlive(state)} clues=${state.cluesFound.size} panes=${state.panesOpenedTotal}`
        : `AUTOTEST FAIL over=${state.over} room=${state.room} inv=${state.inventory.join(',')}`;
    }
  };
  setTimeout(run, 50);
}
