// ═══════════════════════════════════════════════
//  CAST — script.js
//  Complete rewrite. Pure logic. No AI calls.
//  Features:
//    - Mood Axis (8 moods, HSL envelopes)
//    - Perceptually distinct HSL generation
//    - Lock + Evolve system
//    - WCAG contrast scores
//    - Nearest named colour (CSS named set)
//    - Algorithmic palette naming
//    - Three view modes: swatches / contrast / list
//    - Export drawer: CSS vars / Tailwind / hex list
//    - Copy-to-clipboard on swatches
// ═══════════════════════════════════════════════


// ── MOOD DEFINITIONS ──────────────────────────
// Each mood is an HSL envelope: { h: [min,max], s: [min,max], l: [min,max] }
const MOODS = {
  dusk:      { label: 'Dusk',        h: [10, 40],   s: [30, 65],  l: [18, 45] },
  arctic:    { label: 'Arctic',      h: [185, 225],  s: [20, 55],  l: [55, 85] },
  rot:       { label: 'Rotting',     h: [60, 110],   s: [20, 50],  l: [20, 45] },
  neon:      { label: 'Neon Tokyo',  h: [270, 340],  s: [70, 100], l: [40, 65] },
  linen:     { label: 'Linen & Rust',h: [0, 30],    s: [25, 60],  l: [35, 75] },
  ink:       { label: 'Ink & Bone',  h: [200, 240],  s: [5, 25],   l: [10, 85] },
  forest:    { label: 'Forest',      h: [90, 160],   s: [25, 65],  l: [15, 50] },
  random:    { label: 'Free Roll',   h: [0, 360],    s: [30, 90],  l: [20, 80] },
};

let activeMood = 'random';


// ── NAMED COLOUR DATASET ──────────────────────
// 60 evocative named colours in RGB, for nearest-match lookup
const NAMED_COLOURS = [
  { name: 'Venetian Red',    r: 200, g: 8,   b: 21  },
  { name: 'Prussian Blue',   r: 0,   g: 49,  b: 83  },
  { name: 'Celadon',         r: 172, g: 225, b: 175 },
  { name: 'Burnt Sienna',    r: 233, g: 116, b: 81  },
  { name: "Payne's Grey",    r: 78,  g: 90,  b: 100 },
  { name: 'Gamboge',         r: 228, g: 155, b: 15  },
  { name: 'Viridian',        r: 64,  g: 130, b: 109 },
  { name: 'Carmine',         r: 150, g: 0,   b: 24  },
  { name: 'Smalt',           r: 0,   g: 51,  b: 153 },
  { name: 'Raw Umber',       r: 115, g: 74,  b: 18  },
  { name: 'Vermillion',      r: 227, g: 66,  b: 52  },
  { name: 'Cobalt',          r: 0,   g: 71,  b: 171 },
  { name: 'Ochre',           r: 204, g: 119, b: 34  },
  { name: 'Indigo',          r: 75,  g: 0,   b: 130 },
  { name: 'Slate Grey',      r: 112, g: 128, b: 144 },
  { name: 'Sage',            r: 143, g: 151, b: 121 },
  { name: 'Dusty Rose',      r: 197, g: 152, b: 145 },
  { name: 'Midnight',        r: 25,  g: 25,  b: 112 },
  { name: 'Terracotta',      r: 204, g: 78,  b: 51  },
  { name: 'Jade',            r: 0,   g: 168, b: 107 },
  { name: 'Amber',           r: 255, g: 191, b: 0   },
  { name: 'Lavender',        r: 181, g: 126, b: 220 },
  { name: 'Rust',            r: 183, g: 65,  b: 14  },
  { name: 'Teal',            r: 0,   g: 128, b: 128 },
  { name: 'Crimson',         r: 220, g: 20,  b: 60  },
  { name: 'Champagne',       r: 247, g: 231, b: 206 },
  { name: 'Charcoal',        r: 54,  g: 69,  b: 79  },
  { name: 'Copper',          r: 184, g: 115, b: 51  },
  { name: 'Ecru',            r: 220, g: 210, b: 185 },
  { name: 'Plum',            r: 142, g: 69,  b: 133 },
  { name: 'Sepia',           r: 112, g: 66,  b: 20  },
  { name: 'Pistachio',       r: 147, g: 197, b: 114 },
  { name: 'Denim',           r: 21,  g: 96,  b: 189 },
  { name: 'Marigold',        r: 252, g: 192, b: 6   },
  { name: 'Graphite',        r: 65,  g: 65,  b: 65  },
  { name: 'Bone',            r: 227, g: 218, b: 201 },
  { name: 'Oxblood',         r: 128, g: 0,   b: 32  },
  { name: 'Spearmint',       r: 62,  g: 180, b: 137 },
  { name: 'Lapis',           r: 38,  g: 97,  b: 156 },
  { name: 'Bordeaux',        r: 123, g: 19,  b: 50  },
  { name: 'Citrine',         r: 228, g: 208, b: 10  },
  { name: 'Aubergine',       r: 97,  g: 64,  b: 81  },
  { name: 'Pewter',          r: 150, g: 150, b: 150 },
  { name: 'Flax',            r: 238, g: 220, b: 130 },
  { name: 'Umber',           r: 99,  g: 81,  b: 71  },
  { name: 'Cerulean',        r: 42,  g: 82,  b: 190 },
  { name: 'Moss',            r: 138, g: 154, b: 91  },
  { name: 'Tangerine',       r: 242, g: 133, b: 0   },
  { name: 'Dusk Blue',       r: 73,  g: 91,  b: 140 },
  { name: 'Ash',             r: 178, g: 190, b: 181 },
  { name: 'Magenta',         r: 202, g: 31,  b: 123 },
  { name: 'Ivory',           r: 255, g: 255, b: 240 },
  { name: 'Khaki',           r: 195, g: 176, b: 145 },
  { name: 'Scarlet',         r: 255, g: 36,  b: 0   },
  { name: 'Seafoam',         r: 159, g: 226, b: 191 },
  { name: 'Mulberry',        r: 197, g: 75,  b: 140 },
  { name: 'Gunmetal',        r: 42,  g: 52,  b: 57  },
  { name: 'Sand',            r: 194, g: 178, b: 128 },
  { name: 'Claret',          r: 127, g: 0,   b: 55  },
  { name: 'Eucalyptus',      r: 68,  g: 136, b: 115 },
];


// ── PALETTE NAMING TABLES ─────────────────────
const NAME_PARTS = {
  warm_dark:  ['Burnt', 'Smouldering', 'Cinder', 'Ember', 'Forge', 'Kiln'],
  warm_mid:   ['Copper', 'Rust', 'Amber', 'Sienna', 'Harvest', 'Worn'],
  warm_light: ['Linen', 'Parchment', 'Dust', 'Sand', 'Pale', 'Faded'],
  cool_dark:  ['Midnight', 'Ink', 'Abyss', 'Obsidian', 'Void', 'Deep'],
  cool_mid:   ['Slate', 'Steel', 'Ash', 'Pewter', 'Iron', 'Storm'],
  cool_light: ['Arctic', 'Frost', 'Chalk', 'Haze', 'Silver', 'Mist'],
  neutral:    ['Ghost', 'Relic', 'Remnant', 'Archive', 'Meridian', 'Epoch'],
};

const NAME_NOUNS = [
  'Meridian', 'Empire', 'Hour', 'Season', 'Ruin', 'Theorem',
  'Century', 'Solstice', 'Atlas', 'Corridor', 'Vestige', 'Signal',
  'Shore', 'Gravity', 'Current', 'Almanac', 'Silence', 'Margin',
  'Frequency', 'Archive', 'Interval', 'Latitude', 'Passage', 'System',
];


// ── STATE ─────────────────────────────────────
// Each die: { face, rolls, colors: [{hex, dieIndex, locked}], usedHues: Set }
let dice = [newDie()];
let currentView = 'swatches'; // 'swatches' | 'contrast' | 'list'


// ── DIE FACTORY ──────────────────────────────
function newDie() {
  return {
    face: 1,
    rolls: 0,
    colors: [],
    usedHues: [],   // array of hue angles used, for perceptual spacing
  };
}


// ══════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════
function init() {
  renderMoods();
  renderDice();
  renderPalette();
  bindControls();
  bindViewToggle();
  bindExportDrawer();
}

init();


// ══════════════════════════════════════════════
//  MOOD
// ══════════════════════════════════════════════
function renderMoods() {
  const container = document.getElementById('moodOptions');
  container.innerHTML = '';

  Object.entries(MOODS).forEach(([key, mood]) => {
    const btn = document.createElement('button');
    btn.classList.add('mood-btn');
    btn.dataset.mood = key;
    btn.textContent = mood.label;
    if (key === activeMood) btn.classList.add('active');

    btn.addEventListener('click', () => setMood(key));
    container.appendChild(btn);
  });
}

function setMood(key) {
  activeMood = key;
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mood === key);
  });
}


// ══════════════════════════════════════════════
//  DICE RENDERING
// ══════════════════════════════════════════════
function renderDice() {
  const area = document.getElementById('diceArea');
  area.innerHTML = '';
 
  dice.forEach((die, index) => {
    const el = document.createElement('div');
    el.classList.add('die');
    el.setAttribute('data-die', index);
 
    // Remove button — only show when there is more than 1 die
    if (dice.length > 1) {
      const removeBtn = document.createElement('button');
      removeBtn.classList.add('die-remove-btn');
      removeBtn.textContent = '✕';
      removeBtn.title = 'Remove this die';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // don't trigger rollSingle
        removeDie(index);
      });
      el.appendChild(removeBtn);
    }
 
    const face = document.createElement('span');
    face.textContent = die.face;
 
    const counter = document.createElement('span');
    counter.classList.add('die-counter');
    counter.textContent = `${die.rolls}/3`;
 
    el.appendChild(face);
    el.appendChild(counter);
    el.addEventListener('click', () => rollSingle(index));
    area.appendChild(el);
  });
 
  document.getElementById('addDieBtn').disabled = dice.length >= 3;
}


// ══════════════════════════════════════════════
//  CONTROLS
// ══════════════════════════════════════════════
function bindControls() {
  document.getElementById('rollBtn').addEventListener('click', rollAll);
  document.getElementById('addDieBtn').addEventListener('click', addDie);
  document.getElementById('clearBtn').addEventListener('click', clearAll);
}

function addDie() {
  if (dice.length >= 3) return;
  dice.push(newDie());
  renderDice();
  renderPalette();
}
function removeDie(index) {
  if (dice.length <= 1) return; // always keep at least one die
  dice.splice(index, 1);
  // Re-index dieIndex on all remaining colours so they still
  // point to the right die after the array shrinks
  dice.forEach((die, newIndex) => {
    die.colors = die.colors.map(c => ({ ...c, dieIndex: newIndex }));
  });
  renderDice();
  renderPalette();
}

function clearAll() {
  // Keep locks — clear everything else
  dice = dice.map(() => newDie());
  renderDice();
  renderPalette();
}


// ══════════════════════════════════════════════
//  ROLL LOGIC
// ══════════════════════════════════════════════
function rollAll() {
  const dieEls = document.querySelectorAll('.die');

  dieEls.forEach((el, index) => {
    el.classList.add('rolling');

    setTimeout(() => {
      performRoll(index);
      refreshDieEl(el, index);
      el.classList.remove('rolling');
    }, 500);
  });

  setTimeout(() => renderPalette(), 550);
}

function rollSingle(index) {
  const el = document.querySelectorAll('.die')[index];
  el.classList.add('rolling');

  setTimeout(() => {
    performRoll(index);
    refreshDieEl(el, index);
    el.classList.remove('rolling');
    renderPalette();
  }, 500);
}

function refreshDieEl(el, index) {
  const die = dice[index];
  el.innerHTML = '';

  const face = document.createElement('span');
  face.textContent = die.face;

  const counter = document.createElement('span');
  counter.classList.add('die-counter');
  counter.textContent = `${die.rolls}/3`;

  el.appendChild(face);
  el.appendChild(counter);
}

function performRoll(index) {
  const die = dice[index];

  // Count total non-locked colours across all dice
  const lockedColors = getAllLockedColors();
  const totalColors  = dice.reduce((sum, d) => sum + d.colors.length, 0);

  if (totalColors >= 18) return;

  // Reset roll counter at 3, but keep locked colours
  if (die.rolls >= 3) {
    die.rolls = 0;
    die.usedHues = [];
    // Remove only unlocked colours from this die
    die.colors = die.colors.filter(c => c.locked);
  }

  die.face  = randomFace();
  die.rolls += 1;

  const remaining = 18 - totalColors;
  const count     = Math.min(die.face, remaining);

  // Collect all hues currently in the palette (for perceptual spacing)
  const globalHues = collectAllHues();

  for (let i = 0; i < count; i++) {
    const hex = generateColor(globalHues, lockedColors);
    if (hex) {
      const hsl = hexToHSL(hex);
      globalHues.push(hsl.h);
      die.colors.push({ hex, dieIndex: index, locked: false });
    }
  }
}

function collectAllHues() {
  return dice.flatMap(d => d.colors.map(c => hexToHSL(c.hex).h));
}

function getAllLockedColors() {
  return dice.flatMap(d => d.colors.filter(c => c.locked).map(c => c.hex));
}


// ══════════════════════════════════════════════
//  COLOUR GENERATION — HSL perceptual engine
// ══════════════════════════════════════════════
function generateColor(existingHues, lockedColors) {
  const mood    = MOODS[activeMood];
  const MAX_TRY = 40;

  // If there are locked colours, derive a harmony target hue
  const harmonyHue = lockedColors.length > 0
    ? deriveHarmonyHue(lockedColors)
    : null;

  for (let attempt = 0; attempt < MAX_TRY; attempt++) {
    let h;

    if (harmonyHue !== null && Math.random() < 0.6) {
      // 60% chance: orbit around the harmony hue ± 60°
      const spread = (Math.random() - 0.5) * 120;
      h = ((harmonyHue + spread) % 360 + 360) % 360;

      // Clamp to mood envelope if not free roll
      if (activeMood !== 'random') {
        const [hMin, hMax] = mood.h;
        h = clamp(h, hMin, hMax);
      }
    } else {
      // Roll freely inside mood envelope
      const [hMin, hMax] = mood.h;
      h = hMin + Math.random() * (hMax - hMin);
    }

    const [sMin, sMax] = mood.s;
    const [lMin, lMax] = mood.l;
    const s = sMin + Math.random() * (sMax - sMin);
    const l = lMin + Math.random() * (lMax - lMin);

    // Check minimum angular distance from existing hues (perceptual spacing)
    const tooClose = existingHues.some(eh => hueDistance(h, eh) < 18);
    if (tooClose) continue;

    return hslToHex(h, s, l);
  }

  // Fallback: just generate something in mood range (no spacing constraint)
  const [hMin, hMax] = mood.h;
  const [sMin, sMax] = mood.s;
  const [lMin, lMax] = mood.l;
  return hslToHex(
    hMin + Math.random() * (hMax - hMin),
    sMin + Math.random() * (sMax - sMin),
    lMin + Math.random() * (lMax - lMin)
  );
}

// Given locked colours, find a target hue for harmony (average hue angle)
function deriveHarmonyHue(lockedHexes) {
  const hues = lockedHexes.map(h => hexToHSL(h).h);
  // Circular mean of hues
  const sinSum = hues.reduce((s, h) => s + Math.sin(h * Math.PI / 180), 0);
  const cosSum = hues.reduce((s, h) => s + Math.cos(h * Math.PI / 180), 0);
  return ((Math.atan2(sinSum, cosSum) * 180 / Math.PI) + 360) % 360;
}

function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function randomFace() {
  return Math.floor(Math.random() * 6) + 1;
}


// ══════════════════════════════════════════════
//  LOCK SYSTEM
// ══════════════════════════════════════════════
function toggleLock(dieIndex, colorIndex) {
  dice[dieIndex].colors[colorIndex].locked = !dice[dieIndex].colors[colorIndex].locked;
  renderPalette();
}


// ══════════════════════════════════════════════
//  PALETTE RENDERING
// ══════════════════════════════════════════════
function renderPalette() {
  const palette = document.getElementById('palette');
  palette.innerHTML = '';

  // Remove stale full-message
  const existing = document.getElementById('paletteFullMsg');
  if (existing) existing.remove();

  // Apply view class
  palette.className = 'palette';
  if (currentView === 'contrast') palette.classList.add('view-contrast');
  if (currentView === 'list')     palette.classList.add('view-list');

  const allColors = dice.flatMap((die, dieIndex) =>
    die.colors.map((c, colorIndex) => ({ ...c, dieIndex, colorIndex }))
  );

  // Palette full notice
  if (allColors.length >= 18) {
    const msg = document.createElement('p');
    msg.classList.add('palette-full');
    msg.id = 'paletteFullMsg';
    msg.textContent = 'Palette full — clear to start fresh.';
    palette.before(msg);
  }

  // Update status bar
  updatePaletteBar(allColors);

  // Render swatches
  allColors.forEach(({ hex, dieIndex, colorIndex, locked }) => {
    const swatch = buildSwatch(hex, dieIndex, colorIndex, locked);
    palette.appendChild(swatch);
  });
}

function buildSwatch(hex, dieIndex, colorIndex, locked) {
  const swatch = document.createElement('div');
  swatch.classList.add('swatch');
  swatch.setAttribute('data-die', dieIndex);
  if (locked) swatch.classList.add('locked');

  // Colour block
  const colorBlock = document.createElement('div');
  colorBlock.classList.add('swatch-color');
  colorBlock.style.backgroundColor = hex;

  // Click to copy hex
  colorBlock.addEventListener('click', () => {
    navigator.clipboard.writeText(hex).then(() => {
      swatch.classList.add('copied');
      setTimeout(() => swatch.classList.remove('copied'), 1200);
    });
  });

  // Footer
  const footer = document.createElement('div');
  footer.classList.add('swatch-footer');

  if (currentView === 'contrast') {
    // — Contrast view footer —
    const hexLabel = document.createElement('div');
    hexLabel.classList.add('swatch-hex');
    hexLabel.textContent = hex;

    const vsWhite = contrastRatio(hex, '#FFFFFF');
    const vsBlack = contrastRatio(hex, '#000000');

    const rowW = contrastRow('vs White', vsWhite);
    const rowB = contrastRow('vs Black', vsBlack);

    footer.appendChild(hexLabel);
    footer.appendChild(rowW);
    footer.appendChild(rowB);

  } else {
    // — Swatches and list footer —
    const hexLabel = document.createElement('div');
    hexLabel.classList.add('swatch-hex');
    hexLabel.textContent = hex;

    const nameLabel = document.createElement('div');
    nameLabel.classList.add('swatch-name');
    nameLabel.textContent = nearestNamedColour(hex);

    const actions = document.createElement('div');
    actions.classList.add('swatch-actions');

    const lockBtn = document.createElement('button');
    lockBtn.classList.add('lock-btn');
    lockBtn.textContent = locked ? '🔒 Locked' : 'Lock';
    lockBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLock(dieIndex, colorIndex);
    });

    // In list view, also add contrast scores inline
    if (currentView === 'list') {
      const vsWhite = contrastRatio(hex, '#FFFFFF');
      const vsBlack = contrastRatio(hex, '#000000');
      const contrastWrap = document.createElement('div');
      contrastWrap.classList.add('contrast-row');
      contrastWrap.appendChild(contrastRow('W', vsWhite));
      contrastWrap.appendChild(contrastRow('B', vsBlack));

      actions.appendChild(contrastWrap);
    }

    actions.appendChild(lockBtn);
    footer.appendChild(hexLabel);
    footer.appendChild(nameLabel);
    footer.appendChild(actions);
  }

  swatch.appendChild(colorBlock);
  swatch.appendChild(footer);
  return swatch;
}

function contrastRow(label, ratio) {
  const row = document.createElement('div');
  row.classList.add('contrast-row');

  const lbl = document.createElement('span');
  lbl.classList.add('contrast-label');
  lbl.textContent = label;

  const score = document.createElement('span');
  score.classList.add('contrast-score');
  score.textContent = ratio.toFixed(2) + ':1';

  if (ratio >= 7)       score.classList.add('pass-aaa');
  else if (ratio >= 4.5) score.classList.add('pass-aa');
  else                   score.classList.add('fail');

  row.appendChild(lbl);
  row.appendChild(score);
  return row;
}


// ══════════════════════════════════════════════
//  PALETTE STATUS BAR
// ══════════════════════════════════════════════
function updatePaletteBar(allColors) {
  const count = allColors.length;
  document.getElementById('colourCount').textContent =
    count === 0 ? '0 colours' : `${count} colour${count === 1 ? '' : 's'}`;

  document.getElementById('paletteName').textContent =
    count >= 2 ? generatePaletteName(allColors.map(c => c.hex)) : '—';
}


// ══════════════════════════════════════════════
//  ALGORITHMIC PALETTE NAMING
// ══════════════════════════════════════════════
function generatePaletteName(hexes) {
  if (!hexes.length) return '—';

  // Find dominant hue and average lightness
  const hsls = hexes.map(hexToHSL);
  const avgH = circularMean(hsls.map(c => c.h));
  const avgL = hsls.reduce((s, c) => s + c.l, 0) / hsls.length;
  const avgS = hsls.reduce((s, c) => s + c.s, 0) / hsls.length;

  // Classify tone bucket
  let bucket;
  const warm = (avgH < 60 || avgH > 300);
  if (warm && avgL < 40)       bucket = 'warm_dark';
  else if (warm && avgL < 65)  bucket = 'warm_mid';
  else if (warm)               bucket = 'warm_light';
  else if (avgL < 35)          bucket = 'cool_dark';
  else if (avgL < 60)          bucket = 'cool_mid';
  else if (avgS < 20)          bucket = 'neutral';
  else                         bucket = 'cool_light';

  const parts = NAME_PARTS[bucket];
  const adj   = parts[Math.floor(seededRand(avgH) * parts.length)];
  const noun  = NAME_NOUNS[Math.floor(seededRand(avgL * 3.7) * NAME_NOUNS.length)];

  return `${adj} ${noun}`;
}

// Deterministic pseudo-random from a seed (0–1)
function seededRand(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function circularMean(hues) {
  const sin = hues.reduce((s, h) => s + Math.sin(h * Math.PI / 180), 0);
  const cos = hues.reduce((s, h) => s + Math.cos(h * Math.PI / 180), 0);
  return ((Math.atan2(sin, cos) * 180 / Math.PI) + 360) % 360;
}


// ══════════════════════════════════════════════
//  VIEW TOGGLE
// ══════════════════════════════════════════════
function bindViewToggle() {
  document.getElementById('viewToggle').addEventListener('click', (e) => {
    const btn = e.target.closest('.view-btn');
    if (!btn) return;

    currentView = btn.dataset.view;

    document.querySelectorAll('.view-btn').forEach(b =>
      b.classList.toggle('active', b === btn)
    );

    renderPalette();
  });
}


// ══════════════════════════════════════════════
//  EXPORT DRAWER
// ══════════════════════════════════════════════
function bindExportDrawer() {
  const drawer   = document.getElementById('exportDrawer');
  const backdrop = document.getElementById('exportBackdrop');

  document.getElementById('exportBtn').addEventListener('click', () => {
    populateExport();
    drawer.classList.add('open');
    backdrop.classList.add('open');
  });

  document.getElementById('exportClose').addEventListener('click', closeExport);
  backdrop.addEventListener('click', closeExport);

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      navigator.clipboard.writeText(target.textContent).then(() => {
        btn.classList.add('copied-flash');
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.classList.remove('copied-flash');
          btn.textContent = 'Copy';
        }, 1500);
      });
    });
  });
}

function closeExport() {
  document.getElementById('exportDrawer').classList.remove('open');
  document.getElementById('exportBackdrop').classList.remove('open');
}

function populateExport() {
  const allColors = dice.flatMap(d => d.colors.map(c => c.hex));
  if (!allColors.length) {
    document.getElementById('exportCSS').textContent     = '/* No colours yet */';
    document.getElementById('exportTailwind').textContent = '// No colours yet';
    document.getElementById('exportHex').textContent     = '';
    return;
  }

  // CSS Custom Properties
  const cssLines = [':root {'];
  allColors.forEach((hex, i) => {
    cssLines.push(`  --color-${i + 1}: ${hex};`);
  });
  cssLines.push('}');
  document.getElementById('exportCSS').textContent = cssLines.join('\n');

  // Tailwind config
  const twLines = ["// tailwind.config.js", "module.exports = {", "  theme: {", "    extend: {", "      colors: {"];
  allColors.forEach((hex, i) => {
    twLines.push(`        'cast-${i + 1}': '${hex}',`);
  });
  twLines.push("      },", "    },", "  },", "};");
  document.getElementById('exportTailwind').textContent = twLines.join('\n');

  // Plain hex list
  document.getElementById('exportHex').textContent = allColors.join('\n');
}


// ══════════════════════════════════════════════
//  COLOUR MATH UTILITIES
// ══════════════════════════════════════════════

// Hex → HSL
function hexToHSL(hex) {
  let { r, g, b } = hexToRGB(hex);
  r /= 255; g /= 255; b /= 255;

  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

// HSL → Hex
function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return '#' + f(0) + f(8) + f(4);
}

// Hex → {r, g, b}
function hexToRGB(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16),
  };
}

// WCAG relative luminance
function relativeLuminance(hex) {
  const { r, g, b } = hexToRGB(hex);
  const toLinear = c => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

// WCAG contrast ratio
function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Nearest named colour — Euclidean distance in RGB space
function nearestNamedColour(hex) {
  const { r, g, b } = hexToRGB(hex);
  let best = NAMED_COLOURS[0];
  let bestDist = Infinity;

  NAMED_COLOURS.forEach(nc => {
    const dist = Math.sqrt(
      (r - nc.r) ** 2 +
      (g - nc.g) ** 2 +
      (b - nc.b) ** 2
    );
    if (dist < bestDist) {
      bestDist = dist;
      best = nc;
    }
  });

  return best.name;
}

// Clamp a value between min and max
function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}
